import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../../store/authSlice';
import { selectIsAuthenticated, selectCurrentUser, selectUserRole } from '../../store/selectors';
import './Header.css';

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  const role = useSelector(selectUserRole);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-left">
          <Link to="/" className="logo">
            <img src="/images/Logo-with-out-background.png" alt="IndiaFind" className="logo-img" />
            <h1>IndiaFind</h1>
          </Link>
        </div>

        <nav className="header-nav">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/search" className="nav-link">Search</Link>
          <Link to="/register-business" className="nav-link">List Your Business</Link>
          
          {isAuthenticated ? (
            <>
              {role === 'business' && (
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
              )}
              {role === 'admin' && (
                <Link to="/admin" className="nav-link">Admin</Link>
              )}
              <span className="user-name">Hi, {user?.name || user?.phone}</span>
              <button onClick={handleLogout} className="btn btn-secondary">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">Login</Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
