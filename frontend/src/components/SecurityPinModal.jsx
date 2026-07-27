import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ShieldCheck, Lock, X } from 'lucide-react';
import api from '../services/api';
import { loadUser } from '../redux/authSlice';
import ModalPortal from './ModalPortal';

const SecurityPinModal = ({ isOpen, onClose, onSuccess }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  // Reset PIN fields every time the modal opens
  useEffect(() => {
    if (isOpen) {
      setPin(['', '', '', '']);
      setError('');
      setLoading(false);
      // Auto-focus first input after render
      setTimeout(() => {
        if (inputRefs.current[0]) inputRefs.current[0].focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const hasPin = user?.hasPin;

  const handleInput = (e, index) => {
    const val = e.target.value;
    if (!/^\d*$/.test(val)) return;

    const newPin = [...pin];
    newPin[index] = val.slice(-1);
    setPin(newPin);
    setError('');

    // Auto-focus next input
    if (val && index < 3) {
      if (inputRefs.current[index + 1]) inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      if (inputRefs.current[index - 1]) inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasted.length === 4) {
      setPin(pasted.split(''));
      if (inputRefs.current[3]) inputRefs.current[3].focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullPin = pin.join('');
    if (fullPin.length !== 4) {
      setError('Please enter a valid 4-digit PIN');
      return;
    }

    setLoading(true);
    setError('');
    try {
      if (!hasPin) {
        // Automatically set the transaction PIN for the user
        await api.post('/auth/set-pin', { pin: fullPin });
        await dispatch(loadUser()).unwrap(); // Reload user to update hasPin state
      }
      
      // Call the parent handler — DO NOT close the modal yet.
      // The parent will close the modal on success.
      await onSuccess(fullPin);
    } catch (err) {
      // Show error INSIDE the modal so user can retry with a different PIN
      const errorMessage = typeof err === 'string' 
        ? err 
        : err?.response?.data?.error || err?.message || 'Verification failed. Please try again.';
      setError(errorMessage);
      // Reset PIN fields so user can re-enter
      setPin(['', '', '', '']);
      setTimeout(() => {
        if (inputRefs.current[0]) inputRefs.current[0].focus();
      }, 100);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalPortal>
      <div className="modal text-center" style={{ padding: '24px', maxWidth: '380px' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex-between items-center pb-16 border-bottom mb-20">
          <div className="flex items-center gap-8 font-bold text-lg text-primary">
            <ShieldCheck size={22} />
            <span>NextPay Security</span>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} disabled={loading}><X size={20} /></button>
        </div>

        <div className="mb-20">
          <div className="w-12 h-12 rounded-full bg-primary-light text-primary flex-center mx-auto mb-12">
            <Lock size={24} />
          </div>
          <h4 className="font-bold text-text mb-4">
            {hasPin ? 'Enter Security PIN' : 'Create Security PIN'}
          </h4>
          <p className="text-xs text-secondary">
            {hasPin 
              ? 'Authorize this financial transaction using your 4-digit PIN'
              : 'Choose a 4-digit PIN to secure all future transactions'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="flex justify-center gap-12 mb-20" onPaste={handlePaste}>
            {pin.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => (inputRefs.current[idx] = el)}
                type="password"
                maxLength="1"
                className="input text-center text-xl font-bold"
                style={{ width: '48px', height: '56px', fontSize: '1.5rem' }}
                value={digit}
                onChange={(e) => handleInput(e, idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                required
              />
            ))}
          </div>

          {error && <div className="form-error mb-16 text-sm">{error}</div>}

          <div className="flex gap-12">
            <button type="button" className="btn btn-ghost flex-1" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary flex-1" disabled={pin.join('').length !== 4 || loading}>
              {loading ? <div className="spinner"></div> : (hasPin ? 'Confirm PIN' : 'Activate & Pay')}
            </button>
          </div>
        </form>
      </div>
    </ModalPortal>
  );
};

export default SecurityPinModal;
