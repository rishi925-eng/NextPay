import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Users, Plus, Check, X, Clock, ChevronRight, Receipt } from 'lucide-react';
import api from '../services/api';
import ModalPortal from './ModalPortal';

const SplitBill = () => {
  const { user } = useSelector((state) => state.auth);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [recipients, setRecipients] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    title: '',
    totalAmount: '',
    participantEmails: ['']
  });

  useEffect(() => {
    fetchBills();
    api.get('/auth/recipients').then(res => {
      if (res.data?.data?.recipients) setRecipients(res.data.data.recipients);
    }).catch(() => {});
  }, []);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const res = await api.get('/split-bills');
      setBills(res.data?.data?.splitBills || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddParticipant = () => {
    setForm({ ...form, participantEmails: [...form.participantEmails, ''] });
  };

  const handleRemoveParticipant = (idx) => {
    const emails = form.participantEmails.filter((_, i) => i !== idx);
    setForm({ ...form, participantEmails: emails.length ? emails : [''] });
  };

  const handleParticipantChange = (idx, val) => {
    const emails = [...form.participantEmails];
    emails[idx] = val;
    setForm({ ...form, participantEmails: emails });
  };

  const handleQuickAdd = (email) => {
    if (!form.participantEmails.includes(email)) {
      const emails = form.participantEmails.filter(e => e !== '');
      emails.push(email);
      setForm({ ...form, participantEmails: emails });
    }
  };

  const handleCreateBill = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const validEmails = form.participantEmails.filter(e => e.trim());
    if (!validEmails.length) {
      setError('Add at least 1 participant');
      return;
    }

    try {
      await api.post('/split-bills', {
        title: form.title,
        totalAmount: Number(form.totalAmount),
        participants: validEmails.map(e => e.trim().toLowerCase())
      });
      setSuccess('Split bill created! Notifications sent to all participants.');
      setForm({ title: '', totalAmount: '', participantEmails: [''] });
      setShowCreate(false);
      fetchBills();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create split bill');
    }
  };

  const handlePayShare = async (billId) => {
    setError('');
    setSuccess('');
    try {
      await api.post(`/split-bills/${billId}/pay`);
      setSuccess('Your share has been paid successfully!');
      fetchBills();
      if (selectedBill?.id === billId) {
        const res = await api.get(`/split-bills/${billId}`);
        setSelectedBill(res.data?.data?.splitBill);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Payment failed');
    }
  };

  const perPerson = form.totalAmount && form.participantEmails.filter(e => e.trim()).length > 0
    ? Number(form.totalAmount) / (form.participantEmails.filter(e => e.trim()).length + 1)
    : 0;

  const statusColors = {
    pending: 'badge-warning',
    completed: 'badge-success',
    cancelled: 'badge-danger',
    paid: 'badge-success',
    declined: 'badge-danger'
  };

  return (
    <div className="fade-in">
      {(error || success) && (
        <div className={`mb-16 p-12 rounded-lg text-sm font-medium ${error ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`} style={{
          background: error ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)',
          color: error ? '#dc2626' : '#059669',
          border: `1px solid ${error ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`
        }}>
          {error || success}
        </div>
      )}

      <div className="flex-between items-center mb-24">
        <h2 className="text-xl font-bold flex items-center gap-8">
          <Users size={22} className="text-primary" />
          Split Bill
        </h2>
        <button className="btn btn-primary flex items-center gap-6" onClick={() => setShowCreate(!showCreate)}>
          <Plus size={18} />
          <span>New Split</span>
        </button>
      </div>

      {/* Create Form */}
      {showCreate && (
        <div className="card mb-24 slide-up">
          <h3 className="font-bold text-lg mb-16">Create New Split Bill</h3>
          <form onSubmit={handleCreateBill}>
            <div className="form-group">
              <label className="form-label">Bill Title</label>
              <input
                className="input"
                placeholder="e.g. Dinner at restaurant"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Total Amount (₹)</label>
              <input
                type="number"
                className="input"
                placeholder="1500"
                value={form.totalAmount}
                onChange={(e) => setForm({ ...form, totalAmount: e.target.value })}
                min="1"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label flex-between">
                <span>Participants (Split With)</span>
                <span className="text-xs text-secondary">You + {form.participantEmails.filter(e => e.trim()).length} people</span>
              </label>

              {form.participantEmails.map((email, idx) => (
                <div key={idx} className="flex gap-8 mb-8">
                  <input
                    type="email"
                    className="input flex-1"
                    placeholder="friend@example.com"
                    value={email}
                    onChange={(e) => handleParticipantChange(idx, e.target.value)}
                  />
                  <button type="button" className="btn btn-ghost btn-sm text-danger" onClick={() => handleRemoveParticipant(idx)}>
                    <X size={16} />
                  </button>
                </div>
              ))}

              <button type="button" className="btn btn-ghost btn-sm text-primary mt-4" onClick={handleAddParticipant}>
                <Plus size={14} /> Add More
              </button>

              {recipients.length > 0 && (
                <div className="mt-12">
                  <div className="text-xs text-secondary mb-6">Quick Add:</div>
                  <div className="flex gap-6 flex-wrap">
                    {recipients.filter(r => !form.participantEmails.includes(r.email)).map(r => (
                      <button type="button" key={r.id} className="amount-preset text-xs" onClick={() => handleQuickAdd(r.email)}
                        style={{ padding: '4px 10px', borderRadius: '16px' }}>
                        {r.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {perPerson > 0 && (
              <div className="card-glass p-16 rounded-lg mb-16 text-center" style={{ background: 'var(--color-primary-light)' }}>
                <div className="text-sm text-secondary mb-4">Each Person Pays</div>
                <div className="text-2xl font-bold text-primary">₹{perPerson.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                <div className="text-xs text-secondary mt-4">
                  ₹{Number(form.totalAmount).toLocaleString('en-IN')} ÷ {form.participantEmails.filter(e => e.trim()).length + 1} people (including you)
                </div>
              </div>
            )}

            <div className="flex gap-12">
              <button type="button" className="btn btn-ghost flex-1" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary flex-1">Create & Notify All</button>
            </div>
          </form>
        </div>
      )}

      {/* Bills List */}
      {loading ? (
        <div className="card">
          <div className="skeleton skeleton-text mb-12" style={{ height: '60px' }}></div>
          <div className="skeleton skeleton-text mb-12" style={{ height: '60px' }}></div>
          <div className="skeleton skeleton-text" style={{ height: '60px' }}></div>
        </div>
      ) : bills.length === 0 ? (
        <div className="card empty-state py-48">
          <div className="empty-icon"><Receipt size={32} /></div>
          <h4 className="empty-title">No Split Bills Yet</h4>
          <p className="empty-desc">Create your first split bill to divide expenses among friends.</p>
        </div>
      ) : (
        <div className="card">
          {bills.map((bill) => {
            const paidCount = bill.participants?.filter(p => p.status === 'paid').length || 0;
            const totalParticipants = bill.participants?.length || 0;
            const isCreator = bill.creatorId === user?.id;
            const myParticipant = bill.participants?.find(p => p.email === user?.email);
            const canPay = myParticipant && myParticipant.status === 'pending' && !isCreator;

            return (
              <div key={bill.id} className="transaction-row items-center" style={{ cursor: 'pointer' }}
                onClick={(e) => { e.stopPropagation(); setSelectedBill(bill); }}>
                <div className="transaction-left">
                  <div className="transaction-icon credit" style={{ background: 'var(--color-primary-light)' }}>
                    <Users size={20} className="text-primary" />
                  </div>
                  <div className="transaction-info">
                    <div className="transaction-description font-bold">{bill.title}</div>
                    <div className="transaction-date flex items-center gap-6">
                      <span>{isCreator ? 'Created by you' : 'You were invited'}</span>
                      <span>•</span>
                      <span>{paidCount}/{totalParticipants} paid</span>
                    </div>
                  </div>
                </div>
                <div className="transaction-right flex items-center gap-12">
                  <div>
                    <div className="transaction-amount font-bold">₹{Number(bill.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    <div className="text-xs text-secondary text-right">₹{Number(bill.perPersonAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}/person</div>
                  </div>
                  <span className={`badge ${statusColors[bill.status] || 'badge-warning'}`}>{bill.status}</span>
                  <ChevronRight size={16} className="text-secondary" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bill Detail Modal — rendered via portal into document.body to isolate from list click events */}
      {selectedBill && (
        <ModalPortal>
          <div className="modal card slide-up p-24" style={{ maxWidth: '480px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <div className="flex-between items-center mb-20">
              <h3 className="font-bold text-lg">{selectedBill.title}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedBill(null)}><X size={20} /></button>
            </div>

            <div className="card-glass p-16 rounded-lg mb-20 text-center" style={{ background: 'var(--color-primary-light)' }}>
              <div className="text-sm text-secondary">Total Bill</div>
              <div className="text-3xl font-bold text-primary">₹{Number(selectedBill.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
              <div className="text-sm text-secondary mt-4">₹{Number(selectedBill.perPersonAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })} per person</div>
            </div>

            <h4 className="font-semibold mb-12 text-sm">Participants</h4>
            <div className="flex-col gap-8 mb-20">
              {selectedBill.participants?.map(p => (
                <div key={p.id} className="flex-between items-center p-12 rounded-lg" style={{ background: 'var(--color-bg-secondary)' }}>
                  <div className="flex items-center gap-10">
                    <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '12px', borderRadius: '50%', background: 'var(--color-primary-light)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                      {(p.name || p.email).charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{p.name || p.email}</div>
                      <div className="text-xs text-secondary">{p.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    <span className={`badge ${statusColors[p.status]}`}>
                      {p.status === 'paid' && <Check size={12} />}
                      {p.status === 'pending' && <Clock size={12} />}
                      {p.status}
                    </span>
                    {p.email === user?.email && p.status === 'pending' && selectedBill.creatorId !== user?.id && (
                      <button className="btn btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); handlePayShare(selectedBill.id); }}>
                        Pay ₹{Number(selectedBill.perPersonAmount).toLocaleString('en-IN')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-xs text-secondary text-center mb-16">
              Created on {new Date(selectedBill.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </div>
            
            <button type="button" className="btn btn-ghost w-full" onClick={() => setSelectedBill(null)}>
              Close Details
            </button>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default SplitBill;
