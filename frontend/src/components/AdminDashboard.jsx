import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, FileText, TrendingUp, AlertTriangle } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    usersCount: 0,
    transactionsCount: 0,
    totalVolume: 0
  });
  const [flagged, setFlagged] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);

        const [statsRes, flaggedRes] = await Promise.all([
          api.get('/admin/stats').catch(() => null),
          api.get('/admin/flagged').catch(() => null)
        ]);

        if (statsRes?.data?.data) {
          setStats({
            usersCount: statsRes.data.data.usersCount || 0,
            transactionsCount: statsRes.data.data.transactionsCount || 0,
            totalVolume: Number(statsRes.data.data.totalVolume || 0)
          });
        }

        if (flaggedRes?.data?.data) {
          const items = Array.isArray(flaggedRes.data.data) ? flaggedRes.data.data : [];
          setFlagged(items);
        }
      } catch (error) {
        console.error("Failed to load admin data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  if (loading) {
    return (
      <div className="flex-center w-full py-48">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="mb-32">
        <h2 className="text-2xl font-bold">Admin Dashboard</h2>
        <p className="text-secondary">System overview and real-time monitoring</p>
      </div>

      <div className="quick-stats mb-32">
        <div className="quick-stat">
          <div className="quick-stat-header">
            <div className="quick-stat-icon icon-primary">
              <Users size={20} />
            </div>
            <div className="quick-stat-label">Total Users</div>
          </div>
          <div className="quick-stat-value">
            {stats.usersCount.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="quick-stat">
          <div className="quick-stat-header">
            <div className="quick-stat-icon icon-success">
              <FileText size={20} />
            </div>
            <div className="quick-stat-label">Total Transactions</div>
          </div>
          <div className="quick-stat-value">
            {stats.transactionsCount.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="quick-stat">
          <div className="quick-stat-header">
            <div className="quick-stat-icon bg-primary-light text-primary">
              <TrendingUp size={20} />
            </div>
            <div className="quick-stat-label">Total Volume</div>
          </div>
          <div className="quick-stat-value">
            ₹{stats.totalVolume.toLocaleString('en-IN', {minimumFractionDigits: 2})}
          </div>
        </div>

        <div className="quick-stat border-danger">
          <div className="quick-stat-header">
            <div className="quick-stat-icon icon-danger">
              <AlertTriangle size={20} />
            </div>
            <div className="quick-stat-label">Flagged Accounts</div>
          </div>
          <div className="quick-stat-value text-danger">
            {flagged.length}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex-between items-center mb-24 border-bottom pb-16">
          <h3 className="text-xl font-bold">Flagged Activity (Fraud Detection)</h3>
          <span className="badge badge-warning">High Frequency Wallets</span>
        </div>

        <div className="transactions-table-wrapper">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>Wallet ID</th>
                <th>Risk Status</th>
                <th>Recent Transactions Count</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {flagged.length > 0 ? flagged.map((f, idx) => (
                <tr key={idx}>
                  <td>
                    <div className="font-semibold">{f.fromWalletId || 'Unknown Wallet'}</div>
                  </td>
                  <td>
                    <span className="badge badge-danger">
                      High Activity (&gt;5 txns in 5m)
                    </span>
                  </td>
                  <td className="font-bold">{f._count?.id || f.count || 0}</td>
                  <td className="text-right">
                    <button className="btn btn-secondary btn-sm">Review Wallet</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="text-center py-24 text-secondary">
                    No suspicious rapid activity flagged at this moment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
