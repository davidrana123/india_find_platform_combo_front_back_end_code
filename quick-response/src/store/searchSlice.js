import { createSlice } from '@reduxjs/toolkit';

const searchSlice = createSlice({
  name: 'search',
  initialState: {
    query: '',
    location: '',
    category: 'all',
    filters: {
      rating: 0,
      openNow: false,
      distance: 10, // km
      priceRange: 'all',
    },
    sortBy: 'rating', // 'rating' | 'distance' | 'popularity'
    results: [],
  },
  reducers: {
    setQuery: (state, action) => {
      state.query = action.payload;
    },
    setLocation: (state, action) => {
      state.location = action.payload;
    },
    setCategory: (state, action) => {
      state.category = action.payload;
    },
    setFilter: (state, action) => {
      const { filterName, value } = action.payload;
      state.filters[filterName] = value;
    },
    setSort: (state, action) => {
      state.sortBy = action.payload;
    },
    setResults: (state, action) => {
      state.results = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {
        rating: 0,
        openNow: false,
        distance: 10,
        priceRange: 'all',
      };
      state.query = '';
      state.category = 'all';
    },
  },
});

export const { 
  setQuery, 
  setLocation, 
  setCategory, 
  setFilter, 
  setSort, 
  setResults,
  clearFilters 
} = searchSlice.actions;
export default searchSlice.reducer;
