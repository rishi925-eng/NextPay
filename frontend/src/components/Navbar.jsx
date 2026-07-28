import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  return (
    <nav className={`landing-nav ${scrolled ? 'scrolled' : ''}`}>
      <Link to="/" className="hero-card-brand text-decoration-none flex items-center gap-12" style={{textDecoration: 'none'}}>
        <img src="/logo.png" alt="NextPay Logo" style={{ height: '36px', width: 'auto', borderRadius: '6px', objectFit: 'contain' }} />
        <span style={{color: 'white', fontWeight: 800, fontSize: '1.25rem', textDecoration: 'none'}}>NextPay</span>
      </Link>

      <div className="nav-links flex gap-24 items-center hide-on-mobile">
        <button className="btn btn-ghost nav-link" onClick={() => scrollTo('features')}>Features</button>
        <button className="btn btn-ghost nav-link" onClick={() => scrollTo('how-it-works')}>How it Works</button>
        <button className="btn btn-ghost nav-link" onClick={() => scrollTo('security')}>Security</button>
      </div>

      <div className="flex items-center gap-16 hide-on-mobile">
        <Link to="/login" className="btn btn-ghost" style={{color: 'white', textDecoration: 'none'}}>Login</Link>
        <Link to="/signup" className="btn btn-primary" style={{textDecoration: 'none'}}>Get Started</Link>
      </div>

      {/* Mobile Menu Toggle */}
      <button 
        className="mobile-menu-btn" 
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle Menu"
      >
        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="mobile-menu-dropdown">
          <button className="btn btn-ghost" style={{color:'white', justifyContent: 'flex-start'}} onClick={() => scrollTo('features')}>Features</button>
          <button className="btn btn-ghost" style={{color:'white', justifyContent: 'flex-start'}} onClick={() => scrollTo('how-it-works')}>How it Works</button>
          <Link to="/login" className="btn btn-ghost" style={{color:'white', justifyContent: 'flex-start'}}>Login</Link>
          <Link to="/signup" className="btn btn-primary">Get Started</Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
