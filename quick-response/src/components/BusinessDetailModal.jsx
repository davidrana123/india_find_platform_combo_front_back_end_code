import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectBusinessById, selectReviewsByBusinessId } from '../store/selectors';
import { addReview, updateReview, deleteReview } from '../store/reviewsSlice';
import { incrementViews, incrementClicks } from '../store/businessesSlice';
import { addLead } from '../store/dashboardSlice';
import { showToast } from '../store/uiSlice';
import './BusinessDetailModal.css';

const BusinessDetailModal = ({ businessId, onClose }) => {
  const dispatch = useDispatch();
  const business = useSelector((state) => selectBusinessById(state, businessId));
  const reviews = useSelector(selectReviewsByBusinessId(businessId));
  const currentUser = useSelector((state) => state.auth.user);
  
  const [selectedImage, setSelectedImage] = useState(0);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
  });
  
  const [enquiryForm, setEnquiryForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    message: '',
  });

  if (!business) {
    return null;
  }

  // Increment views on load
  useEffect(() => {
    dispatch(incrementViews(businessId));
  }, [dispatch, businessId]);

  const handleContactClick = (type) => {
    dispatch(incrementClicks(businessId));
    
    if (type === 'call') {
      window.location.href = `tel:${business.phone}`;
    } else if (type === 'whatsapp') {
      window.open(`https://wa.me/${business.phone}`, '_blank');
    }
  };

  const handleEnquirySubmit = (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      dispatch(showToast({ message: 'Please login to send enquiry', type: 'error' }));
      return;
    }

    const lead = {
      id: `lead_${Date.now()}`,
      businessId: business.id,
      customerName: enquiryForm.name,
      customerPhone: enquiryForm.phone,
      message: enquiryForm.message,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    dispatch(addLead(lead));
    dispatch(incrementClicks(businessId));
    dispatch(showToast({ message: 'Enquiry sent successfully!', type: 'success' }));
    
    setEnquiryForm({ name: currentUser?.name || '', phone: currentUser?.phone || '', message: '' });
    setShowEnquiryForm(false);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      dispatch(showToast({ message: 'Please login to add review', type: 'error' }));
      return;
    }

    if (editingReview) {
      dispatch(updateReview({
        id: editingReview.id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      }));
      dispatch(showToast({ message: 'Review updated successfully!', type: 'success' }));
      setEditingReview(null);
    } else {
      const review = {
        id: `review_${Date.now()}`,
        businessId: business.id,
        userId: currentUser.id,
        userName: currentUser.name,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
        createdAt: new Date().toISOString(),
      };
      
      dispatch(addReview(review));
      dispatch(showToast({ message: 'Review added successfully!', type: 'success' }));
    }
    
    setReviewForm({ rating: 5, comment: '' });
    setShowReviewForm(false);
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setReviewForm({ rating: review.rating, comment: review.comment });
    setShowReviewForm(true);
  };

  const handleDeleteReview = (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      dispatch(deleteReview(reviewId));
      dispatch(showToast({ message: 'Review deleted', type: 'success' }));
    }
  };

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : business.rating;

  return (
    <div className="business-modal-overlay" onClick={onClose}>
      <div className="modal-content business-detail-modal" onClick={(e) => e.stopPropagation()}>
        <button className="business-modal-close" onClick={onClose}>×</button>
        
        <div className="modal-scroll">
          {/* Image Gallery */}
          <div className="image-gallery">
            <div className="main-image">
              <img src={business.images[selectedImage] || '/placeholder.jpg'} alt={business.name} />
            </div>
            <div className="thumbnail-strip">
              {business.images.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`${business.name} ${idx + 1}`}
                  className={selectedImage === idx ? 'active' : ''}
                  onClick={() => setSelectedImage(idx)}
                />
              ))}
            </div>
          </div>

          {/* Business Header */}
          <div className="business-header">
            <div>
              <h1>{business.name}</h1>
              <div className="business-meta">
                <span className="category">{business.category}</span>
                {business.verified && <span className="verified-badge">✓ Verified</span>}
                {business.openNow ? (
                  <span className="status-badge open">Open Now</span>
                ) : (
                  <span className="status-badge closed">Closed</span>
                )}
              </div>
            </div>
            <div className="rating-box">
              <div className="rating-value">⭐ {avgRating}</div>
              <div className="rating-count">{reviews.length} reviews</div>
            </div>
          </div>

          {/* Contact Buttons */}
          <div className="contact-buttons">
            <button className="btn btn-primary" onClick={() => handleContactClick('call')}>
              📞 Call Now
            </button>
            <button className="btn btn-secondary" onClick={() => handleContactClick('whatsapp')}>
              💬 WhatsApp
            </button>
            <button className="btn btn-outline" onClick={() => setShowEnquiryForm(!showEnquiryForm)}>
              ✉️ Send Enquiry
            </button>
          </div>

          {/* Enquiry Form */}
          {showEnquiryForm && (
            <div className="enquiry-form-section">
              <h3>Send Enquiry</h3>
              <form onSubmit={handleEnquirySubmit}>
                <input
                  type="text"
                  placeholder="Your Name"
                  value={enquiryForm.name}
                  onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                  required
                  className="input-field"
                />
                <input
                  type="tel"
                  placeholder="Your Phone"
                  value={enquiryForm.phone}
                  onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                  required
                  className="input-field"
                />
                <textarea
                  placeholder="Your Message"
                  value={enquiryForm.message}
                  onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                  required
                  className="input-field"
                  rows="4"
                />
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">Send</button>
                  <button type="button" className="btn btn-outline" onClick={() => setShowEnquiryForm(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="detail-grid">
            {/* Main Content */}
            <div className="detail-main">
              {/* About Section */}
              <section className="detail-section">
                <h2>About</h2>
                <p>{business.description}</p>
              </section>

              {/* Services */}
              <section className="detail-section">
                <h2>Services</h2>
                <div className="services-list">
                  {business.services.map((service, idx) => (
                    <div key={idx} className="service-item">✓ {service}</div>
                  ))}
                </div>
              </section>

              {/* Contact Info */}
              <section className="detail-section">
                <h2>Contact Information</h2>
                <div className="contact-info">
                  <p><strong>Phone:</strong> {business.phone}</p>
                  <p><strong>Address:</strong> {business.address}</p>
                  <p><strong>Price Range:</strong> {business.priceRange}</p>
                </div>
              </section>

              {/* Reviews Section */}
              <section className="detail-section reviews-section">
                <div className="section-header">
                  <h2>Reviews ({reviews.length})</h2>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => setShowReviewForm(!showReviewForm)}
                  >
                    {showReviewForm ? 'Cancel' : '+ Add Review'}
                  </button>
                </div>

                {/* Review Form */}
                {showReviewForm && (
                  <form onSubmit={handleReviewSubmit} className="review-form">
                    <div className="form-group">
                      <label>Rating</label>
                      <select
                        value={reviewForm.rating}
                        onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                        className="input-field"
                      >
                        <option value={5}>5 - Excellent</option>
                        <option value={4}>4 - Good</option>
                        <option value={3}>3 - Average</option>
                        <option value={2}>2 - Poor</option>
                        <option value={1}>1 - Terrible</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Comment</label>
                      <textarea
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                        required
                        className="input-field"
                        rows="4"
                        placeholder="Share your experience..."
                      />
                    </div>
                    <div className="form-actions">
                      <button type="submit" className="btn btn-primary">
                        {editingReview ? 'Update Review' : 'Submit Review'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => {
                          setShowReviewForm(false);
                          setEditingReview(null);
                          setReviewForm({ rating: 5, comment: '' });
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Reviews List */}
                <div className="reviews-list">
                  {reviews.length === 0 ? (
                    <p className="no-reviews">No reviews yet. Be the first to review!</p>
                  ) : (
                    reviews.map((review) => (
                      <div key={review.id} className="review-card">
                        <div className="review-header">
                          <div>
                            <strong>{review.userName}</strong>
                            <div className="review-rating">⭐ {review.rating}</div>
                          </div>
                          {currentUser && currentUser.id === review.userId && (
                            <div className="review-actions">
                              <button
                                className="btn-icon"
                                onClick={() => handleEditReview(review)}
                              >
                                ✏️
                              </button>
                              <button
                                className="btn-icon"
                                onClick={() => handleDeleteReview(review.id)}
                              >
                                🗑️
                              </button>
                            </div>
                          )}
                        </div>
                        <p>{review.comment}</p>
                        <small>{new Date(review.createdAt).toLocaleDateString()}</small>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            {/* Sidebar */}
            <aside className="detail-sidebar">
              <div className="stats-card">
                <h3>Stats</h3>
                <div className="stat-item">
                  <span className="stat-label">Views</span>
                  <span className="stat-value">{business.views}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Clicks</span>
                  <span className="stat-value">{business.clicks}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Avg Rating</span>
                  <span className="stat-value">⭐ {avgRating}</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessDetailModal;
