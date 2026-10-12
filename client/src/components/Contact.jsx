import { useState } from "react";
import { sendContactMessage } from "../services/api.js";
import { links } from "../data/portfolio.js";

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.26 5.69.41.36.78 1.07.78 2.16 0 1.56-.01 2.82-.01 3.2 0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

const EMAIL_RE = /^\S+@\S+\.\S+$/;

const initialState = { name: "", email: "", message: "" };

export default function Contact() {
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', message }

  function validate(v) {
    const e = {};
    if (!v.name.trim()) e.name = "Please enter your name.";
    else if (v.name.trim().length > 80) e.name = "Name is too long.";
    if (!v.email.trim()) e.email = "Please enter your email.";
    else if (!EMAIL_RE.test(v.email.trim())) e.email = "Enter a valid email address.";
    if (!v.message.trim()) e.message = "Please enter a message.";
    else if (v.message.trim().length > 2000) e.message = "Message is too long (max 2000 chars).";
    return e;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // Clear a field error as the user edits it.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const vErrors = validate(values);
    setErrors(vErrors);
    if (Object.keys(vErrors).length > 0) return;

    setSubmitting(true);
    setStatus(null);
    try {
      const res = await sendContactMessage(values);
      setStatus({ type: "success", message: res.message || "Thanks! Your message was sent." });
      setValues(initialState);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        "Something went wrong. Please try again or email me directly.";
      setStatus({ type: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section" id="contact" aria-labelledby="contact-heading">
      <div className="container">
        <h2 className="section__title" id="contact-heading">Contact</h2>
        <p className="section__lead">Have a role or project in mind? Send a message.</p>

        <div className="contact__grid">
          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className={`field${errors.name ? " field--error" : ""}`}>
              <label htmlFor="name">Name</label>
              <input
                id="name"
                name="name"
                type="text"
                value={values.name}
                onChange={handleChange}
                autoComplete="name"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
              {errors.name && <span className="field__error" id="name-error">{errors.name}</span>}
            </div>

            <div className={`field${errors.email ? " field--error" : ""}`}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                autoComplete="email"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && <span className="field__error" id="email-error">{errors.email}</span>}
            </div>

            <div className={`field${errors.message ? " field--error" : ""}`}>
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                value={values.message}
                onChange={handleChange}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "message-error" : undefined}
              />
              {errors.message && <span className="field__error" id="message-error">{errors.message}</span>}
            </div>

            <button className="btn btn--primary" type="submit" disabled={submitting}>
              {submitting ? "Sending…" : "Send Message"}
            </button>

            {status && (
              <div
                className={`form__status form__status--${status.type}`}
                role={status.type === "error" ? "alert" : "status"}
                aria-live="polite"
              >
                {status.message}
              </div>
            )}
          </form>

          <div className="contact__info">
            <h3>Reach me directly</h3>
            <a className="contact__link" href={`mailto:${links.email}`}>
              <MailIcon /> {links.email}
            </a>
            <a className="contact__link" href={links.github} target="_blank" rel="noopener noreferrer">
              <GithubIcon /> GitHub
            </a>
            <a className="contact__link" href={links.linkedin} target="_blank" rel="noopener noreferrer">
              <LinkedinIcon /> LinkedIn
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
