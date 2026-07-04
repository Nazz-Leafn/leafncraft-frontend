import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import ServiceCard from '../components/ServiceCard';
import './Services.css';

const CATEGORIES = ['All', 'Custom Clothing', 'Alterations', 'Embroidery'];

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    document.title = 'Services – LeafnCraft';
    api.get('/services').then(res => {
      setServices(res.data.services);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  const filtered = services.filter(s => {
    const matchCat = activeCategory === 'All' || s.category === activeCategory;
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="page-wrapper">
      <div className="services-page">
        {/* Header */}
        <div className="services-hero">
          <div className="container">
            <div className="subtitle">Our Services</div>
            <h1>Find Your Perfect Service</h1>
            <p>From custom creations to alterations and embroidery — we craft it all.</p>

            {/* Search */}
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="Search services..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                id="service-search"
              />
              {search && (
                <button className="search-clear" onClick={() => setSearch('')}>✕</button>
              )}
            </div>
          </div>
        </div>

        <div className="container services-content">
          {/* Category Filters */}
          <div className="category-tabs">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`category-tab ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
                id={`tab-${cat.replace(/\s+/g, '-').toLowerCase()}`}
              >
                {cat === 'All' && '🌿 '}{cat === 'Custom Clothing' && '👗 '}{cat === 'Alterations' && '✂️ '}{cat === 'Embroidery' && '🧵 '}
                {cat}
              </button>
            ))}
            <span className="result-count">{filtered.length} service{filtered.length !== 1 ? 's' : ''}</span>
          </div>

          {/* Services Grid */}
          {loading ? (
            <div className="loading-screen"><div className="spinner spinner-lg" /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🔍</div>
              <h3>No services found</h3>
              <p>Try adjusting your search or category filter.</p>
            </div>
          ) : (
            <div className="grid-3 stagger-children">
              {filtered.map(s => <ServiceCard key={s.id} service={s} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
