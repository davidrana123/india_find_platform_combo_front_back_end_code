import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import uiReducer from './uiSlice';
import searchReducer from './searchSlice';
import businessesReducer from './businessesSlice';
import reviewsReducer from './reviewsSlice';
import dashboardReducer from './dashboardSlice';
import adminReducer from './adminSlice';
import paymentsReducer from './paymentsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    search: searchReducer,
    businesses: businessesReducer,
    reviews: reviewsReducer,
    dashboard: dashboardReducer,
    admin: adminReducer,
    payments: paymentsReducer,
  },
});
