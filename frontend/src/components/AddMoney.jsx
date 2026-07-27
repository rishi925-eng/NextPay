import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { CheckCircle, Wallet } from 'lucide-react';
import { topUp, clearError, clearSuccess } from '../redux/walletSlice';

const AddMoney = () => {
  const dispatch = useDispatch();
  const { topUpLoading, error, successMessage, balance } = useSelector((state) => state.wallet);
  
  const [amount, setAmount] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    dispatch(clearError());
    dispatch(clearSuccess());
  }, [dispatch]);

  useEffect(() => {
    if (successMessage) {
      setIsSuccess(true);
    }
  }, [successMessage]);

  const handlePresetClick = (amt) => {
    setAmount(amt.toString());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    dispatch(topUp({ amount: Number(amount) }));
  };

  const handleReset = () => {
    setIsSuccess(false);
    setAmount('');
    dispatch(clearSuccess());
    dispatch(clearError());
  };

  return (
    <div className="feature-page fade-in">
      <div className="card">
        {!isSuccess ? (
          <form onSubmit={handleSubmit}>
            <div className="mb-32 text-center">
              <div className="flex-center mb-16">
                <div className="w-16 h-16 rounded-full bg-primary-light text-primary flex-center">
                  <Wallet size={32} />
                </div>
              </div>
              <h2 className="text-2xl font-bold mb-8">Add Money</h2>
              <p className="text-secondary">Current Balance: <span className="font-semibold text-text">₹{Number(balance).toLocaleString('en-IN', {minimumFractionDigits:2})}</span></p>
            </div>

            <div className="form-group">
              <div className="amount-input-wrapper justify-center text-center">
                <span className="amount-input-prefix">₹</span>
                <input 
                  type="number" 
                  className="amount-input-large text-center" 
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  step="1"
                  style={{width: 'auto', minWidth: '100px'}}
                  required
                />
              </div>
              
              <div className="amount-presets justify-center mt-24">
                {[500, 1000, 5000, 10000].map(amt => (
                  <button 
                    type="button"
                    key={amt} 
                    className={`amount-preset ${amount === amt.toString() ? 'active' : ''}`}
                    onClick={() => handlePresetClick(amt)}
                  >
                    +₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            {error && <div className="form-error mb-16 text-center text-base">{error}</div>}

            <button 
              type="submit" 
              className="btn btn-success w-full btn-lg mt-16"
              disabled={!amount || topUpLoading}
            >
              {topUpLoading ? <div className="spinner"></div> : `Add ₹${amount ? Number(amount).toLocaleString('en-IN') : '0'}`}
            </button>
            <p className="text-center text-xs text-secondary mt-16">
              Secure payment gateway • Instant transfer
            </p>
          </form>
        ) : (
          <div className="success-animation">
            <div className="success-icon-wrapper">
              <CheckCircle size={40} />
            </div>
            <h2 className="success-title">Funds Added!</h2>
            <p className="success-desc">
              {successMessage}
            </p>
            <div className="card-glass bg-bg-secondary w-full p-16 rounded mb-24">
              <div className="text-sm text-secondary">New Balance</div>
              <div className="text-2xl font-bold text-text">₹{Number(balance).toLocaleString('en-IN', {minimumFractionDigits:2})}</div>
            </div>
            
            <div className="flex-col gap-12 w-full">
              <button onClick={handleReset} className="btn btn-ghost w-full">Add More</button>
              <Link to="/dashboard" className="btn btn-primary w-full">Go to Dashboard</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddMoney;
