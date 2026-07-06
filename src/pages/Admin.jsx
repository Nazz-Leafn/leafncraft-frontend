import { useEffect, useState } from 'react';
import { Link, Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../components/ServiceCard';
import './Admin.css';

const BACKEND_URL = import.meta.env.VITE_API_URL.replace('/api', '')

// ─── Overview ───────────────────────────────────────────────────────────────
function AdminOverview() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data.stats));
  }, []);

  if (!stats) return <div className="loading-screen"><div className="spinner spinner-lg" /></div>;

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: 'blue' },
    { label: 'Total Orders', value: stats.totalOrders, icon: '📦', color: 'green' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: '⏳', color: 'orange' },
    { label: 'Revenue', value: formatPrice(stats.totalRevenue), icon: '💰', color: 'teal' },
  ];

  return (
    <div>
      <h2 className="admin-section-title">Dashboard Overview</h2>
      <div className="admin-stats">
        {statCards.map((s, i) => (
          <div key={i} className={`admin-stat-card stat-${s.color} animate-fade-up`}>
            <div className="admin-stat-icon">{s.icon}</div>
            <div className="admin-stat-value">{s.value}</div>
            <div className="admin-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h4>Recent Orders</h4>
          <Link to="/admin/orders" className="btn btn-ghost btn-sm">View All →</Link>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map(o => (
                <tr key={o.id}>
                  <td><span className="mono">#{o.id.slice(0,8).toUpperCase()}</span></td>
                  <td>{o.user_name}</td>
                  <td>{o.service_name}</td>
                  <td>{formatPrice(o.total_price)}</td>
                  <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Orders ──────────────────────────────────────────────────────────────────
const STATUSES = ['pending', 'processing', 'sewing', 'finished', 'delivered', 'cancelled'];

// Label tampilan untuk status verifikasi pembayaran (sesuai requirement:
// Menunggu Verifikasi / Pembayaran Diterima / Pembayaran Ditolak)
const PAYMENT_STATUS_LABELS = {
  unpaid:               'Belum Bayar',
  pending_verification: 'Menunggu Verifikasi',
  paid:                 'Pembayaran Diterima',
  rejected:              'Pembayaran Ditolak',
};

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [updating, setUpdating] = useState({});
  const [verifying, setVerifying] = useState({});
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = () => {
     const q = filterStatus ? `?status=${filterStatus}` : '';
  api.get(`/admin/orders${q}`)
    .then(r => {
      setOrders(r.data.orders);
      setLoading(false);
    })
    .catch(err => {
      console.error('Gagal fetch orders:', err);
      setLoading(false); // ← hentikan spinner meski error
    });
  };

  useEffect(() => { fetchOrders(); }, [filterStatus]);

  const updateStatus = async (orderId, status) => {
    setUpdating(prev => ({ ...prev, [orderId]: true }));
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    } catch {}
    setUpdating(prev => ({ ...prev, [orderId]: false }));
  };

  // Verifikasi bukti pembayaran: terima / tolak
  const updatePaymentStatus = async (orderId, payment_status) => {
    setVerifying(prev => ({ ...prev, [orderId]: true }));
    try {
      await api.put(`/admin/orders/${orderId}/payment-status`, { payment_status });
      setOrders(prev => prev.map(o => o.id === orderId
        ? { ...o, payment_status, status: payment_status === 'paid' && o.status === 'pending' ? 'processing' : o.status }
        : o
      ));
      setSelectedOrder(prev => prev && prev.id === orderId
        ? { ...prev, payment_status, status: payment_status === 'paid' && prev.status === 'pending' ? 'processing' : prev.status }
        : prev
      );
    } catch {}
    setVerifying(prev => ({ ...prev, [orderId]: false }));
  };

  return (
    <div>
      <h2 className="admin-section-title">Manage Orders</h2>

      <div className="filter-row">
        <select className="form-select" style={{width: 'auto'}} value={filterStatus} onChange={e => setFilterStatus(e.target.value)} id="order-status-filter">
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="result-count">{orders.length} orders</span>
      </div>

      {loading ? <div className="loading-screen"><div className="spinner spinner-lg" /></div> : (
        <div className="admin-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Ref. Images</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Update</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td>
                      <span className="mono">#{o.id.slice(0,8).toUpperCase()}</span>
                      {o.notes && (
                        <div
                          title={o.notes}
                          style={{
                            fontSize:11, color:'#5a3e00', fontStyle:'italic', marginTop:4,
                            maxWidth:130, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
                            background:'#fff8e1', border:'1px solid #ffe082',
                            borderRadius:4, padding:'2px 6px', display:'inline-block'
                          }}
                        >
                          💬 {o.notes}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="table-user">
                        <div className="user-avatar sm">{o.user_name?.charAt(0)}</div>
                        <div>
                          <div className="table-user-name">{o.user_name}</div>
                          <div className="table-user-email">{o.user_email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>{o.service_name}</div>
                      <div className="table-sub">{o.service_category}</div>
                    </td>
                    <td>{formatPrice(o.total_price)}</td>
                    <td>
                      <span className={`badge badge-${o.payment_status}`}>{PAYMENT_STATUS_LABELS[o.payment_status] || o.payment_status}</span>
                      {o.payment_status === 'pending_verification' && (
                        <div style={{marginTop:4}}>
                          <button
                            className="btn btn-sm"
                            style={{background:'#D4720A', color:'#fff', border:'none', fontSize:11, padding:'3px 8px'}}
                            onClick={() => setSelectedOrder(o)}
                          >
                            🔍 Verify
                          </button>
                        </div>
                      )}
                    </td>
                    <td>
                      {o.images && o.images.length > 0 ? (
                        <div style={{display:'flex', gap:4, flexWrap:'wrap', alignItems:'center'}}>
                          {o.images.slice(0, 3).map((img, idx) => (
                            <img
                              key={img.id}
                              src={`${BACKEND_URL}${img.image_path}`}
                              alt={img.original_name || 'ref'}
                              title={img.original_name}
                              onClick={() => setSelectedOrder(o)}
                              style={{
                                width: 40, height: 40, objectFit: 'cover',
                                borderRadius: 6, border: '2px solid var(--border)',
                                cursor: 'pointer', transition: 'transform 0.15s'
                              }}
                              onMouseEnter={e => e.target.style.transform='scale(1.15)'}
                              onMouseLeave={e => e.target.style.transform='scale(1)'}
                            />
                          ))}
                          {o.images.length > 3 && (
                            <span
                              style={{fontSize:12, color:'var(--text-muted)', cursor:'pointer', fontWeight:600}}
                              onClick={() => setSelectedOrder(o)}
                            >+{o.images.length - 3}</span>
                          )}
                        </div>
                      ) : (
                        <span style={{color:'var(--text-muted)', fontSize:12}}>—</span>
                      )}
                    </td>
                    <td>{new Date(o.created_at).toLocaleDateString('en-ID', {day:'numeric', month:'short'})}</td>
                    <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                    <td>
                      <select
                        className="status-select"
                        value={o.status}
                        onChange={e => updateStatus(o.id, e.target.value)}
                        disabled={updating[o.id]}
                        id={`status-${o.id}`}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {orders.length === 0 && (
            <div className="empty-state"><div className="icon">📦</div><h3>No orders found</h3></div>
          )}
        </div>
      )}

      {/* Image Preview Modal */}
      {selectedOrder && (
        <div
          style={{
            position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', zIndex:1000,
            display:'flex', alignItems:'center', justifyContent:'center', padding:24
          }}
          onClick={() => setSelectedOrder(null)}
        >
          <div
            style={{
              background:'#ffffff', borderRadius:16, padding:24, maxWidth:680,
              width:'100%', maxHeight:'85vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.5)'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16}}>
              <h3 style={{margin:0, color:'#1e2d1c'}}>📋 Order Detail — <span className="mono">#{selectedOrder.id.slice(0,8).toUpperCase()}</span></h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedOrder(null)}>✕ Close</button>
            </div>
            <p style={{color:'#4a6347', marginBottom:12, fontSize:13}}>
              Customer: <strong style={{color:'#1e2d1c'}}>{selectedOrder.user_name}</strong> · Service: <strong style={{color:'#1e2d1c'}}>{selectedOrder.service_name}</strong>
            </p>
            {selectedOrder.notes && (
              <div style={{
                background:'#fffbeb', borderRadius:10, padding:'12px 16px',
                marginBottom:16, borderLeft:'4px solid #f59e0b',
                border:'1px solid #fde68a'
              }}>
                <div style={{fontSize:11, fontWeight:700, color:'#92400e', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.07em'}}>💬 Special Notes from Customer</div>
                <div style={{fontSize:14, color:'#1e2d1c', fontStyle:'italic', lineHeight:1.6, fontWeight:500}}>{selectedOrder.notes}</div>
              </div>
            )}

            {/* ── Bukti Pembayaran + Verifikasi ── */}
            {selectedOrder.payment_proof && (
              <div style={{
                background:'#fff5f5', borderRadius:10, padding:16,
                marginBottom:16, border:'2px solid #CC0000'
              }}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10}}>
                  <div style={{fontSize:12, fontWeight:700, color:'#CC0000', textTransform:'uppercase', letterSpacing:'0.07em'}}>
                    💳 Bukti Pembayaran — {selectedOrder.payment_method?.toUpperCase()}
                  </div>
                  <span className={`badge badge-${selectedOrder.payment_status}`}>
                    {PAYMENT_STATUS_LABELS[selectedOrder.payment_status] || selectedOrder.payment_status}
                  </span>
                </div>

                <a href={`${BACKEND_URL}${selectedOrder.payment_proof}`} target="_blank" rel="noopener noreferrer">
                  <img
                    src={`${BACKEND_URL}${selectedOrder.payment_proof}`}
                    alt="Bukti pembayaran"
                    style={{
                      width:'100%', maxHeight:320, objectFit:'contain',
                      borderRadius:8, border:'1px solid var(--border)',
                      background:'#fff', display:'block', marginBottom:12
                    }}
                  />
                </a>

                {selectedOrder.payment_status === 'pending_verification' && (
                  <div style={{display:'flex', gap:10}}>
                    <button
                      className="btn"
                      style={{flex:1, background:'#1A6B1A', color:'#fff', border:'none'}}
                      disabled={verifying[selectedOrder.id]}
                      onClick={() => updatePaymentStatus(selectedOrder.id, 'paid')}
                    >
                      ✓ Terima Pembayaran
                    </button>
                    <button
                      className="btn"
                      style={{flex:1, background:'#2A2A2A', color:'#fff', border:'none'}}
                      disabled={verifying[selectedOrder.id]}
                      onClick={() => updatePaymentStatus(selectedOrder.id, 'rejected')}
                    >
                      ✕ Tolak Pembayaran
                    </button>
                  </div>
                )}

                {selectedOrder.payment_status === 'paid' && (
                  <div style={{fontSize:13, color:'#1A6B1A', fontWeight:700}}>✓ Pembayaran sudah diverifikasi dan diterima.</div>
                )}
                {selectedOrder.payment_status === 'rejected' && (
                  <button
                    className="btn"
                    style={{background:'#D4720A', color:'#fff', border:'none', fontSize:13}}
                    disabled={verifying[selectedOrder.id]}
                    onClick={() => updatePaymentStatus(selectedOrder.id, 'pending_verification')}
                  >
                    ↺ Kembalikan ke Menunggu Verifikasi
                  </button>
                )}
              </div>
            )}
            {selectedOrder.images && selectedOrder.images.length > 0 && (
              <div style={{fontSize:12, fontWeight:700, color:'#4a6347', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.05em'}}>📸 Reference Images ({selectedOrder.images.length})</div>
            )}
            <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:12}}>
              {selectedOrder.images.map(img => (
                <div key={img.id} style={{borderRadius:10, overflow:'hidden', border:'2px solid var(--border)'}}>
                  <img
                    src={`${BACKEND_URL}${img.image_path}`}
                    alt={img.original_name}
                    style={{width:'100%', height:160, objectFit:'cover', display:'block'}}
                  />
                  <div style={{padding:'6px 8px', fontSize:11, color:'var(--text-muted)', background:'var(--bg-secondary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
                    {img.original_name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Users ───────────────────────────────────────────────────────────────────
function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/users').then(r => { setUsers(r.data.users); setLoading(false); });
  }, []);

  const deleteUser = async (id, name) => {
    if (!confirm(`Delete user "${name}"?`)) return;
    await api.delete(`/admin/users/${id}`);
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  if (loading) return <div className="loading-screen"><div className="spinner spinner-lg" /></div>;

  return (
    <div>
      <h2 className="admin-section-title">Manage Users</h2>
      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Orders</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="table-user">
                      <div className="user-avatar sm">{u.name?.charAt(0)}</div>
                      <div>
                        <div className="table-user-name">{u.name}</div>
                        <div className="table-user-email">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-finished' : 'badge-processing'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>{u.phone || '—'}</td>
                  <td><strong>{u.order_count}</strong></td>
                  <td>{new Date(u.created_at).toLocaleDateString('en-ID', {day:'numeric',month:'short',year:'numeric'})}</td>
                  <td>
                    {u.role !== 'admin' && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteUser(u.id, u.name)}
                        id={`del-user-${u.id}`}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Services ─────────────────────────────────────────────────────────────────
const CATEGORIES = ['Custom Clothing', 'Alterations', 'Embroidery'];

function AdminServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', category: 'Custom Clothing', description: '', price: '', duration: '', image_url: '' });
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);

  const fetchServices = () => api.get('/admin/services').then(r => { setServices(r.data.services); setLoading(false); });
  useEffect(() => { fetchServices(); }, []);

  const openCreate = () => {
    setEditId(null);
    setForm({ name: '', category: 'Custom Clothing', description: '', price: '', duration: '', image_url: '' });
    setImageFile(null);
    setImagePreview('');
    setShowForm(true);
  };

  const openEdit = (s) => {
    setEditId(s.id);
    setForm({ name: s.name, category: s.category, description: s.description, price: s.price, duration: s.duration, image_url: s.image_url || '' });
    setImageFile(null);
    setImagePreview(s.image_url ? `${import.meta.env.VITE_API_URL.replace('/api', '')}${s.image_url}` : '');
    setShowForm(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let finalImageUrl = form.image_url;

      // Upload gambar dulu kalau ada file baru
      if (imageFile) {
        setUploading(true);
        const formData = new FormData();
        formData.append('image', imageFile);
        const uploadRes = await api.post('/admin/services/upload-image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        finalImageUrl = uploadRes.data.image_url;
        setUploading(false);
      }

      if (editId) {
        await api.put(`/admin/services/${editId}`, { ...form, price: parseFloat(form.price), is_active: 1, image_url: finalImageUrl });
      } else {
        await api.post('/admin/services', { ...form, price: parseFloat(form.price), image_url: finalImageUrl });
      }
      setShowForm(false);
      fetchServices();
    } catch { setUploading(false); }
    setSubmitting(false);
  };

  const deleteService = async (id, name) => {
    if (!confirm(`Deactivate service "${name}"?`)) return;
    await api.delete(`/admin/services/${id}`);
    fetchServices();
  };

  if (loading) return <div className="loading-screen"><div className="spinner spinner-lg" /></div>;

  return (
    <div>
      <div className="admin-section-header">
        <h2 className="admin-section-title">Manage Services</h2>
        <button className="btn btn-primary" onClick={openCreate} id="add-service-btn">+ Add Service</button>
      </div>

      {showForm && (
        <div className="admin-card" style={{marginBottom: 24}}>
          <div className="admin-card-header">
            <h4>{editId ? 'Edit Service' : 'Add New Service'}</h4>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="admin-form-grid">
              <div className="form-group">
                <label className="form-label">Service Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price (IDR)</label>
                <input type="number" className="form-input" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required min="0" />
              </div>
              <div className="form-group">
                <label className="form-label">Duration</label>
                <input className="form-input" placeholder="e.g. 7-14 days" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" value={form.description} onChange={e => setForm({...form, description: e.target.value})} required rows={3} />
            </div>
            <div className="form-group">
              <label className="form-label">Gambar Produk</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="form-input"
                onChange={handleImageChange}
                style={{ padding: '6px' }}
              />
              {imagePreview && (
                <div style={{ marginTop: 10 }}>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 8, border: '2px solid var(--border)' }}
                  />
                </div>
              )}
              {!imagePreview && form.image_url && (
                <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                  Gambar saat ini: <a href={`${import.meta.env.VITE_API_URL.replace('/api', '')}${form.image_url}`} target="_blank" rel="noreferrer">lihat gambar</a>
                </div>
              )}
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting || uploading}>
              {uploading ? '⏳ Mengupload gambar...' : submitting ? 'Saving...' : editId ? '💾 Save Changes' : '✅ Create Service'}
            </button>
          </form>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Gambar</th><th>Service</th><th>Category</th><th>Price</th><th>Duration</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {services.map(s => (
                <tr key={s.id}>
                  <td>
                    {s.image_url ? (
                      <img
                        src={`${import.meta.env.VITE_API_URL.replace('/api', '')}${s.image_url}`}
                        alt={s.name}
                        style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 6, border: '2px solid var(--border)' }}
                      />
                    ) : (
                      <div style={{ width: 50, height: 50, borderRadius: 6, background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>👗</div>
                    )}
                  </td>
                  <td>
                    <div className="table-user-name">{s.name}</div>
                    <div className="table-sub" style={{maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{s.description}</div>
                  </td>
                  <td>{s.category}</td>
                  <td>{formatPrice(s.price)}</td>
                  <td>{s.duration}</td>
                  <td><span className={`badge ${s.is_active ? 'badge-finished' : 'badge-cancelled'}`}>{s.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)} id={`edit-svc-${s.id}`}>Edit</button>
                      {s.is_active && (
                        <button className="btn btn-danger btn-sm" onClick={() => deleteService(s.id, s.name)} id={`del-svc-${s.id}`}>Deactivate</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Admin Shell ──────────────────────────────────────────────────────────────
export default function Admin() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Admin – LeafnCraft';
    if (!isAdmin) navigate('/dashboard');
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;

  return (
    <div className="page-wrapper">
      <div className="admin-layout">
        {/* Sidebar */}
        <aside className="admin-sidebar">
          <div className="admin-sidebar-header">
            <div className="user-avatar lg">{user?.name.charAt(0)}</div>
            <div>
              <div className="sidebar-admin-name">{user?.name}</div>
              <div className="sidebar-admin-role">Administrator</div>
            </div>
          </div>

          <nav className="admin-nav">
            {[
              { to: '/admin', label: '📊 Overview', end: true },
              { to: '/admin/orders', label: '📦 Orders' },
              { to: '/admin/users', label: '👥 Users' },
              { to: '/admin/services', label: '🧵 Services' },
            ].map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({isActive}) => `admin-nav-item ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="admin-nav-divider" />
            <Link to="/" className="admin-nav-item">🌿 View Site</Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="admin-main">
          <Routes>
            <Route index element={<AdminOverview />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="services" element={<AdminServices />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}