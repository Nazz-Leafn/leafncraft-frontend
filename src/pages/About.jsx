import { Link } from 'react-router-dom';
import './About.css';

const TEAM = [
  { name: 'Edna "E" Mode', role: 'Master Tailor', emoji: '👗',  },
  { name: 'Ivan Gunawan', role: 'Embroidery Expert', emoji: '🧵',  },
  { name: 'Jackabble', role: 'Design Consultant', emoji: '🎨',  },
  { name: 'Nathanael Moss', role: 'Alteration Specialist', emoji: '✂️', },
];

const VALUES = [
  { icon: '🌿', title: 'Sustainability', desc: 'We use eco-friendly fabrics and minimize waste in every stitch.' },
  { icon: '❤️', title: 'Passion', desc: 'Every garment is crafted with love and dedication to perfection.' },
  { icon: '🤝', title: 'Integrity', desc: 'Honest pricing, transparent timelines, and quality you can trust.' },
  { icon: '🚀', title: 'Innovation', desc: 'Blending traditional techniques with modern design sensibilities.' },
];

const MILESTONES = [
  { year: '2026', title: 'Founded', desc: 'LeafnCraft opened its first atelier in Bogor.' },

];

export default function About() {
  return (
    <div className="about-page">
      {/* Hero */}
      <section className="about-hero">
        <div className="about-hero-decoration">
          <div className="about-circle c1" />
          <div className="about-circle c2" />
        </div>
        <div className="container about-hero-content animate-fade-up">
          <div className="subtitle">Our Story</div>
          <h1>Crafting Excellence <br /><span className="hero-highlight">Since 2026</span></h1>
          <p>
            LeafnCraft was born from a simple belief: everyone deserves clothing that fits perfectly
            and feels beautiful. We combine traditional tailoring artistry with modern convenience
            to bring you a truly premium experience.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="section">
        <div className="container">
          <div className="mission-grid">
            <div className="mission-card animate-fade-up">
              <div className="mission-icon">🎯</div>
              <h3>Our Mission</h3>
              <p>
                To make premium, custom-tailored clothing accessible to everyone — delivering 
                craftsmanship, precision, and style with every order.
              </p>
            </div>
            <div className="mission-card accent animate-fade-up">
              <div className="mission-icon">✨</div>
              <h3>Our Vision</h3>
              <p>
                To be Indonesia's most trusted tailoring platform, where technology meets 
                traditional artisanship for an unmatched customer experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section values-section">
        <div className="container">
          <div className="section-header">
            <div className="subtitle">What We Stand For</div>
            <h2>Our Core Values</h2>
            <p>Principles that guide every stitch we make</p>
          </div>
          <div className="features-grid stagger-children">
            {VALUES.map((v, i) => (
              <div key={i} className="feature-card animate-fade-up">
                <div className="feature-icon">{v.icon}</div>
                <h4>{v.title}</h4>
                <p>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section timeline-section">
        <div className="container">
          <div className="section-header">
            <div className="subtitle">Our Journey</div>
            <h2>Milestones</h2>
          </div>
          <div className="timeline">
            {MILESTONES.map((m, i) => (
              <div key={i} className={`timeline-item animate-fade-up ${i % 2 === 0 ? 'left' : 'right'}`}>
                <div className="timeline-year">{m.year}</div>
                <div className="timeline-dot" />
                <div className="timeline-content card">
                  <div className="card-body">
                    <h4>{m.title}</h4>
                    <p>{m.desc}</p>
                  </div>
                </div>
              </div>
            ))}
            <div className="timeline-line" />
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="subtitle">Meet the Artisans</div>
            <h2>The Hands Behind Your Garments</h2>
            <p>Passionate craftspeople with decades of combined experience</p>
          </div>
          <div className="team-grid stagger-children">
            {TEAM.map((t, i) => (
              <div key={i} className="team-card card animate-fade-up">
                <div className="card-body team-card-body">
                  <div className="team-avatar">{t.emoji}</div>
                  <h4 className="team-name">{t.name}</h4>
                  <div className="team-role">{t.role}</div>
                  <div className="team-years">{t.years}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-content">
              <h2>Ready to Experience LeafnCraft?</h2>
              <p>Join 500+ happy customers and let us create something beautiful for you.</p>
              <div className="cta-actions">
                <Link to="/services" className="btn btn-primary btn-lg">Browse Services</Link>
                <Link to="/register" className="btn btn-secondary btn-lg">Get Started</Link>
              </div>
            </div>
            <div className="cta-decoration">🌿</div>
          </div>
        </div>
      </section>
    </div>
  );
}
