import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ServiceCard from '../components/ServiceCard';
import './Home.css';

const FEATURES = [
  { icon: '📐', title: 'Precision Tailoring', desc: 'Every stitch crafted to your exact measurements for a perfect fit.', num: '01' },
  { icon: '🎨', title: 'Custom Designs',     desc: 'Bring your vision to life with our expert design consultation.',   num: '02' },
  { icon: '⚡', title: 'Fast Turnaround',    desc: 'Quality work delivered on time, every time. We respect your schedule.', num: '03' },
  { icon: '🌿', title: 'Eco Friendly',       desc: 'Sustainable practices and natural materials for a better tomorrow.', num: '04' },
];

export default function Home() {
  const [featuredServices, setFeaturedServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/services').then(res => {
      setFeaturedServices(res.data.services.slice(0, 3));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="home-page">
      {/* ── Hero ── */}
      <section className="hero ink-texture">
        <div className="hero-bg-strokes">
          <div className="hero-stroke s1" />
          <div className="hero-stroke s2" />
          <div className="hero-stroke s3" />
          <div className="hero-red-circle" />
        </div>

        <div className="container hero-content">
          <div className="hero-text animate-fade-up">
            <div className="hero-eyebrow">
              <div className="hero-eyebrow-line" />
              <span className="hero-eyebrow-text">EST. 2026 — Premium Tailoring</span>
            </div>

            <h1 className="hero-title">
              Craft Your
              <span className="hero-title-red">Identity.</span>
            </h1>

            <p className="hero-subtitle">
              Custom clothing, expert alterations, and beautiful embroidery —
              all crafted with passion and precision. Never settle for less.
            </p>

            <div className="hero-actions">
              <Link to="/services" className="btn btn-primary btn-lg">
                Explore Services →
              </Link>
              <Link to="/about" className="btn btn-secondary btn-lg">
                Our Story
              </Link>
            </div>
          </div>

          <div className="hero-visual animate-fade">
            <div className="hero-card-stack">
              <div className="hero-card primary">
                <div className="hero-card-icon">👗</div>
                <div>
                  <div className="hero-card-title">Custom Dress</div>
                  <div className="hero-card-sub">from Rp 350,000</div>
                </div>
              </div>
              <div className="hero-card accent">
                <div className="hero-card-icon">✂️</div>
                <div>
                  <div className="hero-card-title">Alterations</div>
                  <div className="hero-card-sub">from Rp 60,000</div>
                </div>
              </div>
              <div className="hero-card white">
                <div className="hero-card-icon">🧵</div>
                <div>
                  <div className="hero-card-title">Embroidery</div>
                  <div className="hero-card-sub">from Rp 45,000</div>
                </div>
              </div>
              <div className="floating-badge">
                <span>✦</span> 100% Handcrafted
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <div className="subtitle">Why Choose Us</div>
            <h2>Crafted with Care,<br />Delivered with Pride</h2>
            <p>Our commitment to excellence makes every garment a masterpiece</p>
          </div>
          <div className="features-grid stagger-children">
            {FEATURES.map((f, i) => (
              <div key={i} className="feature-card animate-fade-up">
                <div className="feature-number">{f.num}</div>
                <div className="feature-icon">{f.icon}</div>
                <h4>{f.title}</h4>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Services ── */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <div className="subtitle">Our Services</div>
            <h2>What We Do Best</h2>
            <p>From custom creations to quick alterations, we have you covered</p>
          </div>
          {loading ? (
            <div className="loading-screen"><div className="spinner spinner-lg" /></div>
          ) : (
            <div className="grid-3 stagger-children">
              {featuredServices.map(s => <ServiceCard key={s.id} service={s} />)}
            </div>
          )}
          <div className="view-all">
            <Link to="/services" className="btn btn-secondary btn-lg">
              View All Services →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Process Steps ── */}
      <section className="process-section">
        <div className="container">
          <div className="section-header">
            <div className="subtitle">How It Works</div>
            <h2>Four Steps to Your Perfect Garment</h2>
          </div>
          <div className="process-steps stagger-children">
            {[
              { n: '01', icon: '🔍', title: 'Browse & Choose',   desc: 'Explore our services and select what fits your needs.' },
              { n: '02', icon: '📏', title: 'Share Measurements', desc: 'Enter your body measurements for a custom fit.' },
              { n: '03', icon: '🎨', title: 'Upload Design',      desc: 'Share reference images for custom designs.' },
              { n: '04', icon: '✅', title: 'Receive & Enjoy',    desc: 'We craft and deliver your garment to perfection.' },
            ].map((s, i) => (
              <div key={i} className="process-step animate-fade-up">
                <div className="step-number">{s.n}</div>
                <div className="step-icon">{s.icon}</div>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-content">
              <h2>Ready to Create Something Beautiful?</h2>
              <p>Start your tailoring journey today. Your perfect garment is just a few clicks away — never fold on quality.</p>
              <div className="cta-actions">
                <Link to="/register" className="btn btn-primary btn-lg">Start Your Order</Link>
                <Link to="/services" className="btn btn-secondary btn-lg">Browse Services</Link>
              </div>
            </div>
            <div className="cta-decoration">NEVER<br />FOLD</div>
          </div>
        </div>
      </section>
    </div>
  );
}