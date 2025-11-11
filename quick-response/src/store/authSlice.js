import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    role: null, // 'user' | 'business' | 'admin'
    otpSent: false,
    phone: null,
  },
  reducers: {
    sendOtpMock: (state, action) => {
      state.phone = action.payload;
      state.otpSent = true;
    },
    verifyOtpMock: (state, action) => {
      const { otp, phone } = action.payload;
      // Mock verification - in real app, check against backend
      if (otp === '1234') {
        state.isAuthenticated = true;
        state.user = {
          id: `u_${Date.now()}`,
          phone: phone,
          name: 'User',
        };
        state.role = 'business'; // Default role for now
      }
    },
    loginUser: (state, action) => {
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.role = action.payload.role;
    },
    logoutUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.role = null;
      state.otpSent = false;
      state.phone = null;
    },
    setRole: (state, action) => {
      state.role = action.payload;
    },
  },
});

export const { sendOtpMock, verifyOtpMock, loginUser, logoutUser, setRole } = authSlice.actions;
export default authSlice.reducer;
