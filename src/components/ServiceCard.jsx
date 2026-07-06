import { Link } from 'react-router-dom';
import './ServiceCard.css';

const CATEGORY_ICONS = {
  'Custom Clothing': '👗',
  'Alterations':     '✂️',
  'Embroidery':      '🧵',
};

export function formatPrice(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

const BACKEND_URL = import.meta.env.VITE_API_URL.replace('/api', '')

export default function ServiceCard({ service }) {
  const icon = CATEGORY_ICONS[service.category] || '🪡';

  return (
    <div className="service-card animate-fade-up">
      <div className="service-card-image">
        {service.image_url ? (
          <img
            src={`${BACKEND_URL}${service.image_url}`}
            alt={service.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }}
          />
        ) : (
          <span className="service-icon">{icon}</span>
        )}
        <span className="category-tag">{service.category}</span>
      </div>

      <div className="service-card-body">
        <h4 className="service-name">{service.name}</h4>
        <p className="service-description">{service.description}</p>

        <div className="service-meta">
          <div className="service-price">{formatPrice(service.price)}</div>
          <div className="service-duration">
            <span>⏱</span> {service.duration}
          </div>
        </div>

        <Link to={`/services/${service.id}`} className="btn btn-primary btn-full">
          Order Now
        </Link>
      </div>
    </div>
  );
}