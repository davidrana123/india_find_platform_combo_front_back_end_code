import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getBusinessesAPI, updateBusinessStatusAPI, deleteBusinessAPI } from '../services/api';
import { showToast } from '../store/uiSlice';
import BusinessDetailModal from '../components/BusinessDetailModal';
import './OwnerPanel.css';

const OwnerPanel = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  
  const [businesses, setBusinesses] = useState([]);
  const [filteredBusinesses, setFilteredBusinesses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBusinessId, setSelectedBusinessId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchAllBusinesses();
  }, [isAuthenticated, user]);

  useEffect(() => {
    applyFilters();
  }, [statusFilter, searchQuery, businesses]);

  const fetchAllBusinesses = async () => {
    try {
      setIsLoading(true);
      const response = await getBusinessesAPI({});
      setBusinesses(response.data.businesses || []);
      setFilteredBusinesses(response.data.businesses || []);
    } catch (error) {
      console.error('Error fetching businesses:', error);
      dispatch(showToast({
        message: 'Failed to load businesses',
        type: 'error',
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...businesses];

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(b => b.status === statusFilter);
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(business => {
        const searchableText = `
          ${business.name}
          ${business.category}
          ${business.address?.city}
        `.toLowerCase();
        return searchableText.includes(query);
      });
    }

    setFilteredBusinesses(filtered);
  };

  const handleApprove = async (businessId) => {
    try {
      await updateBusinessStatusAPI(businessId, 'approved');
      dispatch(showToast({
        message: 'Business approved successfully!',
        type: 'success',
      }));
      fetchAllBusinesses();
    } catch (error) {
      console.error('Error approving business:', error);
      dispatch(showToast({
        message: 'Failed to approve business',
        type: 'error',
      }));
    }
  };

  const handleReject = async (businessId) => {
    try {
      await updateBusinessStatusAPI(businessId, 'rejected');
      dispatch(showToast({
        message: 'Business rejected',
        type: 'success',
      }));
      fetchAllBusinesses();
    } catch (error) {
      console.error('Error rejecting business:', error);
      dispatch(showToast({
        message: 'Failed to reject business',
        type: 'error',
      }));
    }
  };

  const handleDelete = async (businessId) => {
    if (!window.confirm('Are you sure you want to delete this business? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteBusinessAPI(businessId);
      dispatch(showToast({
        message: 'Business deleted successfully',
        type: 'success',
      }));
      fetchAllBusinesses();
    } catch (error) {
      console.error('Error deleting business:', error);
      dispatch(showToast({
        message: 'Failed to delete business',
        type: 'error',
      }));
    }
  };

  const getStatusCounts = () => {
    return {
      all: businesses.length,
      pending: businesses.filter(b => b.status === 'pending').length,
      approved: businesses.filter(b => b.status === 'approved').length,
      rejected: businesses.filter(b => b.status === 'rejected').length,
    };
  };

  const statusCounts = getStatusCounts();

  if (isLoading) {
    return (
      <div className="owner-panel-page">
        <div className="container">
          <div className="loading">Loading businesses...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="owner-panel-page">
      {/* Business Detail Modal */}
      {selectedBusinessId && (
        <BusinessDetailModal
          businessId={selectedBusinessId}
          onClose={() => setSelectedBusinessId(null)}
        />
      )}

      {/* Header */}
      <section className="panel-header">
        <div className="container">
          <div className="header-content">
            <div>
              <h1>Owner Panel</h1>
              <p>Manage and approve business listings</p>
            </div>
            <button 
              onClick={fetchAllBusinesses} 
              className="btn btn-primary"
            >
              🔄 Refresh
            </button>
          </div>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div 
              className={`stat-card ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              <div className="stat-icon">📊</div>
              <div className="stat-info">
                <div className="stat-value">{statusCounts.all}</div>
                <div className="stat-label">Total Businesses</div>
              </div>
            </div>

            <div 
              className={`stat-card pending ${statusFilter === 'pending' ? 'active' : ''}`}
              onClick={() => setStatusFilter('pending')}
            >
              <div className="stat-icon">⏳</div>
              <div className="stat-info">
                <div className="stat-value">{statusCounts.pending}</div>
                <div className="stat-label">Pending Approval</div>
              </div>
            </div>

            <div 
              className={`stat-card approved ${statusFilter === 'approved' ? 'active' : ''}`}
              onClick={() => setStatusFilter('approved')}
            >
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <div className="stat-value">{statusCounts.approved}</div>
                <div className="stat-label">Approved</div>
              </div>
            </div>

            <div 
              className={`stat-card rejected ${statusFilter === 'rejected' ? 'active' : ''}`}
              onClick={() => setStatusFilter('rejected')}
            >
              <div className="stat-icon">❌</div>
              <div className="stat-info">
                <div className="stat-value">{statusCounts.rejected}</div>
                <div className="stat-label">Rejected</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters and Search */}
      <section className="filters-section">
        <div className="container">
          <div className="filters-bar">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search by name, category, city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-info">
              Showing {filteredBusinesses.length} of {businesses.length} businesses
            </div>
          </div>
        </div>
      </section>

      {/* Business List */}
      <section className="business-list-section">
        <div className="container">
          {filteredBusinesses.length === 0 ? (
            <div className="no-results">
              <p>No businesses found</p>
            </div>
          ) : (
            <div className="business-table">
              <table>
                <thead>
                  <tr>
                    <th>Business Name</th>
                    <th>Category</th>
                    <th>Owner</th>
                    <th>Location</th>
                    <th>Rating</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBusinesses.map((business) => (
                    <tr key={business._id}>
                      <td>
                        <div className="business-name-cell">
                          <strong>{business.name}</strong>
                          {business.verified && (
                            <span className="badge verified">Verified</span>
                          )}
                          {business.featured && (
                            <span className="badge featured">Featured</span>
                          )}
                        </div>
                      </td>
                      <td className="category-cell">{business.category}</td>
                      <td>{business.ownerId?.name || 'N/A'}</td>
                      <td>
                        {business.address?.city}, {business.address?.state}
                      </td>
                      <td>
                        <div className="rating-cell">
                          ⭐ {business.rating || 0}
                          <span className="reviews-count">
                            ({business.reviewsCount || 0})
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${business.status}`}>
                          {business.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            onClick={() => setSelectedBusinessId(business._id)}
                            className="btn btn-sm btn-outline"
                            title="View Details"
                          >
                            👁️
                          </button>
                          
                          {business.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApprove(business._id)}
                                className="btn btn-sm btn-success"
                                title="Approve"
                              >
                                ✓
                              </button>
                              <button
                                onClick={() => handleReject(business._id)}
                                className="btn btn-sm btn-warning"
                                title="Reject"
                              >
                                ✗
                              </button>
                            </>
                          )}

                          {business.status === 'rejected' && (
                            <button
                              onClick={() => handleApprove(business._id)}
                              className="btn btn-sm btn-success"
                              title="Approve"
                            >
                              ✓ Approve
                            </button>
                          )}

                          {business.status === 'approved' && (
                            <button
                              onClick={() => handleReject(business._id)}
                              className="btn btn-sm btn-warning"
                              title="Reject"
                            >
                              ✗ Reject
                            </button>
                          )}
                          
                          <button
                            onClick={() => handleDelete(business._id)}
                            className="btn btn-sm btn-danger"
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default OwnerPanel;
