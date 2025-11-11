import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    loading: false,
    modal: {
      isOpen: false,
      type: null, // 'payment' | 'review' | 'confirm' | etc.
      data: null,
    },
    toast: {
      show: false,
      message: '',
      type: 'info', // 'success' | 'error' | 'warning' | 'info'
    },
    theme: 'light',
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setModal: (state, action) => {
      state.modal = {
        isOpen: true,
        type: action.payload.type,
        data: action.payload.data,
      };
    },
    closeModal: (state) => {
      state.modal = {
        isOpen: false,
        type: null,
        data: null,
      };
    },
    showToast: (state, action) => {
      state.toast = {
        show: true,
        message: action.payload.message,
        type: action.payload.type || 'info',
      };
    },
    hideToast: (state) => {
      state.toast.show = false;
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
  },
});

export const { setLoading, setModal, closeModal, showToast, hideToast, setTheme } = uiSlice.actions;
export default uiSlice.reducer;
