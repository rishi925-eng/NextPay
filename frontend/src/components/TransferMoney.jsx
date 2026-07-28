import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { Search, CheckCircle, UserCheck, QrCode, Download, ShieldCheck } from 'lucide-react';
import { transfer, clearError, clearSuccess } from '../redux/walletSlice';
import api from '../services/api';
import { generateReceiptPDF } from '../utils/pdfReceipt';
import SecurityPinModal from './SecurityPinModal';
import QRScannerModal from './QRScannerModal';

const TransferMoney = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { transferLoading, error, successMessage, balance } = useSelector((state) => state.wallet);
  
  const [step, setStep] = useState(1);
  const [recipients, setRecipients] = useState([]);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [pinError, setPinError] = useState('');
  const [lastTx, setLastTx] = useState(null);

  const [formData, setFormData] = useState({
    toEmail: location.state?.prefillEmail || '',
    amount: '',
    description: '',
    pin: ''
  });

  useEffect(() => {
    dispatch(clearError());
    dispatch(clearSuccess());

    api.get('/auth/recipients')
      .then(res => {
        if (res.data?.data?.recipients) {
          setRecipients(res.data.data.recipients);
        }
      })
      .catch(() => {});
  }, [dispatch]);

  useEffect(() => {
    if (successMessage) {
      setStep(3); // Success step
    }
  }, [successMessage]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePresetClick = (amount) => {
    setFormData({ ...formData, amount: amount.toString() });
  };

  const handleSelectRecipient = (email) => {
    setFormData({ ...formData, toEmail: email });
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (!formData.toEmail || !formData.amount || Number(formData.amount) <= 0) return;
    setStep(2); // Confirmation step
  };

  const handleInitiateTransfer = () => {
    // Open PIN modal
    setShowPinModal(true);
  };

  const handlePinSuccess = async (enteredPin) => {
    setFormData(prev => ({ ...prev, pin: enteredPin }));

    // This runs inside SecurityPinModal's try/catch.
    // If it throws, the modal catches and shows the error inside itself.
    // If it succeeds, we close the modal and move to the success step.
    const res = await dispatch(transfer({
      toEmail: formData.toEmail,
      amount: Number(formData.amount),
      description: formData.description || 'Transfer',
      pin: enteredPin
    })).unwrap();

    // Only close modal on success
    setShowPinModal(false);
    setLastTx(res.transaction || { amount: formData.amount, type: 'transfer', createdAt: new Date() });
  };

  const handleDownloadReceipt = () => {
    generateReceiptPDF(lastTx || {
      amount: formData.amount,
      type: 'transfer',
      description: formData.description || `Transfer to ${formData.toEmail}`,
      createdAt: new Date(),
      status: 'success'
    }, user);
  };

  const handleReset = () => {
    setStep(1);
    setFormData({ toEmail: '', amount: '', description: '', pin: '' });
    setPinError('');
    setLastTx(null);
    dispatch(clearSuccess());
    dispatch(clearError());
  };

  return (
    <div className="feature-page fade-in">
      <div className="card">
        {step === 1 && (
          <form onSubmit={handleNext}>
            <div className="mb-24 flex items-center justify-between">
              <h2 className="text-xl font-bold">Send Money</h2>
              <span className="text-sm text-secondary">Balance: ₹{Number(balance).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
            </div>

            <div className="form-group">
              <label className="form-label flex-between">
                <span>Recipient Email</span>
                <span className="text-xs text-primary flex items-center gap-4 cursor-pointer" onClick={() => setShowScanner(true)}>
                  <QrCode size={14} /> Scan QR Code
                </span>
              </label>
              <div className="input-group">
                <Search className="input-prefix" size={18} />
                <input 
                  type="email" 
                  name="toEmail"
                  className="input input-with-prefix" 
                  placeholder="name@example.com"
                  value={formData.toEmail}
                  onChange={handleChange}
                  required
                />
              </div>

              {recipients.length > 0 && (
                <div className="mt-12">
                  <div className="text-xs text-secondary mb-8 flex items-center gap-4">
                    <UserCheck size={14} /> Registered Recipients (Click to Select):
                  </div>
                  <div className="flex gap-8 flex-wrap">
                    {recipients.map(r => (
                      <button
                        type="button"
                        key={r.id}
                        className={`amount-preset text-xs ${formData.toEmail === r.email ? 'active' : ''}`}
                        onClick={() => handleSelectRecipient(r.email)}
                        style={{padding: '6px 12px', borderRadius: '20px'}}
                      >
                        {r.name} ({r.email})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="form-group mt-32">
              <label className="form-label">Amount</label>
              <div className="amount-input-wrapper">
                <span className="amount-input-prefix">₹</span>
                <input 
                  type="number" 
                  name="amount"
                  className="amount-input-large" 
                  placeholder="0"
                  value={formData.amount}
                  onChange={handleChange}
                  min="1"
                  step="0.01"
                  required
                />
              </div>
              
              <div className="amount-presets">
                {[100, 500, 1000, 5000].map(amt => (
                  <button 
                    type="button"
                    key={amt} 
                    className={`amount-preset ${formData.amount === amt.toString() ? 'active' : ''}`}
                    onClick={() => handlePresetClick(amt)}
                  >
                    ₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">What's this for? (Optional)</label>
              <input 
                type="text" 
                name="description"
                className="input" 
                placeholder="Dinner, rent, etc."
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            {Number(formData.amount) > Number(balance) && (
              <div className="form-error mb-16 text-center">Insufficient balance</div>
            )}

            <button 
              type="submit" 
              className="btn btn-primary w-full btn-lg mt-16"
              disabled={!formData.toEmail || !formData.amount || Number(formData.amount) > Number(balance)}
            >
              Continue
            </button>
          </form>
        )}

        {step === 2 && (
          <div className="slide-in">
            <h2 className="text-xl font-bold mb-24 text-center">Confirm Transfer</h2>
            
            <div className="card-glass bg-bg-secondary p-24 rounded-lg mb-24 text-center">
              <div className="text-sm text-secondary mb-8">You are sending</div>
              <div className="text-4xl font-bold text-primary mb-24 font-feature-settings 'tnum'">
                ₹{Number(formData.amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}
              </div>
              <div className="text-sm text-secondary mb-4">to</div>
              <div className="font-semibold text-lg">{formData.toEmail}</div>
              {formData.description && (
                <div className="mt-16 text-sm italic text-secondary">"{formData.description}"</div>
              )}
            </div>

            {(error || pinError) && (
              <div className="form-error mb-24 text-center text-base">
                {pinError || error}
              </div>
            )}

            <div className="flex gap-16">
              <button 
                type="button" 
                className="btn btn-ghost w-full"
                onClick={() => setStep(1)}
                disabled={transferLoading}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="btn btn-primary w-full flex items-center justify-center gap-8"
                onClick={handleInitiateTransfer}
                disabled={transferLoading}
              >
                <ShieldCheck size={18} />
                <span>Authorize & Send</span>
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="success-animation">
            <div className="success-icon-wrapper">
              <CheckCircle size={40} />
            </div>
            <h2 className="success-title">Transfer Successful!</h2>
            <p className="success-desc">
              You've successfully sent ₹{Number(formData.amount).toLocaleString('en-IN', {minimumFractionDigits: 2})} to {formData.toEmail}.
            </p>
            
            <div className="card-glass bg-bg-secondary w-full p-16 rounded mb-24 text-center">
              <button onClick={handleDownloadReceipt} className="btn btn-secondary w-full flex items-center justify-center gap-8">
                <Download size={18} />
                <span>Download Official PDF Receipt</span>
              </button>
            </div>

            <div className="flex-col gap-12 w-full mt-16">
              <button onClick={handleReset} className="btn btn-primary w-full">Send More Money</button>
              <Link to="/dashboard" className="btn btn-secondary w-full">Go to Dashboard</Link>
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

      {showScanner && (
        <QRScannerModal
          onClose={() => setShowScanner(false)}
          onScan={(email) => {
            setFormData(prev => ({ ...prev, toEmail: email }));
            setShowScanner(false);
          }}
        />
      )}
    </div>
  );
};

export default TransferMoney;
