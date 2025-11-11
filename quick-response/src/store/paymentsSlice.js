import { createSlice } from '@reduxjs/toolkit';

const paymentsSlice = createSlice({
  name: 'payments',
  initialState: {
    plan: null, // 'Basic' | 'Standard' | 'Premium'
    status: 'idle', // 'idle' | 'pending' | 'success' | 'failed'
    history: [], // [{ id, businessId, plan, amount, status, date }]
    plans: [
      { id: 'basic', name: 'Basic', price: 299, features: ['Basic listing', '10 images', 'Phone support'] },
      { id: 'standard', name: 'Standard', price: 499, features: ['Featured listing', '20 images', 'Priority support', 'Analytics'] },
      { id: 'premium', name: 'Premium', price: 999, features: ['Top placement', 'Unlimited images', '24/7 support', 'Advanced analytics', 'Verified badge'] },
    ],
  },
  reducers: {
    startPayment: (state, action) => {
      state.status = 'pending';
      state.plan = action.payload;
    },
    completePaymentMock: (state, action) => {
      const { success, data } = action.payload;
      if (success) {
        state.status = 'success';
        state.plan = data.plan;
        state.history.push({
          id: `p_${Date.now()}`,
          ...data,
          status: 'success',
          date: new Date().toISOString(),
        });
      } else {
        state.status = 'failed';
      }
    },
    addPaymentHistory: (state, action) => {
      state.history.push({
        ...action.payload,
        id: `p_${Date.now()}`,
        date: new Date().toISOString(),
      });
    },
    resetPaymentStatus: (state) => {
      state.status = 'idle';
    },
  },
});

export const { 
  startPayment, 
  completePaymentMock, 
  addPaymentHistory,
  resetPaymentStatus 
} = paymentsSlice.actions;
export default paymentsSlice.reducer;
