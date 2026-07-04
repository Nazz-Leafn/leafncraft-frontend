import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../components/ServiceCard';
import './Dashboard.css';

const STATUS_STEPS = ['pending', 'processing', 'sewing', 'finished', 'delivered'];

function StatusTracker({ status }) {
  const currentIndex = STATUS_STEPS.indexOf(status);
  const isCancelled = status === 'cancelled';

  return (
    <div className={`status-tracker ${isCancelled ? 'cancelled' : ''}`}>
      {STATUS_STEPS.map((s, i) => (
        <div key={s} className={`tracker-step ${i <= currentIndex && !isCancelled ? 'done' : ''} ${i === currentIndex && !isCancelled ? 'current' : ''}`}>
          <div className="tracker-dot">
            {i < currentIndex && !isCancelled ? '✓' : i + 1}
          </div>
          <span className="tracker-label">
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </span>
          {i < STATUS_STEPS.length - 1 && <div className="tracker-line" />}
        </div>
      ))}
    </div>
  );
}

function OrderCard({ order, onSelect }) {
  const badgeClass = `badge badge-${order.status}`;

  return (
    <div className="order-card card animate-fade-up" onClick={() => onSelect(order)}>
      <div className="card-body order-card-body">
        <div className="order-card-top">
          <div>
            <div className="order-id">#{order.id.slice(0,8).toUpperCase()}</div>
            <div className="order-service-name">{order.service_name}</div>
          </div>
          <div className="order-card-badges">
            <span className={badgeClass}>{order.status}</span>
            <span className={`badge badge-${order.payment_status}`}>{order.payment_status}</span>
          </div>
        </div>

        <StatusTracker status={order.status} />

        <div className="order-card-footer">
          <div className="order-meta-row">
            <span>📅 {new Date(order.created_at).toLocaleDateString('en-ID', {day:'numeric',month:'short',year:'numeric'})}</span>
            <span>🧵 {order.service_category}</span>
            <span>📦 Qty: {order.quantity}</span>
          </div>
          <div className="order-price-row">
            <span className="order-total">{formatPrice(order.total_price)}</span>
            {order.payment_status === 'unpaid' && (
              <Link
                to={`/orders/${order.id}/pay`}
                className="btn btn-primary btn-sm"
                onClick={e => e.stopPropagation()}
              >
                💳 Pay Now
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetail, setOrderDetail] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    document.title = 'My Dashboard – LeafnCraft';
    api.get('/orders/my').then(res => {
      setOrders(res.data.orders);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSelectOrder = async (order) => {
    setSelectedOrder(order);
    try {
      const res = await api.get(`/orders/${order.id}`);
      setOrderDetail(res.data);
    } catch {}
  };

  const filtered = filterStatus === 'all'
    ? orders
    : orders.filter(o => o.status === filterStatus);

  const stats = {
    total: orders.length,
    processing: orders.filter(o => ['processing', 'sewing'].includes(o.status)).length,
    finished: orders.filter(o => o.status === 'finished' || o.status === 'delivered').length,
    unpaid: orders.filter(o => o.payment_status === 'unpaid').length,
  };

  return (
    <div className="page-wrapper">
      <div className="dashboard-page">
        <div className="container">
          {/* Header */}
          <div className="dashboard-header animate-fade-up">
            <div>
              <h1>Welcome back, {user?.name.split(' ')[0]}! 👋</h1>
              <p>Track your orders and manage your tailoring requests.</p>
            </div>
            <Link to="/services" className="btn btn-primary">+ New Order</Link>
          </div>

          {/* Stats */}
          <div className="dashboard-stats stagger-children">
            {[
              { label: 'Total Orders', value: stats.total, icon: '📦', color: 'green' },
              { label: 'In Progress', value: stats.processing, icon: '🧵', color: 'blue' },
              { label: 'Completed', value: stats.finished, icon: '✅', color: 'teal' },
              { label: 'Awaiting Payment', value: stats.unpaid, icon: '💳', color: 'orange' },
            ].map((s, i) => (
              <div key={i} className={`stat-card animate-fade-up stat-${s.color}`}>
                <div className="stat-card-icon">{s.icon}</div>
                <div className="stat-card-value">{s.value}</div>
                <div className="stat-card-label">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="dashboard-content">
            {/* Orders List */}
            <div className="orders-section">
              <div className="orders-header">
                <h3>My Orders</h3>
                <div className="filter-tabs">
                  {['all', 'pending', 'processing', 'sewing', 'finished', 'delivered'].map(s => (
                    <button
                      key={s}
                      className={`filter-tab ${filterStatus === s ? 'active' : ''}`}
                      onClick={() => setFilterStatus(s)}
                      id={`filter-${s}`}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <div className="loading-screen"><div className="spinner spinner-lg" /></div>
              ) : filtered.length === 0 ? (
                <div className="empty-state">
                  <div className="icon">📦</div>
                  <h3>{filterStatus === 'all' ? 'No orders yet' : `No ${filterStatus} orders`}</h3>
                  <p>{filterStatus === 'all' ? "Start your tailoring journey!" : "Check other status filters"}</p>
                  {filterStatus === 'all' && (
                    <Link to="/services" className="btn btn-primary" style={{marginTop: 16}}>Browse Services</Link>
                  )}
                </div>
              ) : (
                <div className="orders-list stagger-children">
                  {filtered.map(o => (
                    <OrderCard
                      key={o.id}
                      order={o}
                      onSelect={handleSelectOrder}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Order Detail Panel */}
            {selectedOrder && (
              <div className="order-detail-panel card animate-fade">
                <div className="card-header panel-header">
                  <h4>Order Details</h4>
                  <button className="panel-close" onClick={() => { setSelectedOrder(null); setOrderDetail(null); }}>✕</button>
                </div>
                <div className="card-body">
                  <div className="panel-order-id">#{selectedOrder.id.slice(0,8).toUpperCase()}</div>
                  <h4 className="panel-service-name">{selectedOrder.service_name}</h4>

                  <div className="panel-status">
                    <span className={`badge badge-${selectedOrder.status}`}>{selectedOrder.status}</span>
                    <span className={`badge badge-${selectedOrder.payment_status}`}>{selectedOrder.payment_status}</span>
                  </div>

                  <StatusTracker status={selectedOrder.status} />

                  <div className="panel-divider" />

                  <div className="panel-details">
                    <div className="panel-row"><span>Service</span><strong>{selectedOrder.service_name}</strong></div>
                    <div className="panel-row"><span>Category</span><strong>{selectedOrder.service_category}</strong></div>
                    <div className="panel-row"><span>Quantity</span><strong>{selectedOrder.quantity}</strong></div>
                    <div className="panel-row"><span>Duration</span><strong>⏱ {selectedOrder.service_duration}</strong></div>
                    <div className="panel-row"><span>Total</span><strong className="panel-price">{formatPrice(selectedOrder.total_price)}</strong></div>
                    {selectedOrder.payment_method && (
                      <div className="panel-row"><span>Payment</span><strong>{selectedOrder.payment_method.replace(/_/g, ' ')}</strong></div>
                    )}
                    <div className="panel-row"><span>Ordered</span><strong>{new Date(selectedOrder.created_at).toLocaleDateString('en-ID', {day:'numeric',month:'long',year:'numeric'})}</strong></div>
                    {selectedOrder.notes && (
                      <div className="panel-notes">
                        <span>Notes:</span>
                        <p>{selectedOrder.notes}</p>
                      </div>
                    )}
                  </div>

                  {/* Measurements */}
                  {orderDetail?.measurements && (
                    <>
                      <div className="panel-divider" />
                      <h5 style={{marginBottom: 12}}>📏 Measurements</h5>
                      <div className="measurements-display">
                        {Object.entries(orderDetail.measurements)
                          .filter(([k, v]) => !['id','order_id','notes'].includes(k) && v)
                          .map(([k, v]) => (
                            <div key={k} className="measurement-chip">
                              <span className="chip-label">{k.charAt(0).toUpperCase() + k.slice(1)}</span>
                              <span className="chip-value">{v} cm</span>
                            </div>
                          ))}
                      </div>
                    </>
                  )}

                  {/* Images */}
                  {orderDetail?.images && orderDetail.images.length > 0 && (
                    <>
                      <div className="panel-divider" />
                      <h5 style={{marginBottom: 12}}>🖼 Design References</h5>
                      <div className="panel-images">
                        {orderDetail.images.map(img => (
                          <img key={img.id} src={img.image_path} alt={img.original_name} className="panel-image" />
                        ))}
                      </div>
                    </>
                  )}

                  {selectedOrder.payment_status === 'unpaid' && (
                    <Link to={`/orders/${selectedOrder.id}/pay`} className="btn btn-primary btn-full" style={{marginTop: 16}}>
                      💳 Pay Now
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
