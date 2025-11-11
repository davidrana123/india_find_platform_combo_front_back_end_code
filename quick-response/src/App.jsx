import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setBusinesses } from './store/businessesSlice';
import { setReviews } from './store/reviewsSlice';
import { mockBusinesses, mockReviews } from './data/mockData';

// Components
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import Toast from './components/common/Toast';
import Modal from './components/common/Modal';
import Loader from './components/common/Loader';

// Pages
import HomePage from './pages/HomePage';
import SearchResults from './pages/SearchResults';
import BusinessDetail from './pages/BusinessDetail';
import BusinessRegistration from './pages/BusinessRegistration';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import PaymentPage from './pages/PaymentPage';

import './styles/global.css';

function App() {
  const dispatch = useDispatch();

  // Load mock data on app start
  useEffect(() => {
    dispatch(setBusinesses(mockBusinesses));
    dispatch(setReviews(mockReviews));
  }, [dispatch]);

  return (
    <Router>
      <div className="app">
        <Header />
        <Toast />
        <Modal />
        <Loader />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/business/:id" element={<BusinessDetail />} />
            <Route path="/register-business" element={<BusinessRegistration />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/payment" element={<PaymentPage />} />
          </Routes>
        </main>
        
        <Footer />
      </div>
    </Router>
  );
}

export default App;
