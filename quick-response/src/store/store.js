import { configureStore } from '@reduxjs/toolkit';
import todosReducer from './todosSlice';
import messagesReducer from './messagesSlice';

export const store = configureStore({
  reducer: {
    todos: todosReducer,
    messages: messagesReducer,
  },
});
