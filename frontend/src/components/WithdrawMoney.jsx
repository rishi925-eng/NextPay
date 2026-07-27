import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { CheckCircle, Building2, ShieldCheck } from 'lucide-react';
import { withdraw, clearError, clearSuccess } from '../redux/walletSlice';
import SecurityPinModal from './SecurityPinModal';

const WithdrawMoney = () => {
  const dispatch = useDispatch();
  const { withdrawLoading, error, successMessage, balance } = useSelector((state) => state.wallet);
  
  const [amount, setAmount] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinError, setPinError] = useState('');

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

  const handleInitiateWithdraw = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0 || Number(amount) > Number(balance)) return;
    setPinError('');
    dispatch(clearError());
    setShowPinModal(true);
  };

  const handlePinSuccess = async (enteredPin) => {
    // This function is called by SecurityPinModal INSIDE its try/catch.
    // If this throws, the modal catches it and shows the error inside the modal.
    // If this succeeds, we close the modal.
    const result = await dispatch(withdraw({ amount: Number(amount), pin: enteredPin })).unwrap();
    // Only close modal on success — errors are caught by SecurityPinModal
    setShowPinModal(false);
    return result;
  };

  const handleReset = () => {
    setIsSuccess(false);
    setAmount('');
    setPinError('');
    dispatch(clearSuccess());
    dispatch(clearError());
  };

  const amountExceedsBalance = amount !== '' && Number(amount) > Number(balance);

  return (
    <div className="feature-page fade-in">
      <div className="card">
        {!isSuccess ? (
          <form onSubmit={handleInitiateWithdraw}>
            <div className="mb-32 text-center">
              <div className="flex-center mb-16">
                <div className="w-16 h-16 rounded-full bg-danger-light text-danger flex-center">
                  <Building2 size={32} />
                </div>
              </div>
              <h2 className="text-2xl font-bold mb-8">Withdraw to Bank</h2>
              <p className="text-secondary">Available Balance: <span className="font-semibold text-text">₹{Number(balance).toLocaleString('en-IN', {minimumFractionDigits:2})}</span></p>
            </div>

            <div className="form-group">
              <div className={`amount-input-wrapper justify-center text-center ${amountExceedsBalance ? 'border-danger' : ''}`}>
                <span className="amount-input-prefix">₹</span>
                <input 
                  type="number" 
                  className={`amount-input-large text-center ${amountExceedsBalance ? 'text-danger' : ''}`} 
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
                {[500, 1000, 5000].map(amt => (
                  <button 
                    type="button"
                    key={amt} 
                    className={`amount-preset ${amount === amt.toString() ? 'active' : ''}`}
                    onClick={() => handlePresetClick(amt)}
                  >
                    ₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
                <button 
                  type="button"
                  className="amount-preset text-primary border-primary"
                  onClick={() => handlePresetClick(balance)}
                >
                  Max
                </button>
              </div>
            </div>

            {amountExceedsBalance && (
              <div className="form-error mb-16 text-center text-base">Cannot withdraw more than available balance.</div>
            )}
            
            {(error || pinError) && (
              <div className="form-error mb-16 text-center text-base">{pinError || error}</div>
            )}

            <button 
              type="submit" 
              className="btn btn-danger w-full btn-lg mt-16 flex items-center justify-center gap-8"
              disabled={!amount || withdrawLoading || amountExceedsBalance}
            >
              <ShieldCheck size={18} />
              <span>{withdrawLoading ? <div className="spinner"></div> : `Withdraw ₹${amount ? Number(amount).toLocaleString('en-IN') : '0'}`}</span>
            </button>
            <p className="text-center text-xs text-secondary mt-16">
              Funds usually arrive in your linked bank account within 1-2 business days.
            </p>
          </form>
        ) : (
          <div className="success-animation">
            <div className="success-icon-wrapper text-success bg-success-light">
              <CheckCircle size={40} />
            </div>
            <h2 className="success-title">Withdrawal Initiated</h2>
            <p className="success-desc">
              {successMessage}
            </p>
            <div className="card-glass bg-bg-secondary w-full p-16 rounded mb-24">
              <div className="text-sm text-secondary">Remaining Balance</div>
              <div className="text-2xl font-bold text-text">₹{Number(balance).toLocaleString('en-IN', {minimumFractionDigits:2})}</div>
            </div>
            
            <div className="flex-col gap-12 w-full">
              <button onClick={handleReset} className="btn btn-ghost w-full">Withdraw More</button>
              <Link to="/dashboard" className="btn btn-primary w-full">Go to Dashboard</Link>
            </div>
          </div>
        )}
      </div>

      {/* Security PIN Modal */}
      <SecurityPinModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onSuccess={handlePinSuccess}
      />
    </div>
  );
};

export default WithdrawMoney;
