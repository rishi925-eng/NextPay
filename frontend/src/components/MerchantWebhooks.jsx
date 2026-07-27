import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link2, Plus, X, Globe, Eye, EyeOff, ShieldAlert, List, RefreshCw } from 'lucide-react';
import api from '../services/api';
import ModalPortal from './ModalPortal';

const MerchantWebhooks = () => {
  const { user } = useSelector((state) => state.auth);
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showSecretId, setShowSecretId] = useState(null);
  const [selectedWebhook, setSelectedWebhook] = useState(null);
  const [webhookLogs, setWebhookLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const [form, setForm] = useState({
    url: '',
    events: ['transfer.success']
  });

  const availableEvents = [
    { id: 'transfer.success', label: 'Transfer Successful' },
    { id: 'topup.success', label: 'Top-Up Successful' },
    { id: 'withdrawal.success', label: 'Withdrawal Successful' }
  ];

  useEffect(() => {
    fetchWebhooks();
  }, []);

  const fetchWebhooks = async () => {
    try {
      setLoading(true);
      const res = await api.get('/webhooks');
      setWebhooks(res.data?.data?.webhooks || []);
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
    if (!form.url.startsWith('http://') && !form.url.startsWith('https://')) {
      setError('Webhook URL must start with http:// or https://');
      return;
    }

    try {
      await api.post('/webhooks', {
        url: form.url,
        events: form.events
      });
      setSuccess('Webhook endpoint registered successfully!');
      setForm({ url: '', events: ['transfer.success'] });
      setShowCreate(false);
      fetchWebhooks();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to register webhook');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this webhook endpoint?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/webhooks/${id}`);
      setSuccess('Webhook endpoint deleted');
      if (selectedWebhook?.id === id) setSelectedWebhook(null);
      fetchWebhooks();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete webhook');
    }
  };

  const handleToggleEvent = (eventId) => {
    const updated = form.events.includes(eventId)
      ? form.events.filter(e => e !== eventId)
      : [...form.events, eventId];
    setForm({ ...form, events: updated });
  };

  const fetchLogs = async (webhook) => {
    setSelectedWebhook(webhook);
    setLogsLoading(true);
    try {
      const res = await api.get(`/webhooks/${webhook.id}/logs`);
      setWebhookLogs(res.data?.data?.logs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLogsLoading(false);
    }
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
          <Globe size={22} className="text-primary" />
          Merchant Webhooks
        </h2>
        <button className="btn btn-primary flex items-center gap-6" onClick={() => setShowCreate(!showCreate)}>
          <Plus size={18} />
          <span>Add Webhook</span>
        </button>
      </div>

      {/* Register Webhook Form */}
      {showCreate && (
        <div className="card mb-24 slide-up">
          <h3 className="font-bold text-lg mb-16">Register New Webhook Endpoint</h3>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Endpoint URL</label>
              <input
                type="url"
                className="input"
                placeholder="https://api.yourdomain.com/webhooks"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                required
              />
              <p className="text-xs text-secondary mt-4">
                HTTP POST requests with JSON payload will be sent to this URL.
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">Subscribe Events</label>
              <div className="flex-col gap-8">
                {availableEvents.map(evt => (
                  <label key={evt.id} className="flex items-center gap-10 cursor-pointer p-8 rounded hover:bg-bg-secondary" style={{ background: 'var(--color-bg-secondary)' }}>
                    <input
                      type="checkbox"
                      checked={form.events.includes(evt.id)}
                      onChange={() => handleToggleEvent(evt.id)}
                    />
                    <div>
                      <div className="text-sm font-semibold">{evt.label}</div>
                      <div className="text-xs text-secondary">{evt.id}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-12 mt-16">
              <button type="button" className="btn btn-ghost flex-1" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary flex-1" disabled={form.events.length === 0}>
                Register Endpoint
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Webhooks List */}
      {loading ? (
        <div className="card">
          <div className="skeleton skeleton-text mb-12" style={{ height: '70px' }}></div>
          <div className="skeleton skeleton-text" style={{ height: '70px' }}></div>
        </div>
      ) : webhooks.length === 0 ? (
        <div className="card empty-state py-48">
          <div className="empty-icon"><Link2 size={32} /></div>
          <h4 className="empty-title">No Registered Webhooks</h4>
          <p className="empty-desc">Register webhook endpoints to receive real-time HTTP POST alerts for transaction events.</p>
        </div>
      ) : (
        <div className="card">
          {webhooks.map(wh => (
            <div key={wh.id} className="transaction-row items-center">
              <div className="transaction-left">
                <div className="transaction-icon credit" style={{ background: 'var(--color-primary-light)' }}>
                  <Globe size={18} className="text-primary" />
                </div>
                <div className="transaction-info">
                  <div className="transaction-description font-bold">{wh.url}</div>
                  <div className="transaction-date flex items-center gap-8 flex-wrap">
                    <span className="font-mono text-xs bg-bg-secondary px-8 py-2 rounded">
                      Events: {wh.events}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-4 text-xs text-secondary font-mono">
                      Secret: {showSecretId === wh.id ? wh.secret : '••••••••••••••••••••••••••••'}
                      <button type="button" className="btn btn-ghost btn-xs p-2" onClick={() => setShowSecretId(showSecretId === wh.id ? null : wh.id)}>
                        {showSecretId === wh.id ? <EyeOff size={12} /> : <Eye size={12} />}
                      </button>
                    </span>
                  </div>
                </div>
              </div>
              <div className="transaction-right flex items-center gap-12">
                <button className="btn btn-secondary btn-sm flex items-center gap-4" onClick={() => fetchLogs(wh)}>
                  <List size={14} /> Logs
                </button>
                <button className="btn btn-ghost btn-sm text-danger" onClick={() => handleDelete(wh.id)} title="Delete Webhook">
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Webhook Logs Modal */}
      {selectedWebhook && (
        <ModalPortal>
          <div className="modal card slide-up p-24" style={{ maxWidth: '600px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <div className="flex-between items-center mb-20">
              <div>
                <h3 className="font-bold text-lg">Webhook Delivery Logs</h3>
                <p className="text-xs text-secondary truncate" style={{ maxWidth: '400px' }}>{selectedWebhook.url}</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedWebhook(null)}><X size={20} /></button>
            </div>

            <div className="flex justify-end mb-12">
              <button className="btn btn-ghost btn-sm flex items-center gap-4 text-primary" onClick={() => fetchLogs(selectedWebhook)} disabled={logsLoading}>
                <RefreshCw size={14} className={logsLoading ? 'animate-spin' : ''} /> Refresh
              </button>
            </div>

            <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
              {logsLoading ? (
                <div className="text-center py-24"><div className="spinner mx-auto"></div></div>
              ) : webhookLogs.length === 0 ? (
                <div className="text-center text-secondary py-24">No delivery attempts logged yet. Try triggering a transaction!</div>
              ) : (
                <div className="flex-col gap-10">
                  {webhookLogs.map(log => (
                    <div key={log.id} className="p-12 rounded-lg border" style={{ background: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
                      <div className="flex-between items-center mb-8">
                        <div className="flex items-center gap-8">
                          <span className={`badge ${log.success ? 'badge-success' : 'badge-danger'}`}>
                            HTTP {log.statusCode || 'Failed'}
                          </span>
                          <span className="font-mono text-xs font-bold text-primary">{log.event}</span>
                        </div>
                        <span className="text-xs text-secondary">{new Date(log.createdAt).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="mt-8 font-mono text-xs text-secondary bg-white dark:bg-bg p-8 rounded border overflow-x-auto" style={{ maxHeight: '100px' }}>
                        <strong>Payload:</strong> {log.payload}
                      </div>
                      <div className="mt-4 font-mono text-xs text-secondary bg-white dark:bg-bg p-8 rounded border overflow-x-auto" style={{ maxHeight: '60px' }}>
                        <strong>Response:</strong> {log.response || '(No response)'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default MerchantWebhooks;
