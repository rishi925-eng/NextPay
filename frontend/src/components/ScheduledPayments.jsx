import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { CalendarClock, Plus, X, Pause, Play, Clock, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import api from '../services/api';
import ModalPortal from './ModalPortal';

const ScheduledPayments = () => {
  const { user } = useSelector((state) => state.auth);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [recipients, setRecipients] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    toEmail: '',
    amount: '',
    description: '',
    frequency: 'monthly',
    startDate: '',
    maxRuns: ''
  });

  useEffect(() => {
    fetchSchedules();
    api.get('/auth/recipients').then(res => {
      if (res.data?.data?.recipients) setRecipients(res.data.data.recipients);
    }).catch(() => {});
  }, []);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const res = await api.get('/scheduled-payments');
      setSchedules(res.data?.data?.schedules || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/scheduled-payments', {
        toEmail: form.toEmail,
        amount: Number(form.amount),
        description: form.description || undefined,
        frequency: form.frequency,
        startDate: form.startDate || undefined,
        maxRuns: form.maxRuns ? Number(form.maxRuns) : undefined
      });
      setSuccess('Scheduled payment created!');
      setForm({ toEmail: '', amount: '', description: '', frequency: 'monthly', startDate: '', maxRuns: '' });
      setShowCreate(false);
      fetchSchedules();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create schedule');
    }
  };

  const handleCancel = async (id, e) => {
    e.stopPropagation(); // Avoid opening details modal
    setError('');
    setSuccess('');
    try {
      await api.post(`/scheduled-payments/${id}/cancel`);
      setSuccess('Schedule cancelled successfully.');
      fetchSchedules();
      if (selectedSchedule?.id === id) {
        setSelectedSchedule(null);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel');
    }
  };

  const freqLabels = { once: 'One-Time', daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };
  const statusColors = {
    active: 'badge-success',
    completed: 'badge-primary',
    cancelled: 'badge-warning',
    failed: 'badge-danger'
  };

  return (
    <div className="fade-in">
      {(error || success) && (
        <div className="mb-16 p-12 rounded-lg text-sm font-medium" style={{
          background: error ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)',
          color: error ? '#dc2626' : '#059669',
          border: `1px solid ${error ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`
        }}>
          {error || success}
        </div>
      )}

      <div className="flex-between items-center mb-24">
        <h2 className="text-xl font-bold flex items-center gap-8">
          <CalendarClock size={22} className="text-primary" />
          Scheduled Payments
        </h2>
        <button className="btn btn-primary flex items-center gap-6" onClick={() => setShowCreate(!showCreate)}>
          <Plus size={18} />
          <span>New Schedule</span>
        </button>
      </div>

      {/* Create Form */}
      {showCreate && (
        <div className="card mb-24 slide-up">
          <h3 className="font-bold text-lg mb-16">Create Scheduled Payment</h3>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Recipient Email</label>
              <input className="input" type="email" placeholder="friend@example.com" value={form.toEmail}
                onChange={(e) => setForm({ ...form, toEmail: e.target.value })} required />
              {recipients.length > 0 && (
                <div className="flex gap-6 flex-wrap mt-8">
                  {recipients.map(r => (
                    <button type="button" key={r.id} className={`amount-preset text-xs ${form.toEmail === r.email ? 'active' : ''}`}
                      onClick={() => setForm({ ...form, toEmail: r.email })} style={{ padding: '4px 10px', borderRadius: '16px' }}>
                      {r.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input type="number" className="input" placeholder="500" value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })} min="1" required />
            </div>

            <div className="form-group">
              <label className="form-label">Description (Optional)</label>
              <input className="input" placeholder="Monthly rent, subscription, etc." value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label">Frequency</label>
              <div className="flex gap-8 flex-wrap">
                {['once', 'daily', 'weekly', 'monthly'].map(f => (
                  <button key={f} type="button"
                    className={`amount-preset ${form.frequency === f ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, frequency: f })}
                    style={{ padding: '8px 16px', borderRadius: '8px' }}>
                    {freqLabels[f]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-12 mt-16">
              <div className="form-group flex-1">
                <label className="form-label">Start Date (Optional)</label>
                <input type="datetime-local" className="input" value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              {form.frequency !== 'once' && (
                <div className="form-group flex-1">
                  <label className="form-label">Max Runs (Optional)</label>
                  <input type="number" className="input" placeholder="∞" value={form.maxRuns} min="1"
                    onChange={(e) => setForm({ ...form, maxRuns: e.target.value })} />
                </div>
              )}
            </div>

            <div className="flex gap-12 mt-16">
              <button type="button" className="btn btn-ghost flex-1" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary flex-1">Create Schedule</button>
            </div>
          </form>
        </div>
      )}

      {/* Schedules List */}
      {loading ? (
        <div className="card">
          <div className="skeleton skeleton-text mb-12" style={{ height: '70px' }}></div>
          <div className="skeleton skeleton-text" style={{ height: '70px' }}></div>
        </div>
      ) : schedules.length === 0 ? (
        <div className="card empty-state py-48">
          <div className="empty-icon"><CalendarClock size={32} /></div>
          <h4 className="empty-title">No Scheduled Payments</h4>
          <p className="empty-desc">Set up automatic recurring payments for rent, subscriptions, and more.</p>
        </div>
      ) : (
        <div className="card">
          {schedules.map(s => (
            <div key={s.id} className="transaction-row items-center" style={{ cursor: 'pointer' }} onClick={(e) => { e.stopPropagation(); setSelectedSchedule(s); }}>
              <div className="transaction-left">
                <div className="transaction-icon" style={{
                  background: s.status === 'failed' ? 'var(--color-danger-light)' : s.status === 'completed' ? 'var(--color-primary-light)' : 'var(--color-success-light)',
                  color: s.status === 'failed' ? 'var(--color-danger)' : s.status === 'completed' ? 'var(--color-primary)' : 'var(--color-success)'
                }}>
                  <Clock size={18} />
                </div>
                <div className="transaction-info">
                  <div className="transaction-description font-bold flex items-center gap-8">
                    <span>{s.description || `Payment to ${s.toEmail}`}</span>
                    {s.failureReason && <AlertTriangle size={14} className="text-danger" title="Click to view error reason" />}
                  </div>
                  <div className="transaction-date flex items-center gap-6">
                    <span>{s.toEmail}</span>
                    <span>•</span>
                    <span className="font-semibold text-primary">{freqLabels[s.frequency]}</span>
                    <span>•</span>
                    <span>Runs: {s.totalRuns}{s.maxRuns ? `/${s.maxRuns}` : ''}</span>
                  </div>
                </div>
              </div>
              <div className="transaction-right flex items-center gap-12">
                <div className="transaction-amount font-bold">₹{Number(s.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                <span className={`badge ${statusColors[s.status] || 'badge-warning'}`}>{s.status.toUpperCase()}</span>
                {s.isActive && (
                  <button className="btn btn-ghost btn-sm text-danger" onClick={(e) => handleCancel(s.id, e)} title="Cancel Schedule">
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Detail / Reason Modal */}
      {selectedSchedule && (
        <ModalPortal>
          <div className="modal card slide-up p-24" style={{ maxWidth: '440px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <div className="flex-between items-center mb-20 border-bottom pb-12">
              <h3 className="font-bold text-lg flex items-center gap-8">
                <Info size={20} className="text-primary" />
                Schedule Details
              </h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedSchedule(null)}><X size={20} /></button>
            </div>

            <div className="flex-col gap-12 mb-20 text-sm">
              <div className="flex-between">
                <span className="text-secondary">Description:</span>
                <span className="font-semibold">{selectedSchedule.description || 'N/A'}</span>
              </div>
              <div className="flex-between">
                <span className="text-secondary">Recipient:</span>
                <span className="font-semibold">{selectedSchedule.toEmail}</span>
              </div>
              <div className="flex-between">
                <span className="text-secondary">Amount:</span>
                <span className="font-semibold text-primary">₹{Number(selectedSchedule.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex-between">
                <span className="text-secondary">Frequency:</span>
                <span className="font-semibold">{freqLabels[selectedSchedule.frequency]}</span>
              </div>
              <div className="flex-between">
                <span className="text-secondary">Total Executed Runs:</span>
                <span className="font-semibold">{selectedSchedule.totalRuns}</span>
              </div>
              <div className="flex-between">
                <span className="text-secondary">Status:</span>
                <span className={`badge ${statusColors[selectedSchedule.status]}`}>{selectedSchedule.status.toUpperCase()}</span>
              </div>

              {selectedSchedule.nextRunAt && selectedSchedule.isActive && (
                <div className="flex-between">
                  <span className="text-secondary">Next Scheduled Run:</span>
                  <span className="font-semibold">{new Date(selectedSchedule.nextRunAt).toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            {/* Detailed Reason / Failure Reason block */}
            {selectedSchedule.failureReason && (
              <div className="p-16 rounded-lg bg-red-50 text-red-600 border border-red-200 mb-20" style={{
                background: 'rgba(239, 68, 68, 0.06)',
                borderColor: 'rgba(239, 68, 68, 0.15)',
                color: '#dc2626'
              }}>
                <h4 className="font-bold mb-4 flex items-center gap-6">
                  <AlertTriangle size={16} />
                  Detailed Deactivation Reason
                </h4>
                <p className="text-xs font-mono" style={{ lineHeight: '1.5' }}>
                  {selectedSchedule.failureReason}
                </p>
              </div>
            )}

            {!selectedSchedule.failureReason && selectedSchedule.status === 'completed' && (
              <div className="p-16 rounded-lg bg-green-50 text-green-600 border border-green-200 mb-20" style={{
                background: 'rgba(16, 185, 129, 0.06)',
                borderColor: 'rgba(16, 185, 129, 0.15)',
                color: '#059669'
              }}>
                <h4 className="font-bold mb-4 flex items-center gap-6">
                  <CheckCircle size={16} />
                  Execution Status
                </h4>
                <p className="text-xs">
                  This recurring payment rule has successfully finished all scheduled execution runs.
                </p>
              </div>
            )}

            <div className="flex gap-12">
              {selectedSchedule.isActive && (
                <button
                  type="button"
                  className="btn btn-danger flex-1"
                  onClick={(e) => handleCancel(selectedSchedule.id, e)}
                >
                  Cancel Schedule
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost flex-1"
                onClick={() => setSelectedSchedule(null)}
              >
                Close
              </button>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default ScheduledPayments;
