import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Wallet } from 'lucide-react';
import { signup, clearError } from '../redux/authSlice';

const Signup = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [validationError, setValidationError] = useState('');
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
    setValidationError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setValidationError('Passwords do not match');
      return;
    }
    if (formData.password.length < 6) {
      setValidationError('Password must be at least 6 characters long');
      return;
    }
    
    dispatch(signup({
      name: formData.name,
      email: formData.email,
      password: formData.password
    }));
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
          <h1 className="auth-tagline">Start your financial journey</h1>
          <p className="auth-subtagline">Join thousands of users enjoying zero-fee instant transfers.</p>
        </div>
      </div>
      
      <div className="auth-right">
        <div className="auth-card slide-up">
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Sign up in 30 seconds</p>
          
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input 
                type="text" 
                name="name"
                className="input" 
                placeholder="John Doe" 
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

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
              <label className="form-label">Password</label>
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

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input 
                type="password" 
                name="confirmPassword"
                className="input" 
                placeholder="••••••••" 
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
            
            {(error || validationError) && (
              <div className="form-error mb-16 text-center" style={{fontSize: '0.875rem'}}>
                {validationError || error}
              </div>
            )}
            
            <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
              {loading ? <div className="spinner"></div> : 'Create Account'}
            </button>
          </form>
          
          <div className="auth-footer">
            Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
