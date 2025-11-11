import { createSelector } from '@reduxjs/toolkit';

// Business selectors
export const selectAllBusinesses = (state) => state.businesses.list;
export const selectSelectedBusiness = (state) => state.businesses.selectedBusiness;
export const selectCategories = (state) => state.businesses.categories;

// Select business by ID
export const selectBusinessById = (state, businessId) => 
  state.businesses.list.find(b => b.id === businessId);

// Featured businesses
export const selectFeaturedBusinesses = createSelector(
  [selectAllBusinesses],
  (businesses) => businesses.filter(b => b.featured && b.verified)
);

// Pending businesses for admin
export const selectPendingBusinesses = createSelector(
  [selectAllBusinesses],
  (businesses) => businesses.filter(b => !b.verified)
);

// Search selectors
export const selectSearchQuery = (state) => state.search.query;
export const selectSearchLocation = (state) => state.search.location;
export const selectSearchCategory = (state) => state.search.category;
export const selectSearchFilters = (state) => state.search.filters;
export const selectSearchResults = (state) => state.search.results;

// Filtered businesses based on search
export const selectFilteredBusinesses = createSelector(
  [
    selectAllBusinesses,
    selectSearchQuery,
    selectSearchCategory,
    selectSearchFilters,
    (state) => state.search.sortBy,
  ],
  (businesses, query, category, filters, sortBy) => {
    let filtered = [...businesses];

    // Filter by query (name or description)
    if (query) {
      const lowerQuery = query.toLowerCase();
      filtered = filtered.filter(
        b =>
          b.name.toLowerCase().includes(lowerQuery) ||
          b.description.toLowerCase().includes(lowerQuery) ||
          b.category.toLowerCase().includes(lowerQuery)
      );
    }

    // Filter by category
    if (category && category !== 'all') {
      filtered = filtered.filter(b => b.category === category);
    }

    // Filter by rating
    if (filters.rating > 0) {
      filtered = filtered.filter(b => b.rating >= filters.rating);
    }

    // Filter by openNow
    if (filters.openNow) {
      filtered = filtered.filter(b => b.openNow);
    }

    // Filter by price range
    if (filters.priceRange && filters.priceRange !== 'all') {
      filtered = filtered.filter(b => b.priceRange === filters.priceRange);
    }

    // Sort results
    if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'popularity') {
      filtered.sort((a, b) => b.views - a.views);
    }

    return filtered;
  }
);

// Reviews selectors
export const selectReviewsByBusinessId = (businessId) => (state) =>
  state.reviews.byBusinessId[businessId] || [];

export const selectAverageRating = (businessId) =>
  createSelector([selectReviewsByBusinessId(businessId)], (reviews) => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  });

// Auth selectors
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectCurrentUser = (state) => state.auth.user;
export const selectUserRole = (state) => state.auth.role;

// Dashboard selectors
export const selectDashboardAnalytics = (state) => state.dashboard.analytics;
export const selectDashboardLeads = (state) => state.dashboard.leads;

// Payment selectors
export const selectCurrentPlan = (state) => state.payments.plan;
export const selectPaymentStatus = (state) => state.payments.status;
export const selectPaymentHistory = (state) => state.payments.history;
export const selectAvailablePlans = (state) => state.payments.plans;

// UI selectors
export const selectLoading = (state) => state.ui.loading;
export const selectModal = (state) => state.ui.modal;
export const selectToast = (state) => state.ui.toast;
