import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setBusinesses } from './store/businessesSlice';
import { setReviews } from './store/reviewsSlice';
import { mockBusinesses, mockReviews } from './data/mockData';
import socketService from './services/socket';
import { selectIsAuthenticated } from './store/selectors';

// Components
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import Toast from './components/common/Toast';
import Modal from './components/common/Modal';
import Loader from './components/common/Loader';

// Pages
import HomePage from './pages/HomePage';
import GlobalList from './pages/GlobalList';
import MyList from './pages/MyList';
import SearchResults from './pages/SearchResults';
import BusinessDetail from './pages/BusinessDetail';
import BusinessRegistration from './pages/BusinessRegistration';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import OwnerPanel from './pages/OwnerPanel';
import PaymentPage from './pages/PaymentPage';

import './styles/global.css';

function App() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Load mock data on app start
  useEffect(() => {
    dispatch(setBusinesses(mockBusinesses));
    dispatch(setReviews(mockReviews));
  }, [dispatch]);

  // Initialize socket connection when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const token = localStorage.getItem('authToken');
      if (token) {
        socketService.connect(token);
      }
    } else {
      socketService.disconnect();
    }

    // Cleanup on unmount
    return () => {
      socketService.disconnect();
    };
  }, [isAuthenticated]);

  return (
    <Router>
      <div className="app">
        <Header />
        <Toast />
        <Modal />
        <Loader />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<GlobalList />} />
            <Route path="/my-list" element={<MyList />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/business/:id" element={<BusinessDetail />} />
            <Route path="/register-business" element={<BusinessRegistration />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/owner" element={<OwnerPanel />} />
            <Route path="/payment" element={<PaymentPage />} />
          </Routes>
        </main>
        
        <Footer />
      </div>
    </Router>
  );
}

export default App;
