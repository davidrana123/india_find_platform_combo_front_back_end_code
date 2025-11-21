import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getMyBusinessAPI } from '../services/api';
import { showToast } from '../store/uiSlice';
import BusinessDetailModal from '../components/BusinessDetailModal';
import './MyList.css';

const MyList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  
  const [businesses, setBusinesses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBusinessId, setSelectedBusinessId] = useState(null);
  const [viewMode, setViewMode] = useState('card');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchMyBusinesses();
  }, [isAuthenticated]);

  const fetchMyBusinesses = async () => {
    try {
      setIsLoading(true);
      const response = await getMyBusinessAPI();
      
      // getMyBusinessAPI returns single business, but we'll wrap it in array for consistency
      // Later backend should return all businesses for the user
      const businessData = response.data;
      setBusinesses(businessData ? [businessData] : []);
    } catch (error) {
      console.error('Error fetching businesses:', error);
      dispatch(showToast({
        message: 'Failed to load your businesses',
        type: 'error',
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditBusiness = (businessId) => {
    navigate('/dashboard');
  };

  const handleAddBusiness = () => {
    navigate('/dashboard');
  };

  if (isLoading) {
    return (
      <div className="my-list-page">
        <div className="container">
          <div className="loading">Loading your businesses...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-list-page">
      {/* Business Detail Modal */}
      {selectedBusinessId && (
        <BusinessDetailModal
          businessId={selectedBusinessId}
          onClose={() => setSelectedBusinessId(null)}
        />
      )}

      {/* Header */}
      <section className="page-header">
        <div className="container">
          <div className="header-content">
            <div>
              <h1>My Business Listings</h1>
              <p>Manage all your business listings in one place</p>
            </div>
            <button 
              onClick={handleAddBusiness} 
              className="btn btn-primary"
            >
              + Add New Business
            </button>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="content-section">
        <div className="container">
          {businesses.length === 0 ? (
            // No Businesses
            <div className="no-businesses">
              <div className="empty-state">
                <div className="icon">🏢</div>
                <h2>No Businesses Listed Yet</h2>
                <p>Start by adding your first business to reach more customers</p>
                <button 
                  onClick={handleAddBusiness} 
                  className="btn btn-primary btn-large"
                >
                  Add Your First Business
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* View Controls */}
              <div className="controls-bar">
                <div className="business-count">
                  {businesses.length} {businesses.length === 1 ? 'Business' : 'Businesses'}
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

              {/* Business Listing */}
              <div className={`business-${viewMode}-view`}>
                {businesses.map((business) => (
                  <div
                    key={business._id}
                    className={`business-${viewMode}-item`}
                  >
                    {viewMode === 'card' ? (
                      // Card View
                      <>
                        <div className="business-image" onClick={() => setSelectedBusinessId(business._id)}>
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
                          <div className="stats">
                            <div className="stat">
                              <span className="stat-label">Views:</span>
                              <span className="stat-value">{business.views || 0}</span>
                            </div>
                            <div className="stat">
                              <span className="stat-label">Leads:</span>
                              <span className="stat-value">{business.leadsCount || 0}</span>
                            </div>
                          </div>
                          
                          <div className="card-actions">
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleEditBusiness(business._id)}
                            >
                              Edit Details
                            </button>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => setSelectedBusinessId(business._id)}
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      // List View
                      <>
                        <div className="list-image" onClick={() => setSelectedBusinessId(business._id)}>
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
                          </div>
                          <div className="stats-row">
                            <div className="stat">
                              <span className="stat-label">Views:</span>
                              <span className="stat-value">{business.views || 0}</span>
                            </div>
                            <div className="stat">
                              <span className="stat-label">Leads:</span>
                              <span className="stat-value">{business.leadsCount || 0}</span>
                            </div>
                            <div className="stat">
                              <span className="stat-label">Price:</span>
                              <span className="stat-value">{business.priceRange}</span>
                            </div>
                          </div>
                        </div>
                        <div className="list-actions">
                          <button
                            className="btn btn-primary"
                            onClick={() => handleEditBusiness(business._id)}
                          >
                            Edit Details
                          </button>
                          <button
                            className="btn btn-outline"
                            onClick={() => setSelectedBusinessId(business._id)}
                          >
                            View Details
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default MyList;
