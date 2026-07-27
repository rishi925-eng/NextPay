import React, { useEffect, useState } from 'react';
import { Mail, RefreshCw, ChevronRight, Inbox } from 'lucide-react';
import api from '../services/api';

const EmailLogs = () => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/email-log');
      setEmails(res.data?.data?.emails || []);
    } catch (err) {
      console.error('Failed to fetch email logs', err);
    } finally {
      setLoading(false);
    }
  };

  const getEmailBadgeColor = (type) => {
    switch (type) {
      case 'transfer': return '#3b82f6';
      case 'topup': return '#10b981';
      case 'withdrawal': return '#f59e0b';
      case 'split_bill': return '#8b5cf6';
      default: return '#6366f1';
    }
  };

  return (
    <div className="fade-in">
      <div className="flex-between items-center mb-24">
        <h2 className="text-xl font-bold flex items-center gap-8">
          <Mail size={22} className="text-primary" />
          Simulated Email Notifications Inbox
        </h2>
        <button className="btn btn-secondary flex items-center gap-6" onClick={fetchLogs} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Logs</span>
        </button>
      </div>

      <p className="text-sm text-secondary mb-20">
        This is a developer-friendly simulated inbox. It lists all transactional emails sent by the NextPay platform (SMTP sandbox mode).
      </p>

      {loading ? (
        <div className="card">
          <div className="skeleton skeleton-text mb-12" style={{ height: '60px' }}></div>
          <div className="skeleton skeleton-text mb-12" style={{ height: '60px' }}></div>
          <div className="skeleton skeleton-text" style={{ height: '60px' }}></div>
        </div>
      ) : emails.length === 0 ? (
        <div className="card empty-state py-48">
          <div className="empty-icon"><Inbox size={32} /></div>
          <h4 className="empty-title">Inbox is Empty</h4>
          <p className="empty-desc">No email alerts have been dispatched yet. Perform topups, withdrawals, or transfers to trigger alerts!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-24" style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 768 ? '1fr 1.5fr' : '1fr', gap: '24px' }}>
          {/* List */}
          <div className="card" style={{ maxHeight: '500px', overflowY: 'auto', padding: '16px' }}>
            <div className="flex-col gap-8">
              {emails.map(email => (
                <div
                  key={email.id}
                  className="p-12 rounded-lg cursor-pointer border hover:border-primary transition"
                  style={{
                    background: selectedEmail?.id === email.id ? 'var(--color-primary-light)' : 'var(--color-bg-secondary)',
                    borderColor: selectedEmail?.id === email.id ? 'var(--color-primary)' : 'var(--color-border)',
                  }}
                  onClick={() => setSelectedEmail(email)}
                >
                  <div className="flex-between items-center mb-6">
                    <span className="badge text-xs" style={{ background: `${getEmailBadgeColor(email.type)}15`, color: getEmailBadgeColor(email.type) }}>
                      {email.type.toUpperCase()}
                    </span>
                    <span className="text-xs text-tertiary">{new Date(email.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="text-sm font-bold text-text truncate mb-4">{email.subject}</div>
                  <div className="text-xs text-secondary truncate">To: {email.to}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Reader Panel */}
          <div className="card">
            {selectedEmail ? (
              <div className="fade-in">
                <div className="border-bottom pb-16 mb-16">
                  <div className="text-xs text-secondary mb-4">
                    <strong>Sent Time:</strong> {new Date(selectedEmail.sentAt).toLocaleString('en-IN')}
                  </div>
                  <div className="text-sm font-semibold text-text mb-4">
                    <strong>To:</strong> {selectedEmail.to}
                  </div>
                  <h3 className="text-lg font-bold text-primary">{selectedEmail.subject}</h3>
                </div>
                
                {/* Simulated Email Envelope */}
                <div className="border p-24 rounded-lg bg-white dark:bg-bg shadow-inner font-sans text-sm text-text" style={{ borderColor: 'var(--color-border)', minHeight: '200px' }}>
                  <div className="flex items-center gap-10 mb-20 border-bottom pb-12">
                    <img src="/logo.png" alt="NextPay Logo" style={{ height: '24px', width: 'auto', objectFit: 'contain' }} />
                    <span className="font-bold text-primary text-base">NextPay Security Alert</span>
                  </div>
                  <p style={{ lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{selectedEmail.body}</p>
                  <div className="mt-32 pt-16 border-top text-xs text-secondary">
                    This email was automatically dispatched by NextPay digital core infrastructure. If you did not recognize this transaction, please change your Transaction Security PIN immediately.
                  </div>
                </div>
              </div>
            ) : (
              <div className="empty-state py-48 text-center text-secondary">
                <Mail size={32} className="mx-auto mb-12 opacity-50" />
                Select an email from the left sidebar to preview the transactional alert envelope.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailLogs;
