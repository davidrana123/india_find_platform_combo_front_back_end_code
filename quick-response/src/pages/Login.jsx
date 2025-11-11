import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loginUser } from '../store/authSlice';
import { showToast } from '../store/uiSlice';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'business',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Mock authentication
    // In real app, you would validate against backend
    if (formData.username && formData.password) {
      const user = {
        id: `u_${Date.now()}`,
        name: formData.username,
        phone: '9876543210',
      };

      dispatch(loginUser({ user, role: formData.role }));
      dispatch(showToast({
        message: 'Login successful!',
        type: 'success',
      }));

      // Redirect based on role
      if (formData.role === 'admin') {
        navigate('/admin');
      } else if (formData.role === 'business') {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    } else {
      dispatch(showToast({
        message: 'Please enter username and password',
        type: 'error',
      }));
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

            <div className="form-group">
              <label>Login As</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="input-field"
              >
                <option value="business">Business Owner</option>
                <option value="user">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-large">
              Login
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
              <p>Username: demo</p>
              <p>Password: password</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
