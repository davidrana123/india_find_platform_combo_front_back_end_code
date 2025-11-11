import { createSlice } from '@reduxjs/toolkit';

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    analytics: {
      views: 0,
      clicks: 0,
      rating: 0,
    },
    leads: [], // [{ id, name, phone, message, businessId, createdAt }]
  },
  reducers: {
    setAnalytics: (state, action) => {
      state.analytics = action.payload;
    },
    updateAnalytics: (state, action) => {
      state.analytics = { ...state.analytics, ...action.payload };
    },
    addLead: (state, action) => {
      const newLead = {
        ...action.payload,
        id: `l_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      state.leads.push(newLead);
    },
    deleteLead: (state, action) => {
      state.leads = state.leads.filter(l => l.id !== action.payload);
    },
    setLeads: (state, action) => {
      state.leads = action.payload;
    },
  },
});

export const { 
  setAnalytics, 
  updateAnalytics, 
  addLead, 
  deleteLead,
  setLeads 
} = dashboardSlice.actions;
export default dashboardSlice.reducer;
