import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTransactions } from '../redux/walletSlice';
import { FileText, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { generateReceiptPDF } from '../utils/pdfReceipt';
import { formatCurrency } from '../utils/currency';

const TransactionHistory = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { transactions, totalPages, currentPage, loading } = useSelector((state) => state.wallet);
  
  const [filter, setFilter] = useState('all');
  const [currencyCode, setCurrencyCode] = useState(localStorage.getItem('nextpay_currency') || 'INR');
  
  useEffect(() => {
    dispatch(fetchTransactions({ page: 1, limit: 10, type: filter }));

    const handleCurrencyChange = () => {
      setCurrencyCode(localStorage.getItem('nextpay_currency') || 'INR');
    };
    window.addEventListener('currencyChange', handleCurrencyChange);

    return () => {
      window.removeEventListener('currencyChange', handleCurrencyChange);
    };
  }, [dispatch, filter]);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      dispatch(fetchTransactions({ page, limit: 10, type: filter }));
    }
  };

  const filters = [
    { id: 'all', label: 'All Transactions' },
    { id: 'transfer', label: 'Transfers' },
    { id: 'topup', label: 'Top-ups' },
    { id: 'withdrawal', label: 'Withdrawals' }
  ];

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
    if (tx.description) return tx.description;
    if (tx.type === 'topup') return 'Added Money';
    if (tx.type === 'withdrawal') return 'Withdrawal to Bank';
    if (tx.type === 'transfer') {
      if (dir === 'credit') return `Received from ${tx.fromWallet?.user?.name || 'User'}`;
      return `Transfer to ${tx.toWallet?.user?.name || 'User'}`;
    }
    return tx.type;
  };

  return (
    <div className="fade-in">
      <div className="card">
        <div className="flex-between items-center mb-24">
          <h2 className="text-xl font-bold">Transaction History</h2>
        </div>

        <div className="filter-bar">
          {filters.map(f => (
            <button
              key={f.id}
              className={`filter-btn ${filter === f.id ? 'active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="transactions-table-wrapper">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th className="text-right">Amount</th>
                <th className="text-right">Status</th>
                <th className="text-right">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td><div className="skeleton skeleton-text" style={{width: '80px', marginBottom: 0}}></div></td>
                    <td><div className="skeleton skeleton-text" style={{width: '60px', marginBottom: 0}}></div></td>
                    <td><div className="skeleton skeleton-text" style={{width: '150px', marginBottom: 0}}></div></td>
                    <td className="text-right"><div className="skeleton skeleton-text" style={{width: '60px', marginBottom: 0, marginLeft: 'auto'}}></div></td>
                    <td className="text-right"><div className="skeleton skeleton-text" style={{width: '60px', marginBottom: 0, marginLeft: 'auto'}}></div></td>
                    <td className="text-right"><div className="skeleton skeleton-text" style={{width: '30px', marginBottom: 0, marginLeft: 'auto'}}></div></td>
                  </tr>
                ))
              ) : transactions.length > 0 ? (
                transactions.map((tx) => {
                  const dir = getTransactionDirection(tx);
                  const label = getTransactionLabel(tx);
                  return (
                    <tr key={tx.id}>
                      <td>
                        <div className="font-medium">{new Date(tx.createdAt).toLocaleDateString()}</div>
                        <div className="text-xs text-tertiary">{new Date(tx.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>
                      </td>
                      <td>
                        <span className={`badge ${dir === 'credit' ? 'badge-success' : 'badge-danger'}`}>
                          {tx.type.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <div className="font-medium text-text">{label}</div>
                      </td>
                      <td className="text-right">
                        <div className={`font-bold font-feature-settings 'tnum' ${dir === 'credit' ? 'text-success' : 'text-text'}`}>
                          {dir === 'credit' ? '+' : '-'}{formatCurrency(tx.amount, currencyCode)}
                        </div>
                      </td>
                      <td className="text-right">
                        <span className={`badge ${tx.status === 'success' ? 'badge-success' : tx.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="text-right">
                        <button 
                          className="btn btn-ghost btn-sm p-4 text-secondary hover:text-primary" 
                          onClick={() => generateReceiptPDF(tx, user)}
                          title="Download PDF Receipt"
                        >
                          <Download size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="empty-state py-48">
                      <div className="empty-icon"><FileText size={32} /></div>
                      <h4 className="empty-title">No transactions found</h4>
                      <p className="empty-desc">Try changing your filters or make a new transaction.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {!loading && totalPages > 1 && (
          <div className="pagination">
            <button 
              className="page-btn" 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft size={18} />
            </button>
            
            <div className="text-sm font-medium mx-8">
              Page {currentPage} of {totalPages}
            </div>
            
            <button 
              className="page-btn" 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;
