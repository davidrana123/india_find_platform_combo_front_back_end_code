import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loginUser } from '../store/authSlice';
import { showToast } from '../store/uiSlice';
import { loginAPI } from '../services/api';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Trim whitespace from inputs
    const trimmedUsername = formData.username.trim();
    const trimmedPassword = formData.password.trim();
    
    if (!trimmedUsername || !trimmedPassword) {
      dispatch(showToast({
        message: 'Please enter username and password',
        type: 'error',
      }));
      return;
    }

    setIsLoading(true);

    try {
      const response = await loginAPI({
        username: trimmedUsername,
        password: trimmedPassword
      });
      
      // Update Redux store with user data
      dispatch(loginUser({ 
        user: response.data.user, 
        role: response.data.user.role 
      }));
      
      dispatch(showToast({
        message: 'Login successful!',
        type: 'success',
      }));

      // Redirect to dashboard
      navigate('/dashboard');
      
    } catch (error) {
      console.error('Login error:', error);
      dispatch(showToast({
        message: error.message || 'Login failed. Please check your credentials.',
        type: 'error',
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <h1>Login</h1>
          <p className="subtitle">Access your business dashboard</p>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="Enter your username"
                className="input-field"
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Enter your password"
                className="input-field"
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary btn-large"
              disabled={isLoading}
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>

            <div className="login-footer">
              <p>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/register-business')}
                  className="link-button"
                >
                  Register your business
                </button>
              </p>
            </div>

            <div className="demo-credentials">
              <p><strong>Demo Credentials:</strong></p>
              <p>Username: demo | Password: password</p>
              <p>Username: demo2 | Password: password2</p>
              <p>Username: demo3 | Password: password3</p>
              <p><strong>Owner:</strong> du | du123456</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
