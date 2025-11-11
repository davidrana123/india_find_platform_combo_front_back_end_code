import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setQuery, setLocation, setCategory } from '../store/searchSlice';
import { selectFeaturedBusinesses, selectCategories } from '../store/selectors';
import BusinessDetailModal from '../components/BusinessDetailModal';
import './HomePage.css';

const HomePage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const featuredBusinesses = useSelector(selectFeaturedBusinesses);
  const categories = useSelector(selectCategories);
  
  const [searchText, setSearchText] = useState('');
  const [locationText, setLocationText] = useState('');
  const [selectedBusinessId, setSelectedBusinessId] = useState(null);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setQuery(searchText));
    dispatch(setLocation(locationText));
    navigate('/search');
  };

  const handleCategoryClick = (category) => {
    dispatch(setCategory(category));
    navigate('/search');
  };

  return (
    <div className="home-page">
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
          
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="Search for businesses, services..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="search-input"
            />
            <input
              type="text"
              placeholder="Enter your city or location"
              value={locationText}
              onChange={(e) => setLocationText(e.target.value)}
              className="location-input"
            />
            <button type="submit" className="btn btn-primary search-btn">
              🔍 Search
            </button>
          </form>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2 className="section-title">Browse by Category</h2>
          <div className="categories-grid">
            {categories.map((category) => (
              <div
                key={category}
                className="category-card"
                onClick={() => handleCategoryClick(category)}
              >
                <div className="category-icon">
                  {category.charAt(0)}
                </div>
                <h3>{category}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Businesses */}
      <section className="featured-section">
        <div className="container">
          <h2 className="section-title">Featured Businesses</h2>
          <div className="business-grid">
            {featuredBusinesses.slice(0, 6).map((business) => (
              <div
                key={business.id}
                className="business-card"
                onClick={() => setSelectedBusinessId(business.id)}
              >
                <div className="business-image">
                  <img src={business.images[0] || '/placeholder.jpg'} alt={business.name} />
                  {business.verified && <span className="verified-badge">✓ Verified</span>}
                </div>
                <div className="business-info">
                  <h3>{business.name}</h3>
                  <p className="category">{business.category}</p>
                  <div className="rating">
                    <span className="stars">⭐ {business.rating}</span>
                    <span className="reviews">({business.reviewsCount} reviews)</span>
                  </div>
                  <p className="location">📍 {business.address}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2>List Your Business Today</h2>
          <p>Reach thousands of customers looking for your services</p>
          <button
            className="btn btn-primary btn-large"
            onClick={() => navigate('/register-business')}
          >
            Get Started
          </button>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
