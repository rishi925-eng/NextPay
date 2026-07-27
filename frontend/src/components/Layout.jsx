import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  LayoutDashboard, Send, PlusCircle, ArrowDownCircle, 
  History, Shield, Sun, Moon, LogOut, Menu, X, Users, CalendarClock, Globe, ShieldCheck, Mail 
} from 'lucide-react';
import { logout } from '../redux/authSlice';
import { RATES } from '../utils/currency';

const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('nextpay_theme') || 'light');
  const [currency, setCurrency] = useState(localStorage.getItem('nextpay_currency') || 'INR');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('nextpay_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const handleCurrencyChange = (e) => {
    const val = e.target.value;
    setCurrency(val);
    localStorage.setItem('nextpay_currency', val);
    // Dispatch a custom event to notify all components to re-render with the new currency display
    window.dispatchEvent(new Event('currencyChange'));
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard /> },
    { name: 'Send Money', path: '/transfer', icon: <Send /> },
    { name: 'Split Bill', path: '/split-bills', icon: <Users /> },
    { name: 'Scheduled Payments', path: '/scheduled-payments', icon: <CalendarClock /> },
    { name: 'Merchant Webhooks', path: '/webhooks', icon: <Globe /> },
    { name: 'Add Money', path: '/add-money', icon: <PlusCircle /> },
    { name: 'Withdraw', path: '/withdraw', icon: <ArrowDownCircle /> },
    { name: 'Transactions', path: '/transactions', icon: <History /> },
    { name: 'Transaction PIN', path: '/security', icon: <ShieldCheck /> },
    { name: 'Simulated Emails', path: '/email-log', icon: <Mail /> }
  ];

  if (user?.role === 'admin') {
    navLinks.push({ name: 'Admin Dashboard', path: '/admin', icon: <Shield /> });
  }

  const getPageTitle = () => {
    const link = navLinks.find(l => l.path === location.pathname);
    return link ? link.name : 'NextPay';
  };

  return (
    <div className="app-layout">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="modal-overlay" 
          onClick={() => setSidebarOpen(false)}
          style={{ zIndex: 90 }}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} style={{ display: 'flex', flexDirection: 'column' }}>
        <Link to="/dashboard" className="sidebar-logo" onClick={() => setSidebarOpen(false)}>
          <img src="/logo.png" alt="NextPay Logo" style={{ height: '32px', width: 'auto', borderRadius: '6px', objectFit: 'contain' }} />
          <span>NextPay</span>
        </Link>

        <nav className="sidebar-nav" style={{ flex: 1, overflowY: 'auto' }}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {link.icon}
              <span>{link.name}</span>
            </Link>
          ))}
        </nav>

        {user && (
          <div className="sidebar-user-footer" style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px', marginTop: 'auto' }}>
            <div className="flex items-center justify-between gap-8 mb-12">
              <div className="flex items-center gap-10 overflow-hidden">
                <div className="avatar" style={{ minWidth: '36px', height: '36px', borderRadius: '50%', background: 'var(--color-primary-light)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div className="user-info overflow-hidden">
                  <div className="user-name font-semibold text-sm truncate">{user.name}</div>
                  <div className="user-email text-xs text-secondary truncate">{user.email}</div>
                </div>
              </div>
            </div>

            <button 
              className="btn btn-danger w-full btn-sm flex items-center justify-center gap-8" 
              onClick={handleLogout}
              style={{ borderRadius: '8px', padding: '8px 12px' }}
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-bar flex justify-between items-center mb-32 flex-wrap gap-12">
          <div className="flex items-center gap-16">
            <button className="mobile-menu-btn" onClick={toggleSidebar} aria-label="Toggle sidebar">
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="page-greeting text-xl font-bold">{getPageTitle()}</h1>
          </div>
          
          <div className="top-bar-actions flex items-center gap-12">
            {/* Multi-Currency Dropdown */}
            <div className="flex items-center gap-6" style={{ marginRight: '8px' }}>
              <span className="text-xs text-secondary font-medium">Display:</span>
              <select 
                value={currency} 
                onChange={handleCurrencyChange}
                className="input text-xs font-semibold"
                style={{ padding: '6px 12px', width: 'auto', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '8px', cursor: 'pointer' }}
              >
                {Object.keys(RATES).map(code => (
                  <option key={code} value={code}>
                    {RATES[code].symbol} {code}
                  </option>
                ))}
              </select>
            </div>

            <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme" title="Toggle Light/Dark Theme">
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            
            <button 
              className="btn btn-danger btn-sm flex items-center gap-6" 
              onClick={handleLogout}
              style={{ padding: '8px 16px', borderRadius: '8px', fontWeight: 600 }}
              title="Logout from account"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <div className="content-area">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
