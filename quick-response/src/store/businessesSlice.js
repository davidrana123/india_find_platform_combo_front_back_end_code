import { createSlice } from '@reduxjs/toolkit';

const businessesSlice = createSlice({
  name: 'businesses',
  initialState: {
    list: [],
    selectedBusiness: null,
    categories: [
      'Tent House',
      'Caterers',
      'Decorators',
      'Photographers',
      'DJ Services',
      'Makeup Artists',
      'Venues',
      'Transportation',
    ],
  },
  reducers: {
    setBusinesses: (state, action) => {
      state.list = action.payload;
    },
    addBusiness: (state, action) => {
      const newBusiness = {
        ...action.payload,
        id: `b_${Date.now()}`,
        rating: 0,
        reviewsCount: 0,
        views: 0,
        clicks: 0,
        verified: false,
        featured: false,
        createdAt: new Date().toISOString(),
      };
      state.list.push(newBusiness);
    },
    updateBusiness: (state, action) => {
      const { id, updatedData } = action.payload;
      const index = state.list.findIndex(b => b.id === id);
      if (index !== -1) {
        state.list[index] = { ...state.list[index], ...updatedData };
        if (state.selectedBusiness && state.selectedBusiness.id === id) {
          state.selectedBusiness = { ...state.selectedBusiness, ...updatedData };
        }
      }
    },
    deleteBusiness: (state, action) => {
      state.list = state.list.filter(b => b.id !== action.payload);
      if (state.selectedBusiness && state.selectedBusiness.id === action.payload) {
        state.selectedBusiness = null;
      }
    },
    setSelectedBusiness: (state, action) => {
      const business = state.list.find(b => b.id === action.payload);
      state.selectedBusiness = business || null;
    },
    incrementViews: (state, action) => {
      const business = state.list.find(b => b.id === action.payload);
      if (business) {
        business.views++;
      }
    },
    incrementClicks: (state, action) => {
      const business = state.list.find(b => b.id === action.payload);
      if (business) {
        business.clicks++;
      }
    },
  },
});

export const { 
  setBusinesses,
  addBusiness, 
  updateBusiness, 
  deleteBusiness, 
  setSelectedBusiness,
  incrementViews,
  incrementClicks,
} = businessesSlice.actions;
export default businessesSlice.reducer;
