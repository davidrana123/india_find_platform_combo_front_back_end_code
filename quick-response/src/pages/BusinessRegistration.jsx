import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addBusiness } from '../store/businessesSlice';
import { showToast } from '../store/uiSlice';
import './BusinessRegistration.css';

const BusinessRegistration = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [formData, setFormData] = useState({
    name: '',
    owner: '',
    phone: '',
    category: 'Tent House',
    address: '',
    description: '',
    services: '',
    priceRange: '₹₹',
    images: '',
  });

  const categories = [
    'Tent House',
    'Caterers',
    'Decorators',
    'Photographers',
    'DJ Services',
    'Makeup Artists',
    'Venues',
    'Transportation',
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Convert services string to array
    const servicesArray = formData.services
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    // Convert images string to array
    const imagesArray = formData.images
      .split(',')
      .map(img => img.trim())
      .filter(img => img.length > 0);

    if (imagesArray.length === 0) {
      imagesArray.push('/placeholder.jpg');
    }

    const businessData = {
      name: formData.name,
      owner: formData.owner,
      phone: formData.phone,
      category: formData.category,
      address: formData.address,
      description: formData.description,
      services: servicesArray,
      priceRange: formData.priceRange,
      images: imagesArray,
      location: { lat: 26.9124, lng: 75.7873 }, // Default location
      openNow: true,
      verified: false,
    };

    dispatch(addBusiness(businessData));
    dispatch(showToast({
      message: 'Business registered successfully! Pending verification.',
      type: 'success',
    }));
    
    navigate('/search');
  };

  return (
    <div className="registration-page">
      <div className="registration-container">
        <div className="registration-card">
          <h1>Register Your Business</h1>
          <p className="subtitle">Fill in the details to list your business</p>

          <form onSubmit={handleSubmit} className="registration-form">
            {/* Basic Information */}
            <div className="form-section">
              <h2>Basic Information</h2>
              
              <div className="form-group">
                <label>Business Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Sharma Tent House"
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Owner Name *</label>
                <input
                  type="text"
                  name="owner"
                  value={formData.owner}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Rakesh Sharma"
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="e.g., 9876543210"
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="input-field"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Location & Description */}
            <div className="form-section">
              <h2>Location & Description</h2>
              
              <div className="form-group">
                <label>Address *</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Main Market, Vaishali Nagar, Jaipur"
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Business Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  placeholder="Describe your business, experience, and what makes you unique..."
                  className="input-field"
                  rows="4"
                />
              </div>
            </div>

            {/* Services & Pricing */}
            <div className="form-section">
              <h2>Services & Pricing</h2>
              
              <div className="form-group">
                <label>Services Offered *</label>
                <input
                  type="text"
                  name="services"
                  value={formData.services}
                  onChange={handleChange}
                  required
                  placeholder="Separate services with commas: Wedding Tent, Stage Setup, Seating"
                  className="input-field"
                />
                <small className="hint">Enter services separated by commas</small>
              </div>

              <div className="form-group">
                <label>Price Range *</label>
                <select
                  name="priceRange"
                  value={formData.priceRange}
                  onChange={handleChange}
                  required
                  className="input-field"
                >
                  <option value="₹">₹ - Budget Friendly</option>
                  <option value="₹₹">₹₹ - Moderate</option>
                  <option value="₹₹₹">₹₹₹ - Premium</option>
                </select>
              </div>
            </div>

            {/* Images */}
            <div className="form-section">
              <h2>Images</h2>
              
              <div className="form-group">
                <label>Image URLs (Optional)</label>
                <input
                  type="text"
                  name="images"
                  value={formData.images}
                  onChange={handleChange}
                  placeholder="Enter image URLs separated by commas"
                  className="input-field"
                />
                <small className="hint">
                  Enter image URLs separated by commas or leave empty for placeholder
                </small>
              </div>
            </div>

            {/* Submit Button */}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary btn-large">
                Register Business
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn btn-secondary btn-large"
              >
                Cancel
              </button>
            </div>

            <p className="terms-text">
              By registering, you agree to our Terms of Service and Privacy Policy. 
              Your business will be reviewed before being published.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BusinessRegistration;
