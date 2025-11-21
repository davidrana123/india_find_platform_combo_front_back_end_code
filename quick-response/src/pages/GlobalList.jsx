import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getBusinessesAPI } from '../services/api';
import BusinessDetailModal from '../components/BusinessDetailModal';
import './GlobalList.css';

const GlobalList = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  
  const [businesses, setBusinesses] = useState([]);
  const [filteredBusinesses, setFilteredBusinesses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBusinessId, setSelectedBusinessId] = useState(null);
  const [viewMode, setViewMode] = useState('card'); // 'card' or 'list'
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedRating, setSelectedRating] = useState('all');

  const categories = [
    'all',
    'tent-house',
    'caterers',
    'photographers',
    'decorators',
    'venues',
    'mehendi-artists',
    'makeup-artists',
    'dj-sound',
    'other'
  ];

  useEffect(() => {
    fetchBusinesses();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, selectedCategory, selectedRating, businesses]);

  const fetchBusinesses = async () => {
    try {
      setIsLoading(true);
      const response = await getBusinessesAPI({ status: 'approved' });
      setBusinesses(response.data.businesses || []);
      setFilteredBusinesses(response.data.businesses || []);
    } catch (error) {
      console.error('Error fetching businesses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...businesses];

    // Wide search - search in name, category, description, services, address
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(business => {
        const searchableText = `
          ${business.name}
          ${business.category}
          ${business.description}
          ${business.services?.join(' ')}
          ${business.address?.city}
          ${business.address?.area}
          ${business.address?.state}
        `.toLowerCase();
        
        return searchableText.includes(query);
      });
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(business => business.category === selectedCategory);
    }

    // Filter by rating
    if (selectedRating !== 'all') {
      const minRating = parseInt(selectedRating);
      filtered = filtered.filter(business => business.rating >= minRating);
    }

    setFilteredBusinesses(filtered);
  };

  const handleEditBusiness = (businessId, ownerId) => {
    // Check if current user is the owner
    if (user && user._id === ownerId) {
      navigate('/dashboard');
    }
  };

  if (isLoading) {
    return (
      <div className="global-list-page">
        <div className="container">
          <div className="loading">Loading businesses...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="global-list-page">
      {/* Business Detail Modal */}
      {selectedBusinessId && (
        <BusinessDetailModal
          businessId={selectedBusinessId}
          onClose={() => setSelectedBusinessId(null)}
        />
      )}

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Discover Local Businesses Across India</h1>
          <p className="hero-subtitle">
            Find the best service providers for weddings, events, and celebrations
          </p>
          
          {/* Wide Search */}
          <div className="search-form">
            <input
              type="text"
              placeholder="Search businesses by name, category, services, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <button className="btn btn-primary search-btn">
              🔍 Search
            </button>
          </div>
        </div>
      </section>

      {/* Filters and View Toggle */}
      <section className="filters-section">
        <div className="container">
          <div className="filters-bar">
            <div className="filters-left">
              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Categories</option>
                {categories.slice(1).map(cat => (
                  <option key={cat} value={cat}>
                    {cat.split('-').map(word => 
                      word.charAt(0).toUpperCase() + word.slice(1)
                    ).join(' ')}
                  </option>
                ))}
              </select>

              {/* Rating Filter */}
              <select
                value={selectedRating}
                onChange={(e) => setSelectedRating(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Ratings</option>
                <option value="4">4+ Stars</option>
                <option value="3">3+ Stars</option>
                <option value="2">2+ Stars</option>
                <option value="1">1+ Stars</option>
              </select>

              <div className="results-count">
                {filteredBusinesses.length} businesses found
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="view-toggle">
              <button
                className={`view-btn ${viewMode === 'card' ? 'active' : ''}`}
                onClick={() => setViewMode('card')}
                title="Card View"
              >
                ⊞
              </button>
              <button
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List View"
              >
                ☰
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Business Listing */}
      <section className="business-listing">
        <div className="container">
          {filteredBusinesses.length === 0 ? (
            <div className="no-results">
              <p>No businesses found matching your criteria.</p>
            </div>
          ) : (
            <div className={`business-${viewMode}-view`}>
              {filteredBusinesses.map((business) => (
                <div
                  key={business._id}
                  className={`business-${viewMode}-item`}
                  onClick={() => setSelectedBusinessId(business._id)}
                >
                  {viewMode === 'card' ? (
                    // Card View
                    <>
                      <div className="business-image">
                        {business.images && business.images.length > 0 ? (
                          <img 
                            src={business.images[0]} 
                            alt={business.name} 
                          />
                        ) : (
                          <div className="business-avatar-placeholder">
                            {business.name?.charAt(0).toUpperCase()}
                          </div>
                        )}
                        {business.verified && (
                          <span className="verified-badge">✓ Verified</span>
                        )}
                        {business.featured && (
                          <span className="featured-badge">⭐ Featured</span>
                        )}
                      </div>
                      <div className="business-info">
                        <h3>{business.name}</h3>
                        <p className="category">{business.category}</p>
                        <div className="rating">
                          <span className="stars">⭐ {business.rating || 0}</span>
                          <span className="reviews">({business.reviewsCount || 0} reviews)</span>
                        </div>
                        <p className="location">
                          📍 {business.address?.city}, {business.address?.state}
                        </p>
                        <p className="price-range">{business.priceRange}</p>
                        
                        {user && user._id === business.ownerId && (
                          <button
                            className="btn btn-sm btn-primary edit-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditBusiness(business._id, business.ownerId);
                            }}
                          >
                            Edit Details
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    // List View
                    <>
                      <div className="list-image">
                        {business.images && business.images.length > 0 ? (
                          <img 
                            src={business.images[0]} 
                            alt={business.name} 
                          />
                        ) : (
                          <div className="business-avatar-placeholder">
                            {business.name?.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="list-info">
                        <div className="list-header">
                          <h3>{business.name}</h3>
                          <div className="badges">
                            {business.verified && (
                              <span className="verified-badge">✓ Verified</span>
                            )}
                            {business.featured && (
                              <span className="featured-badge">⭐ Featured</span>
                            )}
                          </div>
                        </div>
                        <p className="category">{business.category}</p>
                        <p className="description">{business.description}</p>
                        <div className="list-meta">
                          <div className="rating">
                            <span className="stars">⭐ {business.rating || 0}</span>
                            <span className="reviews">({business.reviewsCount || 0})</span>
                          </div>
                          <p className="location">
                            📍 {business.address?.city}, {business.address?.state}
                          </p>
                          <p className="price-range">{business.priceRange}</p>
                        </div>
                        <div className="services-tags">
                          {business.services?.slice(0, 3).map((service, idx) => (
                            <span key={idx} className="service-tag">{service}</span>
                          ))}
                          {business.services?.length > 3 && (
                            <span className="service-tag">+{business.services.length - 3} more</span>
                          )}
                        </div>
                      </div>
                      <div className="list-actions">
                        {user && user._id === business.ownerId && (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditBusiness(business._id, business.ownerId);
                            }}
                          >
                            Edit Details
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default GlobalList;
