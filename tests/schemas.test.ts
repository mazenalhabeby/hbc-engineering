import { describe, expect, it } from "vitest";
import { contactSchema } from "@/lib/schemas/contact";
import { newsletterSchema } from "@/lib/schemas/newsletter";
import { corporateSchema } from "@/lib/schemas/corporate";
import { applySchema, validateApplicationFiles, MAX_FILE_BYTES, MAX_TOTAL_FILE_BYTES, MAX_APPLY_REQUEST_BYTES } from "@/lib/schemas/apply";
import { formDataToObject } from "@/lib/schemas/common";

const firstError = (r: { success: boolean; error?: { issues: { message: string }[] } }) =>
  r.success ? null : r.error!.issues[0].message;

describe("contactSchema", () => {
  const ok = { name: "Ann", email: "Ann@Example.com", consent: "on" };
  it("accepts a minimal valid submission and normalises it", () => {
    const r = contactSchema.safeParse(ok);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.email).toBe("ann@example.com");
      expect(r.data.company).toBe("");
      expect(r.data.locale).toBe("en");
    }
  });
  it("requires name and a valid email", () => {
    expect(firstError(contactSchema.safeParse({ ...ok, name: "" }))).toMatch(/name and email/);
    expect(firstError(contactSchema.safeParse({ ...ok, email: "x@y" }))).toMatch(/valid email/);
    expect(firstError(contactSchema.safeParse({ ...ok, email: undefined }))).toMatch(/name and email/);
  });
  it("requires consent to be exactly 'on'", () => {
    expect(firstError(contactSchema.safeParse({ ...ok, consent: undefined }))).toMatch(/agree/);
    expect(firstError(contactSchema.safeParse({ ...ok, consent: "yes" }))).toMatch(/agree/);
  });
  it("caps field lengths and strips control characters", () => {
    const r = contactSchema.parse({ ...ok, name: "A".repeat(500), service: "x\r\nBcc: y" });
    expect(r.name).toHaveLength(120);
    expect(r.service).not.toMatch(/[\r\n]/);
  });
  it("falls back to English for unknown locales", () => {
    expect(contactSchema.parse({ ...ok, locale: "de" }).locale).toBe("de");
    expect(contactSchema.parse({ ...ok, locale: "xx" }).locale).toBe("en");
    expect(contactSchema.parse({ ...ok, locale: "<script>" }).locale).toBe("en");
  });
  it("rejects files where text is expected", () => {
    const f = new File(["x"], "a.txt");
    expect(contactSchema.safeParse({ ...ok, name: f }).success).toBe(false);
  });
});

describe("newsletterSchema", () => {
  it("validates and lowercases the email", () => {
    expect(newsletterSchema.parse({ email: " A@B.CO " }).email).toBe("a@b.co");
    expect(firstError(newsletterSchema.safeParse({ email: "" }))).toBe("Email is required");
    expect(firstError(newsletterSchema.safeParse({ email: "nope" }))).toMatch(/valid email/);
  });
});

describe("corporateSchema", () => {
  const ok = { name: "Ann", email: "a@b.co", consent: true };
  it.each([true, "on", "true"])("accepts consent %j", (consent) => {
    expect(corporateSchema.safeParse({ ...ok, consent }).success).toBe(true);
  });
  it.each([false, "off", "", undefined, 1])("rejects consent %j", (consent) => {
    expect(corporateSchema.safeParse({ ...ok, consent }).success).toBe(false);
  });
});

describe("applySchema", () => {
  const ok = { name: "Bob", email: "b@c.de", phone: "123" };
  it("drops non-http(s) profile links", () => {
    expect(applySchema.parse({ ...ok, profile: "javascript:alert(1)" }).profile).toBe("");
    expect(applySchema.parse({ ...ok, profile: "https://linkedin.com/in/bob" }).profile).toBe(
      "https://linkedin.com/in/bob"
    );
  });
  it("sanitises the slug", () => {
    expect(applySchema.parse({ ...ok, slug: "industrial-mechanic<script>" }).slug).toBe("industrial-mechanicscript");
  });
  it("requires name, email and phone", () => {
    expect(applySchema.safeParse({ ...ok, phone: "" }).success).toBe(false);
    expect(applySchema.safeParse({ ...ok, name: "" }).success).toBe(false);
  });
});

describe("validateApplicationFiles", () => {
  const pdf = (name = "cv.pdf", size = 10) => new File([new Uint8Array(size)], name);
  it("requires a CV", () => {
    expect(validateApplicationFiles(null, [])).toEqual({ error: "CV is required" });
    expect(validateApplicationFiles(new File([], "cv.pdf"), [])).toEqual({ error: "CV is required" });
  });
  it("accepts pdf/doc/docx for the CV only", () => {
    expect("error" in validateApplicationFiles(pdf("cv.pdf"), [])).toBe(false);
    expect("error" in validateApplicationFiles(pdf("cv.docx"), [])).toBe(false);
    expect(validateApplicationFiles(pdf("cv.exe"), [])).toEqual({ error: "File type not allowed: .exe" });
    expect(validateApplicationFiles(pdf("cv.png"), [])).toEqual({ error: "File type not allowed: .png" });
  });
  it("allows images and zip as additional files", () => {
    const r = validateApplicationFiles(pdf(), [pdf("a.png"), pdf("b.zip")]);
    expect("error" in r).toBe(false);
  });
  it("rejects oversize files and too many files", () => {
    expect(validateApplicationFiles(pdf("cv.pdf", MAX_FILE_BYTES + 1), [])).toEqual({
      error: "Each file must be 10MB or less",
    });
    const six = Array.from({ length: 6 }, (_, i) => pdf(`f${i}.pdf`));
    expect(validateApplicationFiles(pdf(), six)).toEqual({ error: "Up to 5 additional files are allowed" });
  });
  it("caps all files together so the HR email stays under Amazon SES's 40MB limit", () => {
    const three = Array.from({ length: 2 }, (_, i) => pdf(`f${i}.pdf`, MAX_FILE_BYTES));
    expect(validateApplicationFiles(pdf("cv.pdf", MAX_FILE_BYTES), three)).toEqual({ error: "All files together must be 25MB or less" });
    const fits = [pdf("a.pdf", MAX_FILE_BYTES), pdf("b.pdf", 5 * 1024 * 1024)];
    expect("error" in validateApplicationFiles(pdf("cv.pdf", MAX_FILE_BYTES), fits)).toBe(false);
    // base64 (4/3) plus line breaks (~2.6%) of the largest allowed files, plus 1MB of mail body, must fit in
    // SES's 40MB (taken as 40,000,000 bytes to be safe)
    expect(MAX_TOTAL_FILE_BYTES * (4 / 3) * 1.027 + 1024 * 1024).toBeLessThan(40_000_000);
    expect(MAX_APPLY_REQUEST_BYTES).toBeGreaterThan(MAX_TOTAL_FILE_BYTES);
  });
  it("ignores empty and non-file extras", () => {
    const r = validateApplicationFiles(pdf(), [new File([], "empty.pdf"), "text", null]);
    expect("error" in r).toBe(false);
    if (!("error" in r)) expect(r.extras).toHaveLength(0);
  });
});

describe("formDataToObject", () => {
  it("keeps the first value per key and preserves files", () => {
    const fd = new FormData();
    fd.append("a", "1");
    fd.append("a", "2");
    const f = new File(["x"], "f.txt");
    fd.append("file", f);
    const o = formDataToObject(fd);
    expect(o.a).toBe("1");
    expect(o.file).toBeInstanceOf(File);
  });
});
