import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectBusinessById, selectReviewsByBusinessId } from '../store/selectors';
import { addReview, updateReview, deleteReview } from '../store/reviewsSlice';
import { incrementViews, incrementClicks } from '../store/businessesSlice';
import { addLead } from '../store/dashboardSlice';
import { showToast } from '../store/uiSlice';
import socketService from '../services/socket';
import { getConversationMessagesAPI, sendMessageAPI, markMessagesAsReadAPI, getBusinessByIdAPI } from '../services/api';
import './BusinessDetailModal.css';

const BusinessDetailModal = ({ businessId, onClose }) => {
  const dispatch = useDispatch();
  const reduxBusiness = useSelector((state) => selectBusinessById(state, businessId));
  const reduxReviews = useSelector(selectReviewsByBusinessId(businessId));
  const currentUser = useSelector((state) => state.auth.user);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  
  const [business, setBusiness] = useState(reduxBusiness || null);
  const [reviews, setReviews] = useState(reduxReviews || []);
  const [isLoadingBusiness, setIsLoadingBusiness] = useState(!reduxBusiness);
  const [hasFetchedBusiness, setHasFetchedBusiness] = useState(false);
  const [activeTab, setActiveTab] = useState('details'); // 'details' or 'chat'
  const [selectedImage, setSelectedImage] = useState(0);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  
  // Chat states
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [hasFetchedMessages, setHasFetchedMessages] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const chatInputRef = useRef(null);
  
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
  });
  
  const [enquiryForm, setEnquiryForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    message: '',
  });

  // Fetch business data from API if not in Redux store (ONLY ONCE)
  useEffect(() => {
    const fetchBusinessData = async () => {
      // Skip if already fetched or if business exists
      if (hasFetchedBusiness || business) return;
      
      if (!reduxBusiness && businessId) {
        try {
          setIsLoadingBusiness(true);
          const response = await getBusinessByIdAPI(businessId);
          setBusiness(response.data.business);
          
          // Set reviews from API response
          if (response.data.business.reviews) {
            setReviews(response.data.business.reviews);
          }
          
          setHasFetchedBusiness(true);
          setIsLoadingBusiness(false);
        } catch (error) {
          console.error('Error fetching business:', error);
          dispatch(showToast({ message: 'Failed to load business details', type: 'error' }));
          setIsLoadingBusiness(false);
          onClose(); // Close modal if fetch fails
        }
      } else if (reduxBusiness) {
        // If business is in Redux, use it immediately
        setBusiness(reduxBusiness);
        
        // Use Redux reviews if available
        if (reduxReviews && reduxReviews.length > 0) {
          setReviews(reduxReviews);
        }
        
        setHasFetchedBusiness(true);
        setIsLoadingBusiness(false);
      }
    };

    fetchBusinessData();
  }, [businessId]); // Only depend on businessId

  // Increment views on load (ONLY ONCE)
  useEffect(() => {
    if (business) {
      dispatch(incrementViews(businessId));
    }
  }, []); // Empty dependency - run only once

  // Load chat messages and join room (ONLY ONCE per chat tab activation)
  useEffect(() => {
    if (activeTab === 'chat' && isAuthenticated && business?.ownerId && !hasFetchedMessages) {
      loadMessages();
      socketService.joinBusinessChat(businessId);

      // Listen for new messages
      const handleNewMessage = (message) => {
        if (message.businessId === businessId) {
          setMessages((prev) => [...prev, message]);
          scrollToBottom();
          
          // Mark as read if I'm the receiver
          if (message.receiverId === currentUser?.id) {
            markMessagesAsReadAPI([message._id]);
          }
        }
      };

      // Listen for typing indicators
      const handleUserTyping = ({ userId, businessId: typingBusinessId }) => {
        if (typingBusinessId === businessId && userId !== currentUser?.id) {
          setIsTyping(true);
        }
      };

      const handleUserStoppedTyping = ({ businessId: typingBusinessId }) => {
        if (typingBusinessId === businessId) {
          setIsTyping(false);
        }
      };

      socketService.onNewMessage(handleNewMessage);
      socketService.onUserTyping(handleUserTyping);
      socketService.onUserStoppedTyping(handleUserStoppedTyping);

      // Cleanup
      return () => {
        socketService.offNewMessage(handleNewMessage);
        socketService.leaveBusinessChat(businessId);
      };
    }
  }, [activeTab]); // Only depend on activeTab change

  // Load messages from API (ONLY ONCE)
  const loadMessages = async () => {
    if (!business?.ownerId || !currentUser || hasFetchedMessages) return;
    
    // Handle both populated (object) and non-populated (string) ownerId
    const ownerId = typeof business.ownerId === 'object' ? business.ownerId._id : business.ownerId;
    
    setIsLoadingMessages(true);
    try {
      const response = await getConversationMessagesAPI(businessId, ownerId);
      setMessages(response.data.messages || []);
      setHasFetchedMessages(true);
      scrollToBottom();
    } catch (error) {
      console.error('Error loading messages:', error);
      dispatch(showToast({ message: 'Failed to load messages', type: 'error' }));
    } finally {
      setIsLoadingMessages(false);
    }
  };

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !isAuthenticated) return;
    if (!business?.ownerId) {
      dispatch(showToast({ message: 'Business owner not found', type: 'error' }));
      return;
    }

    // Handle both populated (object) and non-populated (string) ownerId
    const ownerId = typeof business.ownerId === 'object' ? business.ownerId._id : business.ownerId;

    setIsSending(true);
    try {
      const messageData = {
        receiverId: ownerId,
        businessId,
        message: newMessage.trim(),
        messageType: 'text',
      };

      await sendMessageAPI(messageData);
      setNewMessage('');
      chatInputRef.current?.focus();
      socketService.stopTyping(businessId, ownerId);
    } catch (error) {
      console.error('Error sending message:', error);
      dispatch(showToast({ message: 'Failed to send message', type: 'error' }));
    } finally {
      setIsSending(false);
    }
  };

  // Handle typing indicator
  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    
    if (!business?.ownerId) return;

    // Handle both populated (object) and non-populated (string) ownerId
    const ownerId = typeof business.ownerId === 'object' ? business.ownerId._id : business.ownerId;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Emit typing start
    socketService.startTyping(businessId, ownerId);

    // Set timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      socketService.stopTyping(businessId, ownerId);
    }, 1000);
  };

  // Scroll to bottom of chat
  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Format message time
  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    
    return date.toLocaleDateString();
  };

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
      
      // Update local reviews state
      setReviews(reviews.map(r => 
        r.id === editingReview.id 
          ? { ...r, rating: reviewForm.rating, comment: reviewForm.comment }
          : r
      ));
      
      dispatch(showToast({ message: 'Review updated successfully!', type: 'success' }));
      setEditingReview(null);
    } else {
      const review = {
        id: `review_${Date.now()}`,
        businessId: business._id,
        userId: currentUser.id,
        userName: currentUser.name,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
        createdAt: new Date().toISOString(),
      };
      
      dispatch(addReview(review));
      
      // Add to local reviews state
      setReviews([review, ...reviews]);
      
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
      
      // Remove from local reviews state
      setReviews(reviews.filter(r => r.id !== reviewId));
      
      dispatch(showToast({ message: 'Review deleted', type: 'success' }));
    }
  };

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : business?.rating || 0;

  if (isLoadingBusiness) {
    return (
      <div className="business-modal-overlay" onClick={onClose}>
        <div className="modal-content business-detail-modal" onClick={(e) => e.stopPropagation()}>
          <button className="business-modal-close" onClick={onClose}>×</button>
          <div className="modal-scroll">
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading business details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="business-modal-overlay" onClick={onClose}>
        <div className="modal-content business-detail-modal" onClick={(e) => e.stopPropagation()}>
          <button className="business-modal-close" onClick={onClose}>×</button>
          <div className="modal-scroll">
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading business details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="business-modal-overlay" onClick={onClose}>
      <div className="modal-content business-detail-modal" onClick={(e) => e.stopPropagation()}>
        <button className="business-modal-close" onClick={onClose}>×</button>
        
        <div className="modal-scroll">
          {/* Image Gallery or Profile Avatar */}
          {business.images && business.images.length > 0 ? (
            <div className="image-gallery">
              <div className="main-image">
                <img src={business.images[selectedImage] || business.images[0]} alt={business.name} />
              </div>
              {business.images.length > 1 && (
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
              )}
            </div>
          ) : (
            <div className="business-avatar-fallback">
              <div className="avatar-circle">
                {business.name?.charAt(0).toUpperCase()}
              </div>
            </div>
          )}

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

          {/* Tab Navigation */}
          <div className="modal-tabs">
            <button
              className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
              onClick={() => setActiveTab('details')}
            >
              📋 Details
            </button>
            <button
              className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`}
              onClick={() => {
                if (!isAuthenticated) {
                  dispatch(showToast({ message: 'Please login to chat', type: 'error' }));
                  return;
                }
                setActiveTab('chat');
              }}
            >
              💬 Chat
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'details' ? (
            <>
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
                  <p><strong>Address:</strong> {business.address?.area}, {business.address?.city}, {business.address?.state} {business.address?.pincode}</p>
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
            </>
          ) : (
            /* Chat Tab Content */
            <div className="chat-container">
              {isLoadingMessages ? (
                <div className="chat-loading">Loading messages...</div>
              ) : (
                <>
                  {/* Messages List */}
                  <div className="chat-messages">
                    {messages.length === 0 ? (
                      <div className="chat-empty">
                        <p>👋 Start a conversation</p>
                        <small>Send a message to the business owner</small>
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isMyMessage = msg.senderId?._id === currentUser?.id || msg.senderId === currentUser?.id;
                        return (
                          <div
                            key={msg._id || msg.id}
                            className={`chat-message ${isMyMessage ? 'my-message' : 'their-message'}`}
                          >
                            <div className="message-bubble">
                              <p>{msg.message}</p>
                              <div className="message-meta">
                                <span className="message-time">
                                  {formatMessageTime(msg.createdAt || msg.timestamp)}
                                </span>
                                {isMyMessage && (
                                  <span className="message-status">
                                    {msg.isRead ? '✓✓' : '✓'}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                    {isTyping && (
                      <div className="chat-message their-message">
                        <div className="message-bubble typing-indicator">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Chat Input */}
                  <div className="chat-input-container">
                    <form onSubmit={handleSendMessage} className="chat-form">
                      <input
                        ref={chatInputRef}
                        type="text"
                        value={newMessage}
                        onChange={handleTyping}
                        placeholder="Type a message..."
                        className="chat-input"
                        disabled={isSending}
                      />
                      <button
                        type="submit"
                        className="chat-send-btn"
                        disabled={!newMessage.trim() || isSending}
                      >
                        {isSending ? '⏳' : '📤'}
                      </button>
                    </form>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BusinessDetailModal;
