import { describe, expect, it } from "vitest";
import { clean, esc, isEmail, safeUrl } from "@/lib/sanitize";

describe("esc", () => {
  it("escapes HTML metacharacters", () => {
    expect(esc(`<img src=x onerror="a('b')">&`)).toBe(
      "&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;"
    );
  });
  it("handles null/undefined/numbers", () => {
    expect(esc(null)).toBe("");
    expect(esc(undefined)).toBe("");
    expect(esc(42)).toBe("42");
  });
});

describe("clean", () => {
  it("returns empty string for non-strings", () => {
    expect(clean(null, 10)).toBe("");
    expect(clean(123, 10)).toBe("");
    expect(clean({}, 10)).toBe("");
  });
  it("trims and caps the length", () => {
    expect(clean("  hello  ", 10)).toBe("hello");
    expect(clean("abcdefghij", 4)).toBe("abcd");
  });
  it("removes CR/LF from single-line values (header injection)", () => {
    expect(clean("Fire\r\nBcc: evil@evil.com", 100)).toBe("Fire  Bcc: evil@evil.com");
    expect(clean("a\nb", 100)).toBe("a b");
  });
  it("keeps newlines and tabs in multiline values but drops other control chars", () => {
    expect(clean("line1\nline2\tx\u0000\u0007", 100, true)).toBe("line1\nline2\tx");
  });
});

describe("isEmail", () => {
  it.each(["a@b.co", "first.last+tag@sub.example.com", "x@y.museum"])("accepts %s", (v) => {
    expect(isEmail(v)).toBe(true);
  });
  it.each(["", "plain", "a@b", "a@b.c", "a b@c.de", "a@b.de,c@d.de", '"a"@b.de', "<a@b.de>", "a@b.de;x"])(
    "rejects %j",
    (v) => {
      expect(isEmail(v)).toBe(false);
    }
  );
  it("rejects absurdly long addresses", () => {
    expect(isEmail("a".repeat(250) + "@b.de")).toBe(false);
  });
});

describe("safeUrl", () => {
  it("keeps http(s) URLs", () => {
    expect(safeUrl("https://linkedin.com/in/x")).toBe("https://linkedin.com/in/x");
    expect(safeUrl("http://example.com")).toBe("http://example.com/");
  });
  it.each(["javascript:alert(1)", "data:text/html,<b>", "file:///etc/passwd", "ftp://x.com", "not a url", ""])(
    "drops %j",
    (v) => {
      expect(safeUrl(v)).toBe("");
    }
  );
});
