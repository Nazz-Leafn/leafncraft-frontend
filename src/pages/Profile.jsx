import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

export default function Profile() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('info');

  useEffect(() => {
    document.title = 'My Profile – LeafnCraft';
    if (!user) { navigate('/login'); return; }
    // Load current user data
    api.get('/auth/me').then(res => {
      const u = res.data.user;
      setForm({ name: u.name || '', phone: u.phone || '', address: u.address || '' });
    }).catch(() => {
      setForm({ name: user.name || '', phone: '', address: '' });
    });
  }, [user, navigate]);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const handlePwChange = e => setPasswords(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(''); setSuccessMsg('');
    try {
      await api.put('/auth/profile', form);
      // Update stored user info
      const token = localStorage.getItem('leafncraft_token');
      const updatedUser = { ...user, name: form.name };
      login(updatedUser, token);
      setSuccessMsg('Profile updated successfully!');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async e => {
    e.preventDefault();
    setPwError(''); setPwSuccess('');
    if (passwords.newPass !== passwords.confirm) {
      setPwError('New passwords do not match.');
      return;
    }
    if (passwords.newPass.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (!/[A-Z]/.test(passwords.newPass)) {
      setPwError('New password must contain at least one uppercase letter.');
      return;
    }
    if (!/[0-9]/.test(passwords.newPass)) {
      setPwError('New password must contain at least one number.');
      return;
    }
    setPwLoading(true);
    try {
      await api.put('/auth/password', {
        current_password: passwords.current,
        new_password: passwords.newPass
      });
      setPwSuccess('Password changed successfully!');
      setPasswords({ current: '', newPass: '', confirm: '' });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors?.length) {
        setPwError(data.errors.map(e => e.message).join(' '));
      } else {
        setPwError(data?.message || 'Failed to change password.');
      }
    } finally {
      setPwLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="page-wrapper">
      <div className="profile-page">
        <div className="container">
          {/* Header */}
          <div className="profile-header animate-fade-up">
            <div className="profile-avatar-lg">{user.name?.charAt(0).toUpperCase()}</div>
            <div>
              <h1>{user.name}</h1>
              <p>{user.email}</p>
              {user.role === 'admin' && <span className="badge badge-admin">Admin</span>}
            </div>
          </div>

          {/* Tabs */}
          <div className="profile-tabs">
            <button
              className={`profile-tab ${activeTab === 'info' ? 'active' : ''}`}
              onClick={() => setActiveTab('info')}
              id="tab-profile-info"
            >
              👤 Personal Info
            </button>
            <button
              className={`profile-tab ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
              id="tab-profile-security"
            >
              🔒 Security
            </button>
          </div>

          {/* Personal Info Tab */}
          {activeTab === 'info' && (
            <div className="profile-card card animate-fade-up">
              <div className="card-header">
                <h3>Personal Information</h3>
                <p>Update your name, phone, and address</p>
              </div>
              <div className="card-body">
                {successMsg && <div className="alert alert-success">✅ {successMsg}</div>}
                {errorMsg && <div className="alert alert-error">❌ {errorMsg}</div>}
                <form onSubmit={handleSubmit} className="profile-form">
                  <div className="form-group">
                    <label htmlFor="prof-name" className="form-label">Full Name</label>
                    <input
                      id="prof-name"
                      type="text"
                      name="name"
                      className="form-input"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="prof-email" className="form-label">Email Address</label>
                    <input
                      id="prof-email"
                      type="email"
                      className="form-input"
                      value={user.email}
                      disabled
                      style={{ opacity: 0.6, cursor: 'not-allowed' }}
                    />
                    <small className="form-hint">Email cannot be changed</small>
                  </div>
                  <div className="form-group">
                    <label htmlFor="prof-phone" className="form-label">Phone Number</label>
                    <input
                      id="prof-phone"
                      type="tel"
                      name="phone"
                      className="form-input"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+62 xxx xxxx xxxx"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="prof-address" className="form-label">Address</label>
                    <textarea
                      id="prof-address"
                      name="address"
                      className="form-input form-textarea"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Your delivery address"
                      rows={3}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                    id="save-profile-btn"
                  >
                    {loading ? <span className="spinner spinner-sm" /> : '💾 Save Changes'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="profile-card card animate-fade-up">
              <div className="card-header">
                <h3>Change Password</h3>
                <p>Keep your account secure with a strong password</p>
              </div>
              <div className="card-body">
                {pwSuccess && <div className="alert alert-success">✅ {pwSuccess}</div>}
                {pwError && <div className="alert alert-error">❌ {pwError}</div>}
                <form onSubmit={handlePasswordChange} className="profile-form">
                  <div className="form-group">
                    <label htmlFor="current-pw" className="form-label">Current Password</label>
                    <input
                      id="current-pw"
                      type="password"
                      name="current"
                      className="form-input"
                      value={passwords.current}
                      onChange={handlePwChange}
                      required
                      placeholder="Enter current password"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="new-pw" className="form-label">New Password</label>
                    <input
                      id="new-pw"
                      type="password"
                      name="newPass"
                      className="form-input"
                      value={passwords.newPass}
                      onChange={handlePwChange}
                      required
                      placeholder="At least 8 chars, 1 uppercase, 1 number"
                      minLength={8}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="confirm-pw" className="form-label">Confirm New Password</label>
                    <input
                      id="confirm-pw"
                      type="password"
                      name="confirm"
                      className="form-input"
                      value={passwords.confirm}
                      onChange={handlePwChange}
                      required
                      placeholder="Repeat new password"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={pwLoading}
                    id="change-pw-btn"
                  >
                    {pwLoading ? <span className="spinner spinner-sm" /> : '🔒 Change Password'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
