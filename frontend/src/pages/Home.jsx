import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  ArrowUpRight, ArrowDownRight, FileText, PlusCircle, Send, 
  ArrowDownCircle, QrCode, Download, TrendingUp, TrendingDown,
  CalendarClock, Wallet, Activity, Users, Clock, BarChart3, ScanLine
} from 'lucide-react';
import { fetchBalance, fetchTransactions, updateBalance } from '../redux/walletSlice';
import { getSocket } from '../services/socket';
import { generateReceiptPDF } from '../utils/pdfReceipt';
import QRCodeModal from '../components/QRCodeModal';
import QRScannerModal from '../components/QRScannerModal';
import { formatCurrency } from '../utils/currency';
import api from '../services/api';

const Home = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { balance, transactions, loading } = useSelector((state) => state.wallet);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [currencyCode, setCurrencyCode] = useState(localStorage.getItem('nextpay_currency') || 'INR');
  const [dashStats, setDashStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const fetchDashboardStats = useCallback(async () => {
    try {
      const res = await api.get('/wallet/dashboard-stats');
      if (res.data?.data) {
        setDashStats(res.data.data);
      }
    } catch (err) {
      console.error('Dashboard stats error:', err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    dispatch(fetchBalance());
    dispatch(fetchTransactions({ page: 1, limit: 5 }));
    fetchDashboardStats();

    const socket = getSocket();
    if (socket) {
      socket.on('balanceUpdate', (data) => {
        dispatch(updateBalance(data.balance));
        dispatch(fetchTransactions({ page: 1, limit: 5 }));
        // Re-fetch dashboard stats on balance update for real-time
        fetchDashboardStats();
      });
    }

    const handleCurrencyChange = () => {
      setCurrencyCode(localStorage.getItem('nextpay_currency') || 'INR');
    };

    window.addEventListener('currencyChange', handleCurrencyChange);

    return () => {
      if (socket) {
        socket.off('balanceUpdate');
      }
      window.removeEventListener('currencyChange', handleCurrencyChange);
    };
  }, [dispatch, fetchDashboardStats]);

  const getTransactionDirection = (tx) => {
    if (tx.type === 'topup') return 'credit';
    if (tx.type === 'withdrawal') return 'debit';
    if (tx.type === 'transfer') {
      if (tx.toWallet?.user?.email === user?.email) return 'credit';
      return 'debit';
    }
    return 'debit';
  };

  const getTransactionLabel = (tx) => {
    const dir = getTransactionDirection(tx);
    if (tx.type === 'topup') return 'Wallet Top-Up';
    if (tx.type === 'withdrawal') return 'Bank Withdrawal';
    if (tx.type === 'transfer') {
      if (dir === 'credit') return `Received from ${tx.fromWallet?.user?.name || 'Someone'}`;
      return `Sent to ${tx.toWallet?.user?.name || 'Someone'}`;
    }
    return tx.description || tx.type;
  };

  // Mini bar chart data
  const chartData = dashStats?.dailyBreakdown || [];
  const maxChartVal = Math.max(1, ...chartData.map(d => Math.max(d.moneyIn, d.moneyOut)));

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const currentMonth = monthNames[new Date().getMonth()];

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="mb-24 flex-between items-center flex-wrap gap-16">
        <div>
          <h2 className="text-2xl font-bold">Welcome, {user?.name}! 👋</h2>
          <p className="text-secondary text-sm">Real-time overview of your NextPay wallet</p>
        </div>
        <button className="btn btn-secondary flex items-center gap-8" onClick={() => setShowQRModal(true)}>
          <QrCode size={18} />
          <span>My QR Code</span>
        </button>
      </div>

      {/* Balance Card */}
      <div className="balance-card">
        <div className="balance-label">
          <Wallet size={16} style={{display:'inline', verticalAlign:'middle', marginRight:'6px'}} />
          Your Balance
        </div>
        <div className="balance-amount">
          {loading && !balance ? '...' : formatCurrency(balance, currencyCode)}
        </div>
        <div className="balance-actions">
          <Link to="/add-money" className="balance-btn">
            <PlusCircle size={20} /> Add Money
          </Link>
          <Link to="/transfer" className="balance-btn">
            <Send size={20} /> Send Money
          </Link>
          <button className="balance-btn" onClick={() => setShowScannerModal(true)}>
            <ScanLine size={20} /> Scan & Pay
          </button>
          <Link to="/withdraw" className="balance-btn">
            <ArrowDownCircle size={20} /> Withdraw
          </Link>
        </div>
      </div>

      {/* Stats Cards - This Month Real Data */}
      <div className="quick-stats">
        <div className="quick-stat">
          <div className="quick-stat-header">
            <div className="quick-stat-icon icon-success">
              <TrendingUp size={20} />
            </div>
            <div className="quick-stat-label">{currentMonth} Income</div>
          </div>
          <div className="quick-stat-value text-success">
            {statsLoading ? <div className="skeleton" style={{height:'24px',width:'80px',borderRadius:'6px'}}></div>
              : `+${formatCurrency(dashStats?.thisMonth?.moneyIn || 0, currencyCode)}`}
          </div>
          <div className="text-xs text-secondary mt-4">
            {statsLoading ? '' : `${dashStats?.thisMonth?.creditCount || 0} transactions`}
          </div>
        </div>

        <div className="quick-stat">
          <div className="quick-stat-header">
            <div className="quick-stat-icon icon-danger">
              <TrendingDown size={20} />
            </div>
            <div className="quick-stat-label">{currentMonth} Spent</div>
          </div>
          <div className="quick-stat-value text-danger">
            {statsLoading ? <div className="skeleton" style={{height:'24px',width:'80px',borderRadius:'6px'}}></div>
              : `-${formatCurrency(dashStats?.thisMonth?.moneyOut || 0, currencyCode)}`}
          </div>
          <div className="text-xs text-secondary mt-4">
            {statsLoading ? '' : `${dashStats?.thisMonth?.debitCount || 0} transactions`}
          </div>
        </div>

        <div className="quick-stat">
          <div className="quick-stat-header">
            <div className="quick-stat-icon icon-primary">
              <Activity size={20} />
            </div>
            <div className="quick-stat-label">Total Transactions</div>
          </div>
          <div className="quick-stat-value">
            {statsLoading ? <div className="skeleton" style={{height:'24px',width:'50px',borderRadius:'6px'}}></div>
              : (dashStats?.allTime?.totalTransactions || 0)}
          </div>
          <div className="text-xs text-secondary mt-4">
            {statsLoading ? '' : `${dashStats?.thisMonth?.totalTransactions || 0} this month`}
          </div>
        </div>
      </div>

      {/* 7-Day Activity Chart + Quick Actions */}
      <div className="dashboard-insights-grid">
        {/* Mini Activity Chart */}
        <div className="card" style={{padding:'20px'}}>
          <div className="flex-between items-center mb-16">
            <h4 className="font-bold flex items-center gap-6 text-sm">
              <BarChart3 size={16} className="text-primary" />
              7-Day Activity
            </h4>
            <div className="flex items-center gap-12 text-xs">
              <span className="flex items-center gap-4"><span style={{width:'8px',height:'8px',borderRadius:'2px',background:'var(--color-success)',display:'inline-block'}}></span> In</span>
              <span className="flex items-center gap-4"><span style={{width:'8px',height:'8px',borderRadius:'2px',background:'var(--color-danger)',display:'inline-block'}}></span> Out</span>
            </div>
          </div>
          {statsLoading ? (
            <div className="skeleton" style={{height:'120px',borderRadius:'8px'}}></div>
          ) : (
            <div style={{display:'flex', alignItems:'flex-end', gap:'6px', height:'120px', paddingTop:'8px'}}>
              {chartData.map((day, idx) => {
                const inH = Math.max(2, (day.moneyIn / maxChartVal) * 100);
                const outH = Math.max(2, (day.moneyOut / maxChartVal) * 100);
                return (
                  <div key={idx} style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:'2px', height:'100%', justifyContent:'flex-end'}}>
                    <div style={{display:'flex', gap:'2px', alignItems:'flex-end', height:'100%'}}>
                      <div
                        style={{width:'12px', height:`${inH}%`, background:'var(--color-success)', borderRadius:'3px 3px 0 0', transition:'height 0.5s ease', minHeight:'2px'}}
                        title={`In: ₹${day.moneyIn.toLocaleString('en-IN')}`}
                      ></div>
                      <div
                        style={{width:'12px', height:`${outH}%`, background:'var(--color-danger)', borderRadius:'3px 3px 0 0', transition:'height 0.5s ease', minHeight:'2px'}}
                        title={`Out: ₹${day.moneyOut.toLocaleString('en-IN')}`}
                      ></div>
                    </div>
                    <div className="text-xs text-secondary" style={{fontSize:'10px', marginTop:'4px'}}>{day.label}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Insights */}
        <div className="card" style={{padding:'20px'}}>
          <h4 className="font-bold flex items-center gap-6 text-sm mb-16">
            <FileText size={16} className="text-primary" />
            Quick Insights
          </h4>
          <div className="flex-col gap-12">
            <div className="flex-between items-center p-12 rounded-lg" style={{background:'var(--color-bg-secondary)'}}>
              <div className="flex items-center gap-8">
                <div className="flex-center" style={{width:'32px',height:'32px',borderRadius:'8px',background:'rgba(79,70,229,0.1)'}}>
                  <Wallet size={16} className="text-primary" />
                </div>
                <div>
                  <div className="text-xs text-secondary">All-Time Income</div>
                  <div className="font-bold text-sm text-success">
                    {statsLoading ? '...' : `+${formatCurrency(dashStats?.allTime?.moneyIn || 0, currencyCode)}`}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-between items-center p-12 rounded-lg" style={{background:'var(--color-bg-secondary)'}}>
              <div className="flex items-center gap-8">
                <div className="flex-center" style={{width:'32px',height:'32px',borderRadius:'8px',background:'rgba(239,68,68,0.1)'}}>
                  <ArrowDownRight size={16} className="text-danger" />
                </div>
                <div>
                  <div className="text-xs text-secondary">All-Time Spent</div>
                  <div className="font-bold text-sm text-danger">
                    {statsLoading ? '...' : `-${formatCurrency(dashStats?.allTime?.moneyOut || 0, currencyCode)}`}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-8">
              <Link to="/scheduled-payments" className="flex-between items-center p-12 rounded-lg flex-1" style={{background:'var(--color-bg-secondary)', textDecoration:'none', color:'inherit'}}>
                <div className="flex items-center gap-8">
                  <CalendarClock size={16} className="text-primary" />
                  <div>
                    <div className="text-xs text-secondary">Schedules</div>
                    <div className="font-bold text-sm">{statsLoading ? '...' : (dashStats?.activeSchedules || 0)} Active</div>
                  </div>
                </div>
              </Link>
              <Link to="/split-bills" className="flex-between items-center p-12 rounded-lg flex-1" style={{background:'var(--color-bg-secondary)', textDecoration:'none', color:'inherit'}}>
                <div className="flex items-center gap-8">
                  <Users size={16} className="text-primary" />
                  <div>
                    <div className="text-xs text-secondary">Split Bills</div>
                    <div className="font-bold text-sm">
                      {statsLoading ? '...' : (dashStats?.pendingSplits || 0)} Pending
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="recent-transactions">
        <div className="recent-transactions-header">
          <h3 className="recent-transactions-title">Recent Transactions</h3>
          <Link to="/transactions" className="view-all-link">View All →</Link>
        </div>
        
        {loading && transactions.length === 0 ? (
          <div className="p-24">
            <div className="skeleton skeleton-text mb-16" style={{height: '60px'}}></div>
            <div className="skeleton skeleton-text mb-16" style={{height: '60px'}}></div>
            <div className="skeleton skeleton-text" style={{height: '60px'}}></div>
          </div>
        ) : transactions.length > 0 ? (
          <div className="transaction-list">
            {transactions.map((tx) => {
              const dir = getTransactionDirection(tx);
              const label = getTransactionLabel(tx);
              return (
                <div key={tx.id} className="transaction-row items-center justify-between">
                  <div className="transaction-left">
                    <div className={`transaction-icon ${dir}`}>
                      {dir === 'credit' ? <ArrowUpRight size={24} /> : <ArrowDownRight size={24} />}
                    </div>
                    <div className="transaction-info">
                      <div className="transaction-description">{label}</div>
                      <div className="transaction-date flex items-center gap-6">
                        <Clock size={12} />
                        <span>
                          {new Date(tx.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}
                          {' • '}
                          {new Date(tx.createdAt).toLocaleTimeString('en-IN', {hour: '2-digit', minute:'2-digit'})}
                        </span>
                        {tx.description && tx.type === 'transfer' && (
                          <span className="text-xs italic" style={{opacity:0.7}}>— {tx.description}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="transaction-right flex items-center gap-16">
                    <div className={`transaction-amount ${dir}`}>
                      {dir === 'credit' ? '+' : '-'}{formatCurrency(tx.amount, currencyCode)}
                    </div>
                    <button 
                      className="btn btn-ghost btn-sm p-4 text-secondary hover:text-primary" 
                      onClick={() => generateReceiptPDF(tx, user)}
                      title="Download PDF Receipt"
                    >
                      <Download size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon"><FileText size={32} /></div>
            <h4 className="empty-title">No transactions yet</h4>
            <p className="empty-desc">Make your first transfer or add money to your wallet to see activity here.</p>
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      {showQRModal && (
        <QRCodeModal user={user} onClose={() => setShowQRModal(false)} />
      )}

      {/* QR Scanner Modal — Scan & Pay */}
      {showScannerModal && (
        <QRScannerModal
          onClose={() => setShowScannerModal(false)}
          onScan={(email) => {
            setShowScannerModal(false);
            // Navigate to transfer page with pre-filled email via state
            navigate('/transfer', { state: { prefillEmail: email } });
          }}
        />
      )}
    </div>
  );
};

export default Home;
