import { useState } from "react";
import { toast } from "react-toastify";
import { FiMapPin, FiPhone, FiMail, FiClock, FiSend, FiCheckCircle, FiChevronDown } from "react-icons/fi";
import "../../styles/pages/ContactUs.css";

const FAQS = [
  { q: "Do you ship across India?", a: "Yes! We ship to all major cities and towns across India with free shipping on orders above ₹999." },
  { q: "What is your return policy?", a: "We accept returns within 7 days for unused, undamaged items in original packaging. Reach out to us to initiate a return." },
  { q: "Is the jewellery skin-friendly?", a: "All our jewellery is made from hypoallergenic, nickel-free alloys with premium-grade plating, making it safe for most skin types." },
  { q: "How long does delivery take?", a: "Standard delivery: 5–7 business days. Express delivery (select cities): 2–3 business days. You'll receive a tracking link once shipped." },
  { q: "Can I exchange a product?", a: "Yes, we offer size and design exchanges within 7 days. Contact our support team and we'll sort it out for you." },
];

export default function ContactUs() {
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const fetchHistory = async () => {
    if (!formData.email) return;
    try {
      const emailToUse = formData.email;
      const res = await fetch(`${API_URL}/api/contact/history/${emailToUse}`);
      const historyData = await res.json();
      setHistory(Array.isArray(historyData) ? historyData : []);
      setShowHistory(true);
    } catch (err) {
      console.error("History error:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.warning("Please fill all required fields.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setSubmitted(true);
        toast.success("Message sent! We'll get back to you within 24 hours.");
        fetchHistory();
      }
    } catch (e) {
      console.error(e);
      toast.error("Could not send message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page">

      {/* ── HERO ──────────────────────────────────────── */}
      <section className="contact-hero">
        <div className="contact-hero-inner">
          <span className="contact-eyebrow">Get in Touch</span>
          <h1>We're Always Here for You</h1>
          <p>
            Whether you have a question about an order, need styling advice, or just want to say hello —
            our team is ready to help, 7 days a week.
          </p>
        </div>
        <div className="contact-hero-bg" />
      </section>

      {/* ── INFO CARDS ────────────────────────────────── */}
      <section className="contact-info-section">
        <div className="info-cards-row">
          <div className="info-card">
            <span className="info-card-icon"><FiPhone /></span>
            <h3>Call Us</h3>
            <p>+91 98765 43210</p>
            <span className="info-card-sub">Mon – Sun, 10 AM – 8 PM</span>
          </div>
          <div className="info-card">
            <span className="info-card-icon"><FiMail /></span>
            <h3>Email Us</h3>
            <p>support@vrfashionjewellery.com</p>
            <span className="info-card-sub">Response within 24 hours</span>
          </div>
          <div className="info-card">
            <span className="info-card-icon"><FiMapPin /></span>
            <h3>Our Store</h3>
            <p>Surat, Gujarat</p>
            <span className="info-card-sub">India — 395001</span>
          </div>
          <div className="info-card">
            <span className="info-card-icon"><FiClock /></span>
            <h3>Business Hours</h3>
            <p>Mon – Fri: 10 AM – 7 PM</p>
            <span className="info-card-sub">Sat – Sun: 11 AM – 5 PM</span>
          </div>
        </div>
      </section>

      {/* ── FORM + MAP ────────────────────────────────── */}
      <section className="contact-form-map-section">
        <div className="contact-form-map-inner">

          {/* Form */}
          <div className="contact-form-box">
            <h2>Send Us a Message</h2>
            <p className="form-desc">Fill in the form below and we'll get back to you as soon as possible.</p>

            {submitted ? (
              <div className="form-success">
                <FiCheckCircle className="success-icon" />
                <h3>Thank You!</h3>
                <p>Your message has been sent. Our team will respond within 24 hours.</p>
                <button onClick={() => { setSubmitted(false); setFormData({ name: "", email: "", phone: "", subject: "", message: "" }); }}>
                  Send Another Message
                </button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="contact-name">Full Name <span>*</span></label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-email">Email Address <span>*</span></label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="contact-phone">Phone Number</label>
                    <input
                      id="contact-phone"
                      type="tel"
                      name="phone"
                      placeholder="+91 XXXXX XXXXX"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-subject">Subject <span>*</span></label>
                    <input
                      id="contact-subject"
                      type="text"
                      name="subject"
                      placeholder="e.g. Order issue, Product query"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group form-group-full">
                  <label htmlFor="contact-message">Message <span>*</span></label>
                  <textarea
                    id="contact-message"
                    name="message"
                    placeholder="Tell us how we can help you..."
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button type="submit" className="contact-submit-btn" disabled={loading}>
                  {loading ? (
                    <span className="btn-loading">Sending…</span>
                  ) : (
                    <>
                      <FiSend /> Send Message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Map / Visual panel */}
          <div className="contact-map-panel">
            <div className="map-header">
              <h3>Find Us</h3>
              <p>We're located in the heart of Surat, Gujarat's jewellery hub.</p>
            </div>
            <div className="map-visual">
              <div className="map-placeholder">
                <FiMapPin className="map-pin-icon" />
                <p>VR Fashion Jewellery</p>
                <span>Surat, Gujarat – 395001</span>
              </div>
            </div>
            <div className="quick-links">
              <a href="tel:+919876543210" className="quick-link-btn">
                <FiPhone /> Call Now
              </a>
              <a href="mailto:support@vrfashionjewellery.com" className="quick-link-btn">
                <FiMail /> Email Us
              </a>
            </div>
          </div>

        </div>

        {/* REPLIES SECTION */}
        {(history.length > 0 || showHistory) && (
          <div className="contact-history-section" style={{ marginTop: '50px', padding: '0 20px' }}>
            <div className="history-header" style={{ textAlign: 'center', marginBottom: '30px' }}>
               <h2 style={{ fontSize: '2rem', textTransform: 'uppercase', letterSpacing: '2px' }}>Our Conversation</h2>
               <p>Track your inquiries and our team's responses below.</p>
            </div>
            <div className="history-list" style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '30px' }}>
               {history.length === 0 ? (
                 <p style={{ textAlign: 'center', color: '#888' }}>No inquiries found for this email.</p>
               ) : (
                 history.map((msg, idx) => (
                   <div key={idx} className="history-chat-bubble" style={{ borderBottom: '1px solid #f0f0f0', paddingBottom: '20px' }}>
                      <div className="user-query" style={{ marginBottom: '15px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#10b981', textTransform: 'uppercase' }}>{msg.subject}</span>
                          <span style={{ fontSize: '11px', color: '#bbb' }}>{new Date(msg.createdAt?.seconds ? msg.createdAt.seconds * 1000 : msg.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: '15px', color: '#333', lineHeight: '1.6' }}><strong>You:</strong> {msg.message}</p>
                      </div>
                      
                      {msg.reply && (
                        <div className="admin-response" style={{ marginLeft: '20px', paddingLeft: '15px', borderLeft: '2px solid #000' }}>
                          <p style={{ margin: 0, fontSize: '15px', color: '#000', fontWeight: '500' }}><strong>VRFJ Team:</strong> {msg.reply}</p>
                          <span style={{ fontSize: '11px', color: '#999', display: 'block', marginTop: '5px' }}>
                            Replied on {new Date(msg.repliedAt?.seconds ? msg.repliedAt.seconds * 1000 : msg.repliedAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                   </div>
                 ))
               )}
            </div>
          </div>
        )}
      </section>

      {/* ── FAQ SECTION ───────────────────────────────── */}
      <section className="contact-faq-section">
        <div className="faq-inner">
          <span className="contact-eyebrow">FAQs</span>
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            {FAQS.map((faq, i) => (
              <div
                key={i}
                className={`faq-item ${openFaq === i ? "open" : ""}`}
              >
                <button
                  className="faq-question"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  {faq.q}
                  <FiChevronDown className="faq-chevron" />
                </button>
                <div className="faq-answer">
                  <p>{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
