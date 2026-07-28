import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  LayoutDashboard, Send, PlusCircle, ArrowDownCircle, 
  History, Shield, Sun, Moon, LogOut, Menu, X, Users, 
  CalendarClock, Globe, ShieldCheck, Mail, QrCode, Settings,
  ChevronRight, ScanLine
} from 'lucide-react';
import { logout } from '../redux/authSlice';
import { RATES } from '../utils/currency';
import QRScannerModal from './QRScannerModal';

const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('nextpay_theme') || 'light');
  const [currency, setCurrency] = useState(localStorage.getItem('nextpay_currency') || 'INR');
  const [showScanner, setShowScanner] = useState(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('nextpay_theme', theme);
  }, [theme]);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const handleCurrencyChange = (e) => {
    const val = e.target.value;
    setCurrency(val);
    localStorage.setItem('nextpay_currency', val);
    window.dispatchEvent(new Event('currencyChange'));
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const mainNavLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Send Money', path: '/transfer', icon: <Send size={20} /> },
    { name: 'Add Money', path: '/add-money', icon: <PlusCircle size={20} /> },
    { name: 'Withdraw', path: '/withdraw', icon: <ArrowDownCircle size={20} /> },
    { name: 'Transactions', path: '/transactions', icon: <History size={20} /> },
  ];

  const moreNavLinks = [
    { name: 'Split Bill', path: '/split-bills', icon: <Users size={20} /> },
    { name: 'Scheduled', path: '/scheduled-payments', icon: <CalendarClock size={20} /> },
    { name: 'Webhooks', path: '/webhooks', icon: <Globe size={20} /> },
    { name: 'Security PIN', path: '/security', icon: <ShieldCheck size={20} /> },
    { name: 'Email Logs', path: '/email-log', icon: <Mail size={20} /> },
  ];

  if (user?.role === 'admin') {
    moreNavLinks.push({ name: 'Admin', path: '/admin', icon: <Shield size={20} /> });
  }

  const allLinks = [...mainNavLinks, ...moreNavLinks];

  const getPageTitle = () => {
    const link = allLinks.find(l => l.path === location.pathname);
    return link ? link.name : 'NextPay';
  };

  // Bottom nav items (mobile) — 5 key actions
  const bottomNavItems = [
    { name: 'Home', path: '/dashboard', icon: <LayoutDashboard size={22} /> },
    { name: 'Send', path: '/transfer', icon: <Send size={22} /> },
    null, // center scan button placeholder
    { name: 'History', path: '/transactions', icon: <History size={22} /> },
    { name: 'More', path: null, icon: <Menu size={22} />, action: () => setSidebarOpen(true) },
  ];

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

      {/* QR Scanner Modal */}
      {showScanner && (
        <QRScannerModal
          onClose={() => setShowScanner(false)}
          onScan={(email) => {
            setShowScanner(false);
            navigate('/transfer', { state: { prefillEmail: email } });
          }}
        />
      )}

      {/* ===== SIDEBAR ===== */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Logo */}
        <Link to="/dashboard" className="sidebar-logo" onClick={() => setSidebarOpen(false)}>
          <img src="/logo.png" alt="NextPay" style={{ height: '32px', width: 'auto', borderRadius: '8px', objectFit: 'contain' }} />
          <span>NextPay</span>
        </Link>

        <nav className="sidebar-nav" style={{ flex: 1, overflowY: 'auto', paddingBottom: '12px' }}>
          {/* Main Links */}
          <div className="sidebar-section-label">Main</div>
          {mainNavLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {link.icon}
              <span>{link.name}</span>
              {location.pathname !== link.path && (
                <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.3 }} />
              )}
            </Link>
          ))}

          {/* More Links */}
          <div className="sidebar-section-label" style={{ marginTop: '8px' }}>More</div>
          {moreNavLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {link.icon}
              <span>{link.name}</span>
              {location.pathname !== link.path && (
                <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.3 }} />
              )}
            </Link>
          ))}
        </nav>

        {/* User Footer */}
        {user && (
          <div className="sidebar-user-footer">
            <div className="flex items-center gap-10 mb-14">
              <div className="avatar">{user.name?.charAt(0).toUpperCase()}</div>
              <div className="user-info overflow-hidden">
                <div className="user-name">{user.name}</div>
                <div className="user-email">{user.email}</div>
              </div>
            </div>

            <div className="flex gap-8">
              <button className="theme-toggle" onClick={toggleTheme} title="Toggle Theme" style={{ flex: '0 0 auto' }}>
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              </button>
              <button 
                className="btn btn-danger w-full btn-sm flex items-center justify-center gap-6" 
                onClick={handleLogout}
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <main className="main-content">
        {/* Top Bar */}
        <header className="top-bar">
          <div className="flex items-center gap-12">
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Menu">
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="page-greeting">{getPageTitle()}</h1>
          </div>

          <div className="top-bar-actions">
            {/* Currency selector */}
            <div className="flex items-center gap-6 hide-on-mobile">
              <select
                value={currency}
                onChange={handleCurrencyChange}
                className="input text-xs font-semibold"
                style={{ padding: '7px 10px', width: 'auto', borderRadius: '10px', cursor: 'pointer' }}
              >
                {Object.keys(RATES).map(code => (
                  <option key={code} value={code}>{RATES[code].symbol} {code}</option>
                ))}
              </select>
            </div>

            <button className="theme-toggle hide-on-mobile" onClick={toggleTheme} title="Toggle Theme">
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Scan button in topbar (desktop) */}
            <button
              className="btn btn-secondary btn-sm flex items-center gap-6 hide-on-mobile"
              onClick={() => setShowScanner(true)}
              title="Scan QR to Pay"
            >
              <ScanLine size={16} />
              <span>Scan</span>
            </button>

            <button
              className="btn btn-danger btn-sm flex items-center gap-6 hide-on-mobile"
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="content-area">
          {children}
        </div>
      </main>

      {/* ===== BOTTOM NAVIGATION (Mobile) ===== */}
      <nav className="bottom-nav">
        <div className="bottom-nav-inner">
          {bottomNavItems.map((item, idx) => {
            if (item === null) {
              // Center Scan & Pay button
              return (
                <button
                  key="scan"
                  className="bottom-nav-center"
                  onClick={() => setShowScanner(true)}
                  title="Scan & Pay"
                >
                  <ScanLine size={24} />
                </button>
              );
            }
            if (item.action) {
              return (
                <button
                  key={item.name}
                  className={`bottom-nav-item ${location.pathname === item.path ? 'active' : ''}`}
                  onClick={item.action}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </button>
              );
            }
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`bottom-nav-item ${location.pathname === item.path ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default Layout;
