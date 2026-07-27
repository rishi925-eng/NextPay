import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Wallet } from 'lucide-react';
import { login, clearError } from '../redux/authSlice';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate, dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login(formData));
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="shape-1" style={{opacity: 0.1}}></div>
        <div className="shape-2" style={{opacity: 0.1}}></div>
        <div className="auth-left-content fade-in">
          <div className="auth-brand flex items-center gap-12">
            <img src="/logo.png" alt="NextPay Logo" style={{ height: '40px', width: 'auto', borderRadius: '8px', objectFit: 'contain' }} />
            <span>NextPay</span>
          </div>
          <h1 className="auth-tagline">Manage your money seamlessly</h1>
          <p className="auth-subtagline">The premium digital wallet for instant, secure, and reliable payments.</p>
        </div>
      </div>
      
      <div className="auth-right">
        <div className="auth-card slide-up">
          <h2 className="auth-title">Welcome back</h2>
          <p className="auth-subtitle">Sign in to your NextPay account</p>
          
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input 
                type="email" 
                name="email"
                className="input" 
                placeholder="you@example.com" 
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="form-group">
              <div className="flex-between">
                <label className="form-label">Password</label>
                <Link to="#" className="auth-link" style={{fontSize: '0.875rem'}}>Forgot password?</Link>
              </div>
              <input 
                type="password" 
                name="password"
                className="input" 
                placeholder="••••••••" 
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
            
            {error && <div className="form-error mb-16 text-center" style={{fontSize: '0.875rem'}}>{error}</div>}
            
            <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
              {loading ? <div className="spinner"></div> : 'Sign In'}
            </button>
          </form>
          
          <div className="auth-footer">
            Don't have an account? <Link to="/signup" className="auth-link">Sign up</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
