import { createSlice } from '@reduxjs/toolkit';

const reviewsSlice = createSlice({
  name: 'reviews',
  initialState: {
    byBusinessId: {}, // { [businessId]: [reviews] }
  },
  reducers: {
    setReviews: (state, action) => {
      state.byBusinessId = action.payload;
    },
    addReview: (state, action) => {
      const { businessId, userId, userName, rating, comment } = action.payload;
      const newReview = {
        id: `r_${Date.now()}`,
        businessId,
        userId,
        userName,
        rating,
        comment,
        createdAt: new Date().toISOString(),
      };
      
      if (!state.byBusinessId[businessId]) {
        state.byBusinessId[businessId] = [];
      }
      state.byBusinessId[businessId].push(newReview);
    },
    updateReview: (state, action) => {
      const { id, updatedData } = action.payload;
      // Find and update review across all businesses
      Object.keys(state.byBusinessId).forEach(businessId => {
        const reviewIndex = state.byBusinessId[businessId].findIndex(r => r.id === id);
        if (reviewIndex !== -1) {
          state.byBusinessId[businessId][reviewIndex] = {
            ...state.byBusinessId[businessId][reviewIndex],
            ...updatedData,
          };
        }
      });
    },
    deleteReview: (state, action) => {
      const reviewId = action.payload;
      Object.keys(state.byBusinessId).forEach(businessId => {
        state.byBusinessId[businessId] = state.byBusinessId[businessId].filter(
          r => r.id !== reviewId
        );
      });
    },
  },
});

export const { setReviews, addReview, updateReview, deleteReview } = reviewsSlice.actions;
export default reviewsSlice.reducer;
