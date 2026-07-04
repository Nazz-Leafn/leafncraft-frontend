import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (!/[A-Z]/.test(form.password)) {
      setError('Password must contain at least one uppercase letter');
      return;
    }
    if (!/[0-9]/.test(form.password)) {
      setError('Password must contain at least one number');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/register', form);
      login(res.data.user, res.data.token);
      navigate('/dashboard');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors?.length) {
        setError(data.errors.map(e => e.message).join(' '));
      } else {
        setError(data?.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left Visual */}
      <div className="auth-visual">
        <div className="auth-visual-content">
          <div className="auth-brand">
            <div className="auth-brand-mark">L</div>
            <div>
              <div className="auth-brand-name">LeafnCraft</div>
              <div className="auth-brand-est">EST. 2026</div>
            </div>
          </div>

          <h2 className="auth-headline">
            Join The<br />
            <span>Craft.</span>
          </h2>
          <p className="auth-tagline">
            Create beautiful custom garments tailored just for you. Start your journey with LeafnCraft today.
          </p>

          <div className="auth-features">
            <div className="auth-feature">Custom clothing & alterations</div>
            <div className="auth-feature">Expert embroidery services</div>
            <div className="auth-feature">Real-time order tracking</div>
          </div>
        </div>
      </div>

      {/* Right Form */}
      <div className="auth-form-side">
        <div className="auth-card animate-fade-up">
          <div className="auth-card-header">
            <Link to="/" className="auth-back">← Back to Home</Link>
            <h1>Create Account</h1>
            <p>Start your tailoring journey today</p>
          </div>

          {error && <div className="alert alert-error" style={{marginBottom: 20}}>⚠️ {error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <input
                type="text"
                id="reg-name"
                name="name"
                className="form-input"
                placeholder="Your full name"
                value={form.name}
                onChange={handleChange}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email Address</label>
              <input
                type="email"
                id="reg-email"
                name="email"
                className="form-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">
                Phone Number <span className="optional">(optional)</span>
              </label>
              <input
                type="tel"
                id="reg-phone"
                name="phone"
                className="form-input"
                placeholder="+62 812-xxxx-xxxx"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <input
                type="password"
                id="reg-password"
                name="password"
                className="form-input"
                placeholder="At least 8 characters, 1 uppercase, 1 number"
                value={form.password}
                onChange={handleChange}
                required
                minLength={8}
              />
              <span className="form-hint">Min 8 characters, with 1 uppercase letter & 1 number</span>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              id="register-submit"
              style={{marginTop: 8}}
            >
              {loading ? <><span className="spinner" style={{width:18,height:18,borderWidth:2}} /> Creating account...</> : 'Create Account →'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
