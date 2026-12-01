import { useState } from "react";
import emailjs from "@emailjs/browser";
import Section from "./Section";
import { contact } from "../data";

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

// Builds a subject line that's unique per submission, so replies never
// collide in the inbox: e.g. "Portfolio inquiry — Jane Doe — #A1B2C3"
function buildUniqueSubject(name) {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:T]/g, "")
    .slice(0, 12); // YYYYMMDDHHmm
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const who = name?.trim() ? name.trim() : "Website visitor";
  return `Portfolio inquiry — ${who} — #${stamp}-${rand}`;
}

const initialForm = { name: "", email: "", message: "" };

/**
 * Contact: a single pane of clear glass holding an editorial form — hairline
 * underlines instead of boxes, mono micro-labels, an accent caret, and one solid
 * accent button. The section header already carries the explainer, so the card
 * stays quiet. On success the form is replaced by a confirmation, not a line of
 * text under the button.
 */
export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const isConfigured = Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;

    const subject = buildUniqueSubject(form.name);

    if (!isConfigured) {
      // Fallback: open the visitor's email client with everything pre-filled.
      const body = `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`;
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus("sending");
    try {
      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          name: form.name,
          email: form.email,
          title: subject,
          message: form.message,
        },
        { publicKey: PUBLIC_KEY }
      );
      setStatus("sent");
      setForm(initialForm);
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  return (
    <Section
      id="contact"
      num="07"
      title="Contact"
      subtitle="Drop me a line below — it'll land straight in my inbox, and every message gets its own unique subject line so nothing gets lost in the shuffle."
    >
      <div className="glass-panel contact-card rounded-[32px] p-6 sm:p-9 max-w-150 relative">
        <span className="glass-edge" aria-hidden="true" />

        {status === "sent" ? (
          <div className="flex flex-col items-start gap-4 py-4">
            <span className="contact-sent-mark" aria-hidden="true">
              ✓
            </span>
            <div>
              <p
                className="text-2xl sm:text-3xl leading-tight mb-2"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Message sent.
              </p>
              <p className="text-ink-dim text-base max-w-110">
                Thanks for reaching out — it's in my inbox and I'll get back to you soon.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="contact-ghost font-mono text-sm"
            >
              Send another
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <label className="contact-field">
                <span className="contact-label">Name</span>
                <input
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  className="contact-input"
                  placeholder="Your name"
                  autoComplete="name"
                />
              </label>

              <label className="contact-field">
                <span className="contact-label">Email</span>
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="contact-input"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </label>
            </div>

            <label className="contact-field">
              <span className="contact-label">Message</span>
              <textarea
                name="message"
                required
                rows={4}
                value={form.message}
                onChange={handleChange}
                className="contact-input contact-textarea"
                placeholder="What's on your mind?"
              />
            </label>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
              <button type="submit" disabled={status === "sending"} className="contact-send">
                <span>{status === "sending" ? "Sending…" : "Send message"}</span>
                <svg
                  className="contact-send__arrow"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h13M12 5l7 7-7 7" />
                </svg>
              </button>

              <p className="contact-note">
                {isConfigured ? (
                  <>Straight to <span className="text-accent">{contact.email}</span></>
                ) : (
                  <>
                    Opens your mail app, addressed to{" "}
                    <a href={`mailto:${contact.email}`} className="text-accent underline">
                      {contact.email}
                    </a>
                  </>
                )}
              </p>
            </div>

            {status === "error" && (
              <p role="alert" className="text-sm font-mono text-accent">
                Something went wrong. Please try again, or email me directly at{" "}
                <a href={`mailto:${contact.email}`} className="underline">
                  {contact.email}
                </a>
                .
              </p>
            )}
          </form>
        )}
      </div>
    </Section>
  );
}
