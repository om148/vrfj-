import { FiTruck, FiHeart, FiAward, FiPhone, FiMapPin, FiMail } from "react-icons/fi";
import "../../styles/pages/AboutUs.css";

const STATS = [
  { value: "10K+",  label: "Happy Customers" },
  { value: "500+",  label: "Unique Designs"   },
  { value: "98%",   label: "Satisfaction Rate" },
  { value: "100%",  label: "Quality Assured"  },
];

const VALUES = [
  {
    icon: <FiAward />,
    title: "Premium Finish",
    desc: "Every piece undergoes rigorous quality checks ensuring a flawless, long-lasting finish that rivals real jewellery.",
  },
  {
    icon: <FiHeart />,
    title: "Crafted with Passion",
    desc: "Our artisans blend traditional Indian design sensibilities with modern fashion trends to create truly unique pieces.",
  },
  {
    icon: <FiTruck />,
    title: "Swift & Safe Delivery",
    desc: "Free shipping on orders above ₹999. All orders are carefully packed and delivered within 5–7 business days.",
  },
  {
    icon: <FiPhone />,
    title: "Dedicated Support",
    desc: "Our friendly support team is available 7 days a week to assist you with queries, exchanges, and returns.",
  },
];

const TEAM = [
  { initials: "RJ", name: "Ruchita Joshi", role: "Founder & Creative Director", color: "#A61F4D" },
  { initials: "PV", name: "Priya Verma",   role: "Head of Design",              color: "#c5a059" }, // Gold
  { initials: "AK", name: "Ankit Kapoor",  role: "Operations Manager",          color: "#A61F4D" },
  { initials: "NS", name: "Neha Shah",     role: "Customer Experience Lead",    color: "#c5a059" },
];

export default function AboutUs() {
  return (
    <div className="about-page">

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="about-hero">
        <div className="about-hero-inner">
          <span className="about-eyebrow">Our Story</span>
          <h1>VR Fashion Jewellery</h1>
          <p>
            Born from a passion for beautiful accessories and a belief that style should be accessible —
            we bring you premium fashion jewellery that makes every outfit shine.
          </p>
        </div>
        <div className="about-hero-shapes">
          <div className="shape shape-1" />
          <div className="shape shape-2" />
          <div className="shape shape-3" />
        </div>
      </section>

      {/* ── STATS ────────────────────────────────────────── */}
      <section className="about-stats-bar">
        {STATS.map((s, i) => (
          <div className="about-stat" key={i}>
            <h2>{s.value}</h2>
            <p>{s.label}</p>
          </div>
        ))}
      </section>

      {/* ── STORY SECTION ────────────────────────────────── */}
      <section className="about-story-section">
        <div className="about-story-grid">
          <div className="about-story-visual">
            <div className="story-card story-card-main">
              <span className="story-icon">💍</span>
              <h3>Artistic Fashion<br/>Jewellery</h3>
              <p>Designed for the modern Indian woman</p>
            </div>
            <div className="story-card story-card-sub">
              <span className="story-sub-icon">✨</span>
              <p>Est. 2020 — Surat, Gujarat</p>
            </div>
          </div>
          <div className="about-story-content">
            <span className="section-eyebrow">Who We Are</span>
            <h2>From a Small Dream to Your Jewellery Box</h2>
            <p>
              VR Fashion Jewellery was founded in 2020 with a simple mission: offer stunning, 
              trend-forward fashion jewellery at prices that don't break the bank. We believe 
              every woman deserves to feel glamorous — whether she's heading to a wedding, 
              a festive celebration, or simply stepping out for the day.
            </p>
            <p>
              Our collection is carefully curated to reflect the richness of Indian traditions 
              while embracing contemporary global trends. From classic gold-toned sets to 
              bold statement pieces — there's something for everyone at VR.
            </p>
            <div className="story-highlights">
              <div className="story-highlight">
                <span>🎨</span>
                <p>Designer-inspired aesthetics</p>
              </div>
              <div className="story-highlight">
                <span>🏆</span>
                <p>Premium-grade non-tarnish plating</p>
              </div>
              <div className="story-highlight">
                <span>♻️</span>
                <p>Sustainable & skin-friendly materials</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── VALUES ───────────────────────────────────────── */}
      <section className="about-values-section">
        <div className="about-values-inner">
          <div className="about-values-header">
            <span className="section-eyebrow">Our Promise</span>
            <h2>Why Customers Love VR</h2>
          </div>
          <div className="about-values-grid">
            {VALUES.map((v, i) => (
              <div className="value-card" key={i}>
                <span className="value-card-icon">{v.icon}</span>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TEAM ─────────────────────────────────────────── */}
      <section className="about-team-section">
        <div className="about-team-inner">
          <span className="section-eyebrow">The People Behind VR</span>
          <h2>Meet Our Team</h2>
          <p className="team-subtitle">
            A passionate group of individuals dedicated to bringing you the finest fashion jewellery experience.
          </p>
          <div className="team-grid">
            {TEAM.map((m, i) => (
              <div className="team-card" key={i}>
                <div className="team-avatar" style={{ background: m.color + "22", border: `2px solid ${m.color}40` }}>
                  <span style={{ color: m.color }}>{m.initials}</span>
                </div>
                <h4>{m.name}</h4>
                <p className="team-role">{m.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT STRIP ────────────────────────────────── */}
      <section className="about-contact-strip">
        <h2>Have Questions? We'd Love to Hear from You</h2>
        <div className="contact-strip-cards">
          <a href="tel:+919876543210" className="contact-strip-card">
            <FiPhone />
            <div>
              <strong>Call Us</strong>
              <span>+91 98765 43210</span>
            </div>
          </a>
          <a href="mailto:support@vrfashionjewellery.com" className="contact-strip-card">
            <FiMail />
            <div>
              <strong>Email Us</strong>
              <span>support@vrfashionjewellery.com</span>
            </div>
          </a>
          <div className="contact-strip-card">
            <FiMapPin />
            <div>
              <strong>Store Address</strong>
              <span>Surat, Gujarat, India</span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
