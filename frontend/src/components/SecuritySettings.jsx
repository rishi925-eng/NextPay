import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { ShieldCheck, Lock, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { loadUser } from '../redux/authSlice';

const SecuritySettings = () => {
  const dispatch = useDispatch();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSetPin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!/^\d{4}$/.test(pin)) {
      setError('PIN must be a 4-digit number');
      return;
    }

    if (pin !== confirmPin) {
      setError('PINs do not match');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/set-pin', { pin });
      setSuccess('Transaction Security PIN configured successfully!');
      setPin('');
      setConfirmPin('');
      dispatch(loadUser()); // Refresh user profile state
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update transaction PIN');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in max-w-md mx-auto">
      <div className="card">
        <div className="text-center mb-24">
          <div className="w-16 h-16 rounded-full bg-primary-light text-primary flex-center mx-auto mb-16">
            <ShieldCheck size={32} />
          </div>
          <h2 className="text-xl font-bold">Transaction Security PIN</h2>
          <p className="text-sm text-secondary mt-4">
            Protect your wallet with a 4-digit security PIN required for transfers, splits, and withdrawals.
          </p>
        </div>

        {(error || success) && (
          <div className="mb-16 p-12 rounded-lg text-sm font-medium" style={{
            background: error ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)',
            color: error ? '#dc2626' : '#059669',
            border: `1px solid ${error ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`
          }}>
            {error || success}
          </div>
        )}

        <form onSubmit={handleSetPin}>
          <div className="form-group">
            <label className="form-label">New 4-Digit PIN</label>
            <div className="input-group">
              <Lock className="input-prefix" size={18} />
              <input
                type="password"
                maxLength="4"
                className="input input-with-prefix text-center font-bold text-lg"
                style={{ letterSpacing: '8px' }}
                placeholder="••••"
                value={pin}
                onChange={(e) => {
                  if (/^\d*$/.test(e.target.value)) setPin(e.target.value);
                }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Confirm New PIN</label>
            <div className="input-group">
              <Lock className="input-prefix" size={18} />
              <input
                type="password"
                maxLength="4"
                className="input input-with-prefix text-center font-bold text-lg"
                style={{ letterSpacing: '8px' }}
                placeholder="••••"
                value={confirmPin}
                onChange={(e) => {
                  if (/^\d*$/.test(e.target.value)) setConfirmPin(e.target.value);
                }}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full btn-lg mt-16" disabled={loading}>
            {loading ? <div className="spinner"></div> : 'Configure Security PIN'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SecuritySettings;
