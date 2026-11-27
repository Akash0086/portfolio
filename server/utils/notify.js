const RESEND_URL = "https://api.resend.com/emails";

// Remove line breaks / control characters and cut to a safe length.
function clean(value, max) {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .trim()
    .slice(0, max);
}

export async function sendContactNotification({ name, email, message }) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !to) return { sent: false, reason: "not-configured" };


  const from = process.env.NOTIFY_FROM || "Portfolio <onboarding@resend.dev>";

  const safeName = clean(name, 80);
  const safeEmail = clean(email, 254);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: safeEmail,
        subject: `Portfolio message from ${clean(name, 60)}`,
        text: `Name: ${safeName}\nEmail: ${safeEmail}\n\n${String(message ?? "").slice(0, 2000)}`,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 200);
      console.error(`Notification email failed: HTTP ${res.status} ${detail}`);
      return { sent: false, reason: `http-${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error("Notification email failed:", err.name === "AbortError" ? "timeout" : err.message);
    return { sent: false, reason: "error" };
  } finally {
    clearTimeout(timer);
  }
}