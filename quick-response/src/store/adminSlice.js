import { createSlice } from '@reduxjs/toolkit';

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    pendingBusinesses: [],
  },
  reducers: {
    setPendingBusinesses: (state, action) => {
      state.pendingBusinesses = action.payload;
    },
    approveBusiness: (state, action) => {
      state.pendingBusinesses = state.pendingBusinesses.filter(
        b => b.id !== action.payload
      );
    },
    rejectBusiness: (state, action) => {
      state.pendingBusinesses = state.pendingBusinesses.filter(
        b => b.id !== action.payload
      );
    },
  },
});

export const { setPendingBusinesses, approveBusiness, rejectBusiness } = adminSlice.actions;
export default adminSlice.reducer;
