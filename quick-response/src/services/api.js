// API Base URL
const API_BASE_URL = 'http://localhost:5000/api/v1';

// Helper function to get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Helper function to set auth token to localStorage
export const setAuthToken = (token) => {
  localStorage.setItem('authToken', token);
};

// Helper function to remove auth token from localStorage
export const removeAuthToken = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
};

// Helper function for API calls
const apiCall = async (endpoint, options = {}) => {
  const token = getAuthToken();
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// ===========================
// AUTH API CALLS
// ===========================

export const loginAPI = async (credentials) => {
  const response = await apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: credentials.username, // Backend expects 'email' field
      password: credentials.password,
    }),
  });
  
  // Save token and user data
  if (response.data && response.data.token) {
    setAuthToken(response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  
  return response;
};

export const registerAPI = async (userData) => {
  const response = await apiCall('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
  
  // Save token and user data
  if (response.data && response.data.token) {
    setAuthToken(response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  
  return response;
};

export const logoutAPI = async () => {
  const response = await apiCall('/auth/logout', {
    method: 'POST',
  });
  removeAuthToken();
  return response;
};

export const getCurrentUserAPI = async () => {
  return await apiCall('/auth/me');
};

export const updateProfileAPI = async (userData) => {
  return await apiCall('/auth/update-profile', {
    method: 'PUT',
    body: JSON.stringify(userData),
  });
};

export const changePasswordAPI = async (passwords) => {
  return await apiCall('/auth/change-password', {
    method: 'PUT',
    body: JSON.stringify(passwords),
  });
};

// ===========================
// BUSINESS API CALLS
// ===========================

export const getBusinessesAPI = async (filters = {}) => {
  const queryParams = new URLSearchParams(filters).toString();
  return await apiCall(`/businesses${queryParams ? `?${queryParams}` : ''}`);
};

export const getBusinessByIdAPI = async (businessId) => {
  return await apiCall(`/businesses/${businessId}`);
};

export const createBusinessAPI = async (businessData) => {
  return await apiCall('/businesses', {
    method: 'POST',
    body: JSON.stringify(businessData),
  });
};

export const updateBusinessAPI = async (businessId, businessData) => {
  return await apiCall(`/businesses/${businessId}`, {
    method: 'PUT',
    body: JSON.stringify(businessData),
  });
};

export const deleteBusinessAPI = async (businessId) => {
  return await apiCall(`/businesses/${businessId}`, {
    method: 'DELETE',
  });
};

export const getMyBusinessAPI = async () => {
  const response = await apiCall('/businesses/my/listings');
  // Return the first business if exists, otherwise null
  return {
    ...response,
    data: response.data?.businesses?.[0] || null
  };
};

export const updateBusinessStatusAPI = async (businessId, status) => {
  return await apiCall(`/businesses/${businessId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
};

// ===========================
// REVIEW API CALLS
// ===========================

export const getReviewsAPI = async (businessId) => {
  return await apiCall(`/reviews/business/${businessId}`);
};

export const createReviewAPI = async (reviewData) => {
  return await apiCall('/reviews', {
    method: 'POST',
    body: JSON.stringify(reviewData),
  });
};

export const updateReviewAPI = async (reviewId, reviewData) => {
  return await apiCall(`/reviews/${reviewId}`, {
    method: 'PUT',
    body: JSON.stringify(reviewData),
  });
};

export const deleteReviewAPI = async (reviewId) => {
  return await apiCall(`/reviews/${reviewId}`, {
    method: 'DELETE',
  });
};

export const getMyReviewsAPI = async () => {
  return await apiCall('/reviews/my/reviews');
};

// ===========================
// LEAD API CALLS
// ===========================

export const getLeadsAPI = async () => {
  return await apiCall('/leads');
};

export const createLeadAPI = async (leadData) => {
  return await apiCall('/leads', {
    method: 'POST',
    body: JSON.stringify(leadData),
  });
};

export const updateLeadStatusAPI = async (leadId, status) => {
  return await apiCall(`/leads/${leadId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
};

export const deleteLeadAPI = async (leadId) => {
  return await apiCall(`/leads/${leadId}`, {
    method: 'DELETE',
  });
};

// ===========================
// PAYMENT API CALLS (Mock for now)
// ===========================

export const createPaymentOrderAPI = async (paymentData) => {
  return await apiCall('/payments/create-order', {
    method: 'POST',
    body: JSON.stringify(paymentData),
  });
};

export const verifyPaymentAPI = async (paymentData) => {
  return await apiCall('/payments/verify', {
    method: 'POST',
    body: JSON.stringify(paymentData),
  });
};

export const getPaymentHistoryAPI = async () => {
  return await apiCall('/payments/my/history');
};

// ===========================
// MESSAGE/CHAT API CALLS
// ===========================

export const getConversationsAPI = async () => {
  return await apiCall('/messages/conversations');
};

export const getConversationMessagesAPI = async (businessId, receiverId, page = 1, limit = 50) => {
  return await apiCall(`/messages/conversation/${businessId}/${receiverId}?page=${page}&limit=${limit}`);
};

export const sendMessageAPI = async (messageData) => {
  return await apiCall('/messages', {
    method: 'POST',
    body: JSON.stringify(messageData),
  });
};

export const markMessagesAsReadAPI = async (messageIds) => {
  return await apiCall('/messages/mark-read', {
    method: 'PATCH',
    body: JSON.stringify({ messageIds }),
  });
};

export const getUnreadCountAPI = async () => {
  return await apiCall('/messages/unread-count');
};

export const deleteMessageAPI = async (messageId) => {
  return await apiCall(`/messages/${messageId}`, {
    method: 'DELETE',
  });
};
