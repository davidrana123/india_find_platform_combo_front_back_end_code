import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setSelectedBusiness, incrementViews, incrementClicks } from '../store/businessesSlice';
import { addReview, deleteReview, updateReview } from '../store/reviewsSlice';
import { addLead } from '../store/dashboardSlice';
import { showToast } from '../store/uiSlice';
import './BusinessDetail.css';

const BusinessDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const business = useSelector((state) => 
    state.businesses.list.find(b => b.id === id)
  );
  const reviews = useSelector((state) => state.reviews.byBusinessId[id] || []);
  const currentUser = useSelector((state) => state.auth.user);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  
  const [selectedImage, setSelectedImage] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const [editingReview, setEditingReview] = useState(null);
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactData, setContactData] = useState({ name: '', phone: '', message: '' });

  useEffect(() => {
    if (business) {
      dispatch(incrementViews(id));
    }
  }, [business, id, dispatch]);

  if (!business) {
    return (
      <div className="container">
        <h2>Business not found</h2>
        <button onClick={() => navigate('/search')} className="btn btn-primary">
          Back to Search
        </button>
      </div>
    );
  }

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : business.rating;

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      dispatch(showToast({ message: 'Please login to add a review', type: 'warning' }));
      return;
    }
    
    if (editingReview) {
      dispatch(updateReview({ id: editingReview.id, updatedData: reviewData }));
      dispatch(showToast({ message: 'Review updated successfully', type: 'success' }));
      setEditingReview(null);
    } else {
      dispatch(addReview({
        businessId: id,
        userId: currentUser?.id || 'guest',
        userName: currentUser?.name || currentUser?.phone || 'Guest User',
        rating: reviewData.rating,
        comment: reviewData.comment,
      }));
      dispatch(showToast({ message: 'Review added successfully', type: 'success' }));
    }
    
    setReviewData({ rating: 5, comment: '' });
    setShowReviewForm(false);
  };

  const handleDeleteReview = (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      dispatch(deleteReview(reviewId));
      dispatch(showToast({ message: 'Review deleted', type: 'info' }));
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setReviewData({ rating: review.rating, comment: review.comment });
    setShowReviewForm(true);
  };

  const handleContact = (type) => {
    dispatch(incrementClicks(id));
    if (type === 'call') {
      window.open(`tel:${business.phone}`);
    } else if (type === 'whatsapp') {
      window.open(`https://wa.me/${business.phone}`);
    }
  };

  const handleSendEnquiry = (e) => {
    e.preventDefault();
    dispatch(addLead({
      businessId: id,
      name: contactData.name,
      phone: contactData.phone,
      message: contactData.message,
    }));
    dispatch(showToast({ message: 'Enquiry sent successfully', type: 'success' }));
    setContactData({ name: '', phone: '', message: '' });
    setShowContactForm(false);
  };

  const relatedBusinesses = useSelector((state) =>
    state.businesses.list
      .filter(b => b.category === business.category && b.id !== id)
      .slice(0, 3)
  );

  return (
    <div className="business-detail-page">
      <div className="detail-container">
        {/* Back Button */}
        <button onClick={() => navigate(-1)} className="back-button">
          ← Back
        </button>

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

        {/* Business Info */}
        <div className="business-header">
          <div className="title-section">
            <h1>{business.name}</h1>
            {business.verified && <span className="verified-badge">✓ Verified</span>}
          </div>
          <div className="rating-section">
            <span className="rating-value">⭐ {averageRating}</span>
            <span className="review-count">({reviews.length} reviews)</span>
            <span className={`status ${business.openNow ? 'open' : 'closed'}`}>
              {business.openNow ? '● Open Now' : '● Closed'}
            </span>
          </div>
        </div>

        <div className="info-grid">
          {/* Left Column */}
          <div className="info-main">
            <section className="info-section">
              <h2>About</h2>
              <p>{business.description}</p>
            </section>

            <section className="info-section">
              <h2>Services Offered</h2>
              <ul className="services-list">
                {business.services.map((service, idx) => (
                  <li key={idx}>✓ {service}</li>
                ))}
              </ul>
            </section>

            <section className="info-section">
              <h2>Contact Information</h2>
              <div className="contact-info">
                <p><strong>Phone:</strong> {business.phone}</p>
                <p><strong>Address:</strong> {business.address}</p>
                <p><strong>Price Range:</strong> {business.priceRange}</p>
              </div>
              <div className="contact-buttons">
                <button onClick={() => handleContact('call')} className="btn btn-success">
                  📞 Call Now
                </button>
                <button onClick={() => handleContact('whatsapp')} className="btn btn-primary">
                  💬 WhatsApp
                </button>
                <button onClick={() => setShowContactForm(!showContactForm)} className="btn btn-warning">
                  ✉️ Send Enquiry
                </button>
              </div>

              {showContactForm && (
                <form onSubmit={handleSendEnquiry} className="contact-form">
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={contactData.name}
                    onChange={(e) => setContactData({ ...contactData, name: e.target.value })}
                    required
                    className="input-field"
                  />
                  <input
                    type="tel"
                    placeholder="Your Phone"
                    value={contactData.phone}
                    onChange={(e) => setContactData({ ...contactData, phone: e.target.value })}
                    required
                    className="input-field"
                  />
                  <textarea
                    placeholder="Your Message"
                    value={contactData.message}
                    onChange={(e) => setContactData({ ...contactData, message: e.target.value })}
                    required
                    className="input-field"
                    rows="4"
                  />
                  <button type="submit" className="btn btn-primary">Send Enquiry</button>
                </form>
              )}
            </section>

            {/* Reviews Section */}
            <section className="info-section">
              <div className="section-header">
                <h2>Reviews & Ratings</h2>
                <button onClick={() => setShowReviewForm(!showReviewForm)} className="btn btn-primary">
                  {showReviewForm ? 'Cancel' : '+ Add Review'}
                </button>
              </div>

              {showReviewForm && (
                <form onSubmit={handleAddReview} className="review-form">
                  <div className="rating-input">
                    <label>Rating:</label>
                    <select
                      value={reviewData.rating}
                      onChange={(e) => setReviewData({ ...reviewData, rating: Number(e.target.value) })}
                      className="input-field"
                    >
                      <option value={5}>5 - Excellent</option>
                      <option value={4}>4 - Very Good</option>
                      <option value={3}>3 - Good</option>
                      <option value={2}>2 - Fair</option>
                      <option value={1}>1 - Poor</option>
                    </select>
                  </div>
                  <textarea
                    placeholder="Write your review..."
                    value={reviewData.comment}
                    onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                    required
                    className="input-field"
                    rows="4"
                  />
                  <button type="submit" className="btn btn-primary">
                    {editingReview ? 'Update Review' : 'Submit Review'}
                  </button>
                </form>
              )}

              <div className="reviews-list">
                {reviews.length === 0 ? (
                  <p className="no-reviews">No reviews yet. Be the first to review!</p>
                ) : (
                  reviews.map((review) => (
                    <div key={review.id} className="review-card">
                      <div className="review-header">
                        <div>
                          <strong>{review.userName}</strong>
                          <span className="review-rating">⭐ {review.rating}</span>
                        </div>
                        <span className="review-date">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="review-comment">{review.comment}</p>
                      {currentUser && currentUser.id === review.userId && (
                        <div className="review-actions">
                          <button onClick={() => handleEditReview(review)} className="btn-link">
                            Edit
                          </button>
                          <button onClick={() => handleDeleteReview(review.id)} className="btn-link danger">
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Right Column - Stats */}
          <div className="info-sidebar">
            <div className="stats-card">
              <h3>Business Stats</h3>
              <div className="stat-item">
                <span className="stat-icon">👁️</span>
                <div>
                  <strong>{business.views}</strong>
                  <p>Profile Views</p>
                </div>
              </div>
              <div className="stat-item">
                <span className="stat-icon">👆</span>
                <div>
                  <strong>{business.clicks}</strong>
                  <p>Contact Clicks</p>
                </div>
              </div>
              <div className="stat-item">
                <span className="stat-icon">⭐</span>
                <div>
                  <strong>{averageRating}</strong>
                  <p>Average Rating</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Businesses */}
        {relatedBusinesses.length > 0 && (
          <section className="related-section">
            <h2>Similar Businesses</h2>
            <div className="related-grid">
              {relatedBusinesses.map((rb) => (
                <div
                  key={rb.id}
                  className="related-card"
                  onClick={() => navigate(`/business/${rb.id}`)}
                >
                  <img src={rb.images[0]} alt={rb.name} />
                  <h4>{rb.name}</h4>
                  <span className="rating">⭐ {rb.rating}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default BusinessDetail;
