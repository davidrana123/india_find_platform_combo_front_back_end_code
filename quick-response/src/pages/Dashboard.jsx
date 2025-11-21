import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  getMyBusinessAPI, 
  createBusinessAPI, 
  updateBusinessAPI 
} from '../services/api';
import { showToast } from '../store/uiSlice';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  
  const [business, setBusiness] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    category: 'tent-house',
    description: '',
    services: '',
    address: {
      street: '',
      area: '',
      city: '',
      state: '',
      pincode: '',
    },
    priceRange: '₹₹',
    contactInfo: {
      phone: '',
      email: '',
      whatsapp: '',
      website: '',
    },
  });

  // Fetch business data on component mount
  useEffect(() => {
    fetchBusiness();
  }, []);

  const fetchBusiness = async () => {
    try {
      setIsLoading(true);
      const response = await getMyBusinessAPI();
      
      if (response.data) {
        setBusiness(response.data);
        // Populate form with existing business data
        setFormData({
          name: response.data.name || '',
          category: response.data.category || 'tent-house',
          description: response.data.description || '',
          services: response.data.services?.join(', ') || '',
          address: response.data.address || {
            street: '',
            area: '',
            city: '',
            state: '',
            pincode: '',
          },
          priceRange: response.data.priceRange || '₹₹',
          contactInfo: response.data.contactInfo || {
            phone: '',
            email: '',
            whatsapp: '',
            website: '',
          },
        });
      }
    } catch (error) {
      console.error('Error fetching business:', error);
      // If no business found, that's okay - user can create one
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      // Handle nested fields (address.*, contactInfo.*)
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Convert services string to array
      const servicesArray = formData.services
        .split(',')
        .map(s => s.trim())
        .filter(s => s);

      const businessData = {
        ...formData,
        services: servicesArray,
      };

      let response;
      if (business) {
        // Update existing business
        response = await updateBusinessAPI(business._id, businessData);
        dispatch(showToast({
          message: 'Business updated successfully!',
          type: 'success',
        }));
      } else {
        // Create new business
        response = await createBusinessAPI(businessData);
        dispatch(showToast({
          message: 'Business created successfully!',
          type: 'success',
        }));
      }

      setBusiness(response.data);
      setIsEditing(false);
      setShowAddForm(false);
      fetchBusiness(); // Refresh data
    } catch (error) {
      console.error('Error saving business:', error);
      dispatch(showToast({
        message: error.message || 'Failed to save business',
        type: 'error',
      }));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (isLoading) {
    return (
      <div className="dashboard-page">
        <div className="container">
          <div className="loading">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Header */}
      <div className="dashboard-header">
        <div className="container">
          <div className="header-content">
            <div>
              <h1>Business Dashboard</h1>
              <p>Welcome, {user?.name || 'Business Owner'}!</p>
            </div>
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container">
        {!business && !showAddForm ? (
          // No Business - Show Add Button
          <div className="no-business-card">
            <div className="icon">🏢</div>
            <h2>No Business Listed Yet</h2>
            <p>Add your business to get started and reach more customers</p>
            <button 
              onClick={() => setShowAddForm(true)} 
              className="btn btn-primary btn-large"
            >
              Add Your Business
            </button>
          </div>
        ) : (
          // Has Business or Adding New
          <>
            {(showAddForm || isEditing) ? (
              // Business Form
              <div className="business-form-card">
                <h2>{business ? 'Edit Business Details' : 'Add Your Business'}</h2>
                <form onSubmit={handleSubmit} className="business-form">
                  {/* Basic Information */}
                  <div className="form-section">
                    <h3>Basic Information</h3>
                    
                    <div className="form-group">
                      <label>Business Name *</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="input-field"
                        placeholder="e.g., Royal Tent House"
                      />
                    </div>

                    <div className="form-group">
                      <label>Category *</label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        required
                        className="input-field"
                      >
                        <option value="tent-house">Tent House</option>
                        <option value="caterers">Caterers</option>
                        <option value="photographers">Photographers</option>
                        <option value="decorators">Decorators</option>
                        <option value="venues">Venues</option>
                        <option value="mehendi-artists">Mehendi Artists</option>
                        <option value="makeup-artists">Makeup Artists</option>
                        <option value="dj-sound">DJ & Sound</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Description *</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        required
                        className="input-field"
                        rows="4"
                        placeholder="Describe your business and services..."
                      />
                    </div>

                    <div className="form-group">
                      <label>Services (comma separated) *</label>
                      <input
                        type="text"
                        name="services"
                        value={formData.services}
                        onChange={handleInputChange}
                        required
                        className="input-field"
                        placeholder="e.g., Tent Setup, Stage Decoration, Lighting"
                      />
                    </div>

                    <div className="form-group">
                      <label>Price Range *</label>
                      <select
                        name="priceRange"
                        value={formData.priceRange}
                        onChange={handleInputChange}
                        required
                        className="input-field"
                      >
                        <option value="₹">₹ - Budget Friendly</option>
                        <option value="₹₹">₹₹ - Moderate</option>
                        <option value="₹₹₹">₹₹₹ - Premium</option>
                        <option value="₹₹₹₹">₹₹₹₹ - Luxury</option>
                      </select>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="form-section">
                    <h3>Address</h3>
                    
                    <div className="form-group">
                      <label>Street *</label>
                      <input
                        type="text"
                        name="address.street"
                        value={formData.address.street}
                        onChange={handleInputChange}
                        required
                        className="input-field"
                        placeholder="Street address"
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Area *</label>
                        <input
                          type="text"
                          name="address.area"
                          value={formData.address.area}
                          onChange={handleInputChange}
                          required
                          className="input-field"
                          placeholder="Area/Locality"
                        />
                      </div>

                      <div className="form-group">
                        <label>City *</label>
                        <input
                          type="text"
                          name="address.city"
                          value={formData.address.city}
                          onChange={handleInputChange}
                          required
                          className="input-field"
                          placeholder="City"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>State *</label>
                        <input
                          type="text"
                          name="address.state"
                          value={formData.address.state}
                          onChange={handleInputChange}
                          required
                          className="input-field"
                          placeholder="State"
                        />
                      </div>

                      <div className="form-group">
                        <label>Pincode *</label>
                        <input
                          type="text"
                          name="address.pincode"
                          value={formData.address.pincode}
                          onChange={handleInputChange}
                          required
                          className="input-field"
                          placeholder="Pincode"
                          pattern="[0-9]{6}"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="form-section">
                    <h3>Contact Information</h3>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Phone *</label>
                        <input
                          type="tel"
                          name="contactInfo.phone"
                          value={formData.contactInfo.phone}
                          onChange={handleInputChange}
                          required
                          className="input-field"
                          placeholder="10-digit mobile number"
                          pattern="[0-9]{10}"
                        />
                      </div>

                      <div className="form-group">
                        <label>Email *</label>
                        <input
                          type="email"
                          name="contactInfo.email"
                          value={formData.contactInfo.email}
                          onChange={handleInputChange}
                          required
                          className="input-field"
                          placeholder="your@email.com"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>WhatsApp</label>
                        <input
                          type="tel"
                          name="contactInfo.whatsapp"
                          value={formData.contactInfo.whatsapp}
                          onChange={handleInputChange}
                          className="input-field"
                          placeholder="WhatsApp number"
                        />
                      </div>

                      <div className="form-group">
                        <label>Website</label>
                        <input
                          type="url"
                          name="contactInfo.website"
                          value={formData.contactInfo.website}
                          onChange={handleInputChange}
                          className="input-field"
                          placeholder="https://yourwebsite.com"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary btn-large">
                      {business ? 'Update Business' : 'Create Business'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setShowAddForm(false);
                      }}
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              // Business Details Display
              <div className="business-details-card">
                <div className="card-header">
                  <h2>{business.name}</h2>
                  <button 
                    onClick={() => setIsEditing(true)} 
                    className="btn btn-primary"
                  >
                    Edit Details
                  </button>
                </div>

                <div className="details-grid">
                  {/* Basic Info */}
                  <div className="detail-section">
                    <h3>Basic Information</h3>
                    <div className="detail-item">
                      <span className="label">Category:</span>
                      <span className="value">{business.category}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Description:</span>
                      <span className="value">{business.description}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Services:</span>
                      <div className="services-list">
                        {business.services?.map((service, index) => (
                          <span key={index} className="service-tag">{service}</span>
                        ))}
                      </div>
                    </div>
                    <div className="detail-item">
                      <span className="label">Price Range:</span>
                      <span className="value">{business.priceRange}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Status:</span>
                      <span className={`status-badge ${business.status}`}>
                        {business.status}
                      </span>
                    </div>
                    {business.verified && (
                      <div className="detail-item">
                        <span className="verified-badge">✓ Verified Business</span>
                      </div>
                    )}
                  </div>

                  {/* Address */}
                  <div className="detail-section">
                    <h3>Address</h3>
                    <div className="detail-item">
                      <span className="value">
                        {business.address?.street}<br />
                        {business.address?.area}<br />
                        {business.address?.city}, {business.address?.state}<br />
                        {business.address?.pincode}
                      </span>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="detail-section">
                    <h3>Contact Information</h3>
                    <div className="detail-item">
                      <span className="label">Phone:</span>
                      <span className="value">{business.contactInfo?.phone}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Email:</span>
                      <span className="value">{business.contactInfo?.email}</span>
                    </div>
                    {business.contactInfo?.whatsapp && (
                      <div className="detail-item">
                        <span className="label">WhatsApp:</span>
                        <span className="value">{business.contactInfo.whatsapp}</span>
                      </div>
                    )}
                    {business.contactInfo?.website && (
                      <div className="detail-item">
                        <span className="label">Website:</span>
                        <span className="value">
                          <a href={business.contactInfo.website} target="_blank" rel="noopener noreferrer">
                            {business.contactInfo.website}
                          </a>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="detail-section">
                    <h3>Statistics</h3>
                    <div className="detail-item">
                      <span className="label">Rating:</span>
                      <span className="value">⭐ {business.rating || 0} / 5</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Reviews:</span>
                      <span className="value">{business.reviewsCount || 0} reviews</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Views:</span>
                      <span className="value">{business.views || 0} views</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
