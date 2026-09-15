import { useState } from "react";
import { apiService } from "../services/api";
import { getErrorMessage } from "../services/format";
import { PageBanner } from "../components/ui";
import { useToast } from "../context/ToastContext";

const info = [
  { icon: "📍", title: "Visit Us", lines: ["12 Yandoka street", "Bauchi, Nigeria"] },
  { icon: "📞", title: "Call Us", lines: ["+234 906 421 7171", "+234 800 111 2222"] },
  { icon: "✉️", title: "Email", lines: ["hello@klincutz.com", "bookings@klincutz.com"] },
];

const hours = [
  { day: "Mon - Fri", time: "9:00 AM - 8:00 PM" },
  { day: "Saturday", time: "9:00 AM - 9:00 PM" },
  { day: "Sunday", time: "Closed" },
];

export default function Contact() {
  const { show } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required.";
    if (!form.email.trim()) e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email.";
    if (!form.message.trim()) e.message = "Message is required.";
    else if (form.message.trim().length < 10) e.message = "Message must be at least 10 characters.";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSubmitting(true);
    try {
      const { data } = await apiService.submitContact(form);
      show(data.message || "Message sent successfully!", "success");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      show(getErrorMessage(err, "Failed to send message."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageBanner
        title="Contact Us"
        subtitle="We'd love to hear from you. Reach out for bookings, questions or feedback."
      />
      <section className="section">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-info">
              {info.map((it) => (
                <div className="item" key={it.title}>
                  <div className="ic">{it.icon}</div>
                  <div>
                    <h4>{it.title}</h4>
                    {it.lines.map((l) => (
                      <p key={l}>{l}</p>
                    ))}
                  </div>
                </div>
              ))}

              <div className="item">
                <div className="ic">🕐</div>
                <div style={{ flex: 1 }}>
                  <h4>Opening Hours</h4>
                  {hours.map((h) => (
                    <div key={h.day} style={{ display: "flex", justifyContent: "space-between", color: "var(--gray-dark)", fontSize: "0.92rem" }}>
                      <span>{h.day}</span>
                      <span style={{ color: "var(--gold)" }}>{h.time}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="item">
                <div className="ic">🌐</div>
                <div>
                  <h4>Follow Us</h4>
                  <div className="social-links">
                    <a href="#">IG</a>
                    <a href="#">FB</a>
                    <a href="#">X</a>
                    <a href="#">WA</a>
                  </div>
                </div>
              </div>

              <iframe
                className="map-frame"
                title="KLINCUTZ Location"
                src="https://www.google.com/maps?q=Victoria+Island+Lagos&output=embed"
                loading="lazy"
              />
            </div>

            <form className="card" style={{ padding: 30 }} onSubmit={handleSubmit}>
              <h2 style={{ marginBottom: 6 }}>Send a Message</h2>
              <p style={{ color: "var(--gray-dark)", marginBottom: 20 }}>
                Fill out the form and we'll get back to you within 24 hours.
              </p>

              <div className="field">
                <label>Full Name *</label>
                <input
                  className={`input ${errors.name ? "invalid" : ""}`}
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                />
                {errors.name && <div className="field-error">{errors.name}</div>}
              </div>

              <div className="field">
                <label>Email *</label>
                <input
                  className={`input ${errors.email ? "invalid" : ""}`}
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                />
                {errors.email && <div className="field-error">{errors.email}</div>}
              </div>

              <div className="field">
                <label>Phone</label>
                <input
                  className="input"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+234..."
                />
              </div>

              <div className="field">
                <label>Message *</label>
                <textarea
                  className={`textarea ${errors.message ? "invalid" : ""}`}
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="How can we help you?"
                />
                {errors.message && <div className="field-error">{errors.message}</div>}
              </div>

              <button className="btn btn-gold btn-block" disabled={submitting}>
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
