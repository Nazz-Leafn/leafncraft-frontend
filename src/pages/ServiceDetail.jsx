import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../components/ServiceCard';
import './ServiceDetail.css';

const CATEGORY_ICONS = { 'Custom Clothing': '👗', 'Alterations': '✂️', 'Embroidery': '🧵' };

export default function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [measurements, setMeasurements] = useState({
    chest: '', waist: '', hips: '', shoulder: '', sleeve: '', inseam: '', neck: '', height: ''
  });
  const [images, setImages] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [step, setStep] = useState(1); // 1=details, 2=measurements, 3=review
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    api.get(`/services/${id}`).then(res => {
      setService(res.data.service);
      document.title = `${res.data.service.name} – LeafnCraft`;
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, [id]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles(prev => [...prev, ...files]);
    const previews = files.map(f => URL.createObjectURL(f));
    setImages(prev => [...prev, ...previews]);
  };

  const removeImage = (i) => {
    setImages(prev => prev.filter((_, idx) => idx !== i));
    setImageFiles(prev => prev.filter((_, idx) => idx !== i));
  };

  const handleMeasurementChange = (field, value) => {
    setMeasurements(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmitOrder = async () => {
    if (!user) { navigate('/login'); return; }
    setSubmitting(true);
    setError('');
    try {
      // Create order
      const mData = {};
      Object.keys(measurements).forEach(k => {
        if (measurements[k]) mData[k] = parseFloat(measurements[k]);
      });

      const res = await api.post('/orders', {
        service_id: id,
        quantity,
        notes,
        measurements: Object.keys(mData).length > 0 ? mData : undefined
      });

      const newOrderId = res.data.order.id;
      setOrderId(newOrderId);

      // Upload images if any
      if (imageFiles.length > 0) {
        const formData = new FormData();
        imageFiles.forEach(f => formData.append('images', f));
        await api.post(`/orders/${newOrderId}/images`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      setStep(4); // success
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-wrapper"><div className="loading-screen"><div className="spinner spinner-lg" /></div></div>;
  if (!service) return (
    <div className="page-wrapper">
      <div className="container" style={{padding: '80px 24px', textAlign: 'center'}}>
        <h2>Service not found</h2>
        <Link to="/services" className="btn btn-primary" style={{marginTop: 16}}>Back to Services</Link>
      </div>
    </div>
  );

  const isCustom = service.category === 'Custom Clothing';

  return (
    <div className="page-wrapper">
      <div className="service-detail-page">
        <div className="container">
          {/* Breadcrumb */}
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <span>›</span>
            <Link to="/services">Services</Link>
            <span>›</span>
            <span>{service.name}</span>
          </div>

          {step === 4 ? (
            /* Success State */
            <div className="order-success animate-fade-up">
              <div className="success-icon">🎉</div>
              <h2>Order Placed Successfully!</h2>
              <p>Your order for <strong>{service.name}</strong> has been received. Please proceed to payment.</p>
              <div className="success-actions">
                <Link to={`/orders/${orderId}/pay`} className="btn btn-primary btn-lg">
                  💳 Proceed to Payment
                </Link>
                <Link to="/dashboard" className="btn btn-secondary btn-lg">
                  📦 View My Orders
                </Link>
              </div>
            </div>
          ) : (
            <div className="detail-layout">
              {/* Left: Service Info */}
              <div className="detail-info">
                <div className="service-detail-card card">
                  <div className="service-detail-image" style={{background: isCustom ? '#e8f5e9' : service.category === 'Alterations' ? '#e3f2fd' : '#f3e5f5', overflow: 'hidden', position: 'relative'}}>
                    {service.image_url ? (
                      <img
                        src={`${import.meta.env.VITE_API_URL.replace('/api', '')}${service.image_url}`}
                        alt={service.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }}
                      />
                    ) : (
                      <span className="detail-service-icon">{CATEGORY_ICONS[service.category] || '🪡'}</span>
                    )}
                  </div>
                  <div className="card-body">
                    <span className="badge badge-finished">{service.category}</span>
                    <h2 style={{marginTop: 12}}>{service.name}</h2>
                    <p className="detail-description">{service.description}</p>

                    <div className="detail-meta-grid">
                      <div className="detail-meta-item">
                        <span className="meta-label">Starting Price</span>
                        <span className="meta-value price">{formatPrice(service.price)}</span>
                      </div>
                      <div className="detail-meta-item">
                        <span className="meta-label">Estimated Duration</span>
                        <span className="meta-value">⏱ {service.duration}</span>
                      </div>
                    </div>

                    <div className="detail-includes">
                      <h5>What's Included:</h5>
                      <ul>
                        <li>✅ Free initial consultation</li>
                        <li>✅ Fabric selection guidance</li>
                        <li>✅ Up to 2 fitting adjustments</li>
                        <li>✅ Quality guarantee</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Order Form */}
              <div className="detail-order">
                {/* Step Indicator */}
                <div className="steps-indicator">
                  {['Order Details', isCustom ? 'Measurements' : 'Notes', 'Review & Confirm'].map((s, i) => (
                    <div key={i} className={`step-dot ${step > i + 1 ? 'done' : step === i + 1 ? 'active' : ''}`}>
                      <div className="step-dot-circle">{step > i + 1 ? '✓' : i + 1}</div>
                      <span>{s}</span>
                    </div>
                  ))}
                </div>

                <div className="card order-card animate-fade">
                  <div className="card-header">
                    <h4>
                      {step === 1 && '📋 Order Details'}
                      {step === 2 && (isCustom ? '📏 Your Measurements' : '📝 Additional Notes')}
                      {step === 3 && '✅ Review Your Order'}
                    </h4>
                  </div>

                  <div className="card-body">
                    {error && <div className="alert alert-error" style={{marginBottom: 16}}>⚠️ {error}</div>}

                    {step === 1 && (
                      <div>
                        <div className="form-group">
                          <label className="form-label">Quantity</label>
                          <div className="quantity-control">
                            <button className="qty-btn" onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                            <span className="qty-value">{quantity}</span>
                            <button className="qty-btn" onClick={() => setQuantity(q => q + 1)}>+</button>
                          </div>
                        </div>

                        <div className="form-group">
                          <label className="form-label">Special Notes (optional)</label>
                          <textarea
                            className="form-textarea"
                            placeholder="Describe any special requests, color preferences, design details..."
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                            rows={4}
                            id="order-notes"
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Reference Images (optional)</label>
                          <div className="image-upload-zone" onClick={() => document.getElementById('img-upload').click()}>
                            <input
                              type="file"
                              id="img-upload"
                              multiple
                              accept="image/*"
                              style={{display:'none'}}
                              onChange={handleImageChange}
                            />
                            <span className="upload-icon">📎</span>
                            <p>Click to upload design references</p>
                            <span className="upload-hint">JPG, PNG, WEBP up to 5MB each</span>
                          </div>
                          {images.length > 0 && (
                            <div className="image-previews">
                              {images.map((src, i) => (
                                <div key={i} className="image-preview">
                                  <img src={src} alt={`Preview ${i+1}`} />
                                  <button className="remove-image" onClick={() => removeImage(i)}>✕</button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <button className="btn btn-primary btn-full" onClick={() => user ? setStep(2) : navigate('/login')}>
                          Continue →
                        </button>
                        {!user && <p className="login-hint">You need to <Link to="/login">log in</Link> to place an order</p>}
                      </div>
                    )}

                    {step === 2 && isCustom && (
                      <div>
                        <p style={{marginBottom: 16, fontSize: '0.9rem'}}>Enter your body measurements in <strong>centimeters (cm)</strong> for a perfect fit.</p>
                        <div className="measurements-grid">
                          {[
                            {key: 'chest', label: 'Chest', icon: '👕', hint: 'Around the fullest part'},
                            {key: 'waist', label: 'Waist', icon: '⭕', hint: 'Natural waistline'},
                            {key: 'hips', label: 'Hips', icon: '📐', hint: 'Around the fullest part'},
                            {key: 'shoulder', label: 'Shoulder', icon: '🔀', hint: 'Shoulder to shoulder'},
                            {key: 'sleeve', label: 'Sleeve Length', icon: '📏', hint: 'Shoulder to wrist'},
                            {key: 'inseam', label: 'Inseam', icon: '📐', hint: 'Crotch to ankle'},
                            {key: 'neck', label: 'Neck', icon: '⭕', hint: 'Around the neck'},
                            {key: 'height', label: 'Height', icon: '📏', hint: 'Total height'},
                          ].map(m => (
                            <div key={m.key} className="form-group">
                              <label className="form-label">{m.icon} {m.label} <span className="measure-hint">({m.hint})</span></label>
                              <div className="measure-input-wrap">
                                <input
                                  type="number"
                                  className="form-input"
                                  placeholder="0.0"
                                  value={measurements[m.key]}
                                  onChange={e => handleMeasurementChange(m.key, e.target.value)}
                                  min="0"
                                  step="0.5"
                                  id={`measure-${m.key}`}
                                />
                                <span className="measure-unit">cm</span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="step-buttons">
                          <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
                          <button className="btn btn-primary" onClick={() => setStep(3)}>Review Order →</button>
                        </div>
                      </div>
                    )}

                    {step === 2 && !isCustom && (
                      <div>
                        <div className="form-group">
                          <label className="form-label">Additional Details</label>
                          <textarea
                            className="form-textarea"
                            placeholder="Describe what alterations you need, any specific requirements..."
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                            rows={5}
                          />
                        </div>
                        <div className="step-buttons">
                          <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
                          <button className="btn btn-primary" onClick={() => setStep(3)}>Review Order →</button>
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div>
                        <div className="order-review">
                          <div className="review-row">
                            <span>Service</span>
                            <strong>{service.name}</strong>
                          </div>
                          <div className="review-row">
                            <span>Category</span>
                            <strong>{service.category}</strong>
                          </div>
                          <div className="review-row">
                            <span>Quantity</span>
                            <strong>{quantity}</strong>
                          </div>
                          <div className="review-row">
                            <span>Price per unit</span>
                            <strong>{formatPrice(service.price)}</strong>
                          </div>
                          {notes && (
                            <div className="review-row">
                              <span>Notes</span>
                              <strong>{notes}</strong>
                            </div>
                          )}
                          {images.length > 0 && (
                            <div className="review-row">
                              <span>Images</span>
                              <strong>{images.length} file(s)</strong>
                            </div>
                          )}
                          <div className="review-divider" />
                          <div className="review-row total">
                            <span>Total Price</span>
                            <strong className="total-price">{formatPrice(service.price * quantity)}</strong>
                          </div>
                        </div>

                        <div className="step-buttons">
                          <button className="btn btn-secondary" onClick={() => setStep(2)}>← Back</button>
                          <button
                            className="btn btn-primary"
                            onClick={handleSubmitOrder}
                            disabled={submitting}
                          >
                            {submitting ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}} /> Placing Order...</> : '🛒 Place Order'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}