import { afterEach, describe, expect, it, vi } from "vitest";

/** Fresh copy of the mail module each time (it caches one transporter per process). */
const load = async () => {
  vi.resetModules();
  return import("@/lib/server/mail");
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("mail transport", () => {
  it.each(["MAIL_DRY_RUN", "CONTACT_DRY_RUN"])("%s=1 builds the mail but sends nothing, and logs no body", async (name) => {
    vi.stubEnv(name, "1");
    vi.stubEnv("SMTP_HOST", "smtp.invalid"); // would fail if anything tried to connect
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { getTransporter } = await load();
    const info = await getTransporter().sendMail({ from: "a@b.co", to: "office@example.com", subject: "Hi", text: "secret body" });
    expect(String((info as { message?: unknown }).message)).toContain("secret body"); // the mail was built
    expect(log).toHaveBeenCalledWith(expect.stringContaining('to="office@example.com"'));
    expect(log.mock.calls.flat().join(" ")).not.toContain("secret body");
  });

  it("names the replacement for every old env name that is set", async () => {
    vi.stubEnv("MAIL_DRY_RUN", "1");
    vi.stubEnv("CONTACT_TO", "x@example.com");
    vi.stubEnv("SMTP_PASS", "x");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
    const { getTransporter } = await load();
    getTransporter();
    const said = warn.mock.calls.flat().join("\n");
    expect(said).toContain("CONTACT_TO is no longer read; use CONTACT_RECIPIENT_EMAIL");
    expect(said).toContain("SMTP_PASS is no longer read; use SMTP_PASSWORD");
  });

  it("calls CONTACT_DRY_RUN an old name that still works, not an ignored one", async () => {
    vi.stubEnv("CONTACT_DRY_RUN", "1");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
    const { getTransporter } = await load();
    getTransporter();
    expect(warn.mock.calls.flat().join("\n")).toContain("CONTACT_DRY_RUN is an old name (still honoured); use MAIL_DRY_RUN");
  });

  it("without dry run it still refuses to start unconfigured", async () => {
    vi.stubEnv("MAIL_DRY_RUN", "");
    vi.stubEnv("CONTACT_DRY_RUN", "");
    vi.stubEnv("SMTP_HOST", "");
    const { getTransporter } = await load();
    expect(() => getTransporter()).toThrow(/SMTP is not configured/);
  });
});
