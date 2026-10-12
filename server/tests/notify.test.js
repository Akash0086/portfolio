import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { sendContactNotification } from "../utils/notify.js";

const visitor = { name: "Jane", email: "jane@test.com", message: "Hello there" };

describe("sendContactNotification", () => {
  const saved = {};

  beforeEach(() => {
    // Remember and set the env values this helper reads.
    for (const k of ["RESEND_API_KEY", "NOTIFY_EMAIL", "NOTIFY_FROM"]) saved[k] = process.env[k];
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.NOTIFY_EMAIL = "owner@test.com";
    delete process.env.NOTIFY_FROM;
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    for (const k of Object.keys(saved)) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("does nothing when the API key or recipient is not configured", async () => {
    delete process.env.RESEND_API_KEY;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendContactNotification(visitor);

    expect(result).toEqual({ sent: false, reason: "not-configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the email to the owner with reply-to set to the visitor", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendContactNotification(visitor);

    expect(result).toEqual({ sent: true });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(options.method).toBe("POST");
    expect(options.headers.Authorization).toBe("Bearer re_test_key");

    const body = JSON.parse(options.body);
    expect(body.to).toEqual(["owner@test.com"]);
    expect(body.reply_to).toBe("jane@test.com");
    expect(body.from).toBe("Portfolio <onboarding@resend.dev>");
    expect(body.subject).toBe("Portfolio message from Jane");
    expect(body.text).toContain("Hello there");
    expect(body.html).toBeUndefined(); // plain text only
  });

  it("removes line breaks from the name so headers cannot be injected", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    await sendContactNotification({
      name: "Eve\r\nBcc: victim@test.com",
      email: "eve@test.com",
      message: "hi",
    });

    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.subject).not.toMatch(/[\r\n]/);
    expect(body.subject).toBe("Portfolio message from Eve Bcc: victim@test.com");
  });

  it("does not throw when Resend rejects the request (for example 403)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
        text: async () => "You can only send testing emails to your own email address",
      })
    );

    const result = await sendContactNotification(visitor);
    expect(result).toEqual({ sent: false, reason: "http-403" });
  });

  it("does not throw when the network call fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));
    const result = await sendContactNotification(visitor);
    expect(result).toEqual({ sent: false, reason: "error" });
  });
});