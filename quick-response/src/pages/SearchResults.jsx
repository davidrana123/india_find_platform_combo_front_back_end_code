import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setFilter, setSort, setResults } from '../store/searchSlice';
import { setModal } from '../store/uiSlice';
import {
  selectAllBusinesses,
  selectSearchQuery,
  selectSearchCategory,
  selectSearchFilters,
  selectFilteredBusinesses,
} from '../store/selectors';
import BusinessDetailModal from '../components/BusinessDetailModal';
import './SearchResults.css';

const SearchResults = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const [selectedBusinessId, setSelectedBusinessId] = useState(null);
  
  const businesses = useSelector(selectAllBusinesses);
  const query = useSelector(selectSearchQuery);
  const category = useSelector(selectSearchCategory);
  const filters = useSelector(selectSearchFilters);
  const sortBy = useSelector((state) => state.search.sortBy);
  
  // Apply filters
  useEffect(() => {
    let filtered = [...businesses];

    // Filter by query
    if (query) {
      const lowerQuery = query.toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.name.toLowerCase().includes(lowerQuery) ||
          b.description.toLowerCase().includes(lowerQuery) ||
          b.category.toLowerCase().includes(lowerQuery)
      );
    }

    // Filter by category
    if (category && category !== 'all') {
      filtered = filtered.filter((b) => b.category === category);
    }

    // Filter by rating
    if (filters.rating > 0) {
      filtered = filtered.filter((b) => b.rating >= filters.rating);
    }

    // Filter by openNow
    if (filters.openNow) {
      filtered = filtered.filter((b) => b.openNow);
    }

    // Filter by price range
    if (filters.priceRange && filters.priceRange !== 'all') {
      filtered = filtered.filter((b) => b.priceRange === filters.priceRange);
    }

    // Sort results
    if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'popularity') {
      filtered.sort((a, b) => b.views - a.views);
    } else if (sortBy === 'reviews') {
      filtered.sort((a, b) => b.reviewsCount - a.reviewsCount);
    }

    dispatch(setResults(filtered));
  }, [businesses, query, category, filters, sortBy, dispatch]);

  const results = useSelector((state) => state.search.results);

  const handleFilterChange = (filterName, value) => {
    dispatch(setFilter({ filterName, value }));
  };

  const handleSortChange = (e) => {
    dispatch(setSort(e.target.value));
  };

  const handleBusinessClick = (businessId) => {
    setSelectedBusinessId(businessId);
  };

  return (
    <div className="search-results-page">
      {/* Business Detail Modal */}
      {selectedBusinessId && (
        <BusinessDetailModal
          businessId={selectedBusinessId}
          onClose={() => setSelectedBusinessId(null)}
        />
      )}

      <div className="search-container">
        {/* Sidebar Filters */}
        <aside className="filters-sidebar">
          <h3>Filters</h3>

          {/* Rating Filter */}
          <div className="filter-group">
            <label>Minimum Rating</label>
            <select
              value={filters.rating}
              onChange={(e) => handleFilterChange('rating', Number(e.target.value))}
              className="filter-select"
            >
              <option value={0}>All Ratings</option>
              <option value={3}>3+ Stars</option>
              <option value={4}>4+ Stars</option>
              <option value={4.5}>4.5+ Stars</option>
            </select>
          </div>

          {/* Open Now Filter */}
          <div className="filter-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={filters.openNow}
                onChange={(e) => handleFilterChange('openNow', e.target.checked)}
              />
              <span>Open Now</span>
            </label>
          </div>

          {/* Price Range Filter */}
          <div className="filter-group">
            <label>Price Range</label>
            <select
              value={filters.priceRange}
              onChange={(e) => handleFilterChange('priceRange', e.target.value)}
              className="filter-select"
            >
              <option value="all">All Prices</option>
              <option value="₹">₹ - Budget</option>
              <option value="₹₹">₹₹ - Moderate</option>
              <option value="₹₹₹">₹₹₹ - Premium</option>
            </select>
          </div>

          {/* Distance Filter */}
          <div className="filter-group">
            <label>Distance (km)</label>
            <select
              value={filters.distance}
              onChange={(e) => handleFilterChange('distance', Number(e.target.value))}
              className="filter-select"
            >
              <option value={5}>Within 5 km</option>
              <option value={10}>Within 10 km</option>
              <option value={20}>Within 20 km</option>
              <option value={50}>Within 50 km</option>
            </select>
          </div>
        </aside>

        {/* Main Content */}
        <main className="results-main">
          {/* Header with Sort */}
          <div className="results-header">
            <h2>
              {results.length} Business{results.length !== 1 ? 'es' : ''} Found
              {category !== 'all' && ` in ${category}`}
            </h2>
            
            <div className="sort-wrapper">
              <label>Sort by:</label>
              <select value={sortBy} onChange={handleSortChange} className="sort-select">
                <option value="rating">Highest Rated</option>
                <option value="popularity">Most Popular</option>
                <option value="reviews">Most Reviews</option>
              </select>
            </div>
          </div>

          {/* Business Grid */}
          {results.length === 0 ? (
            <div className="no-results">
              <h3>No businesses found</h3>
              <p>Try adjusting your filters or search criteria</p>
            </div>
          ) : (
            <div className="business-grid">
              {results.map((business) => (
                <div
                  key={business.id}
                  className="business-card"
                  onClick={() => handleBusinessClick(business.id)}
                >
                  <div className="business-image">
                    <img src={business.images[0] || '/placeholder.jpg'} alt={business.name} />
                    {business.verified && <span className="verified-badge">✓ Verified</span>}
                    {business.openNow ? (
                      <span className="status-badge open">Open Now</span>
                    ) : (
                      <span className="status-badge closed">Closed</span>
                    )}
                  </div>
                  <div className="business-info">
                    <h3>{business.name}</h3>
                    <p className="category">{business.category}</p>
                    <div className="rating">
                      <span className="stars">⭐ {business.rating}</span>
                      <span className="reviews">({business.reviewsCount} reviews)</span>
                      <span className="price-range">{business.priceRange}</span>
                    </div>
                    <p className="location">📍 {business.address}</p>
                    <div className="services">
                      {business.services.slice(0, 2).map((service, idx) => (
                        <span key={idx} className="service-tag">
                          {service}
                        </span>
                      ))}
                    </div>
                    <div className="stats">
                      <span>👁️ {business.views} views</span>
                      <span>👆 {business.clicks} clicks</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default SearchResults;
