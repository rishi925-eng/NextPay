import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Shield, Activity, BookOpen, Lock, BarChart3, UserPlus, Wallet, ArrowLeftRight } from 'lucide-react';
import Navbar from '../components/Navbar';

const Landing = () => {
  return (
    <div className="landing-page">
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-shapes">
          <div className="shape-1"></div>
          <div className="shape-2"></div>
        </div>
        
        <div className="hero-container">
          <div className="hero-content slide-up">
            <div className="hero-badge">🚀 Trusted by 500K+ users</div>
            <h1 className="hero-title">The Future of<br/>Digital Payments</h1>
            <p className="hero-subtitle">
              Send, receive, and manage money instantly with bank-grade security, real-time tracking, and a beautiful interface.
            </p>
            <div className="hero-buttons">
              <Link to="/signup" className="btn btn-primary btn-lg">Get Started Free</Link>
              <a href="#features" className="btn btn-secondary btn-lg" style={{borderColor: 'rgba(255,255,255,0.2)', color: 'white'}}>Learn More</a>
            </div>
            <div className="trust-indicators mt-24">
              <span>✓ No hidden fees</span>
              <span>✓ 256-bit encryption</span>
              <span>✓ Instant transfers</span>
            </div>
          </div>
          
          <div className="hero-visual animate-float delay-2">
            <div className="hero-card">
              <div>
                <div className="hero-card-brand flex items-center gap-8">
                  <img src="/logo.png" alt="NextPay Logo" style={{ height: '28px', width: 'auto', borderRadius: '4px', objectFit: 'contain' }} />
                  <span>NextPay</span>
                </div>
                <div className="hero-card-number">•••• •••• •••• 4242</div>
              </div>
              <div>
                <div className="hero-card-balance-label">Current Balance</div>
                <div className="hero-card-balance">₹1,23,456.78</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="section-header">
          <h2 className="section-title">Everything You Need</h2>
          <p className="section-subtitle">Powerful features designed for modern digital payments</p>
        </div>
        
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon"><Zap size={24} /></div>
            <h3 className="feature-title">Instant Transfers</h3>
            <p className="feature-desc">Send money to anyone in seconds with zero fees on domestic transfers.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><Shield size={24} /></div>
            <h3 className="feature-title">Bank-Grade Security</h3>
            <p className="feature-desc">256-bit encryption and multi-factor authentication protect every transaction.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><Activity size={24} /></div>
            <h3 className="feature-title">Real-Time Updates</h3>
            <p className="feature-desc">Live balance tracking and instant notifications for all account activities.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><BookOpen size={24} /></div>
            <h3 className="feature-title">Smart Ledger</h3>
            <p className="feature-desc">Double-entry accounting system ensures perfect financial records.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><Lock size={24} /></div>
            <h3 className="feature-title">Fraud Protection</h3>
            <p className="feature-desc">AI-powered fraud detection flags suspicious activities automatically.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><BarChart3 size={24} /></div>
            <h3 className="feature-title">Admin Dashboard</h3>
            <p className="feature-desc">Complete oversight with analytics, reports, and transaction monitoring.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="how-it-works">
        <div className="section-header">
          <h2 className="section-title">Get Started in 3 Simple Steps</h2>
        </div>
        
        <div className="steps-container">
          <div className="step-connector"></div>
          
          <div className="step">
            <div className="step-number">1</div>
            <div className="flex-center mb-16"><UserPlus size={40} className="text-primary" /></div>
            <h3 className="step-title">Create Account</h3>
            <p className="step-desc">Sign up in 30 seconds with just your email</p>
          </div>
          
          <div className="step">
            <div className="step-number">2</div>
            <div className="flex-center mb-16"><Wallet size={40} className="text-primary" /></div>
            <h3 className="step-title">Add Funds</h3>
            <p className="step-desc">Top up your wallet instantly with our secure gateway</p>
          </div>
          
          <div className="step">
            <div className="step-number">3</div>
            <div className="flex-center mb-16"><ArrowLeftRight size={40} className="text-primary" /></div>
            <h3 className="step-title">Start Transacting</h3>
            <p className="step-desc">Send, receive, and manage money effortlessly</p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stats-grid">
          <div>
            <div className="stat-value">10M+</div>
            <div className="stat-label">Transactions Processed</div>
          </div>
          <div>
            <div className="stat-value">500K+</div>
            <div className="stat-label">Active Users</div>
          </div>
          <div>
            <div className="stat-value">99.99%</div>
            <div className="stat-label">Uptime Guaranteed</div>
          </div>
          <div>
            <div className="stat-value">₹100Cr+</div>
            <div className="stat-label">Volume Processed</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-card">
          <h2 className="text-4xl font-bold mb-16">Ready to get started?</h2>
          <p className="text-lg opacity-90 mb-32">Join thousands of users who trust NextPay for their daily transactions.</p>
          <Link to="/signup" className="btn btn-primary btn-lg" style={{background: 'white', color: 'var(--color-primary)'}}>Create Free Account</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-grid">
          <div>
            <div className="hero-card-brand mb-16 flex items-center gap-8">
              <img src="/logo.png" alt="NextPay Logo" style={{ height: '28px', width: 'auto', borderRadius: '4px', objectFit: 'contain' }} />
              <span>NextPay</span>
            </div>
            <p className="footer-desc">The premium digital wallet for instant, secure, and reliable payments.</p>
          </div>
          <div>
            <h4 className="footer-title">Product</h4>
            <ul className="footer-links">
              <li><a href="#features" className="footer-link">Features</a></li>
              <li><a href="#" className="footer-link">Pricing</a></li>
              <li><a href="#security" className="footer-link">Security</a></li>
              <li><a href="#" className="footer-link">API</a></li>
            </ul>
          </div>
          <div>
            <h4 className="footer-title">Company</h4>
            <ul className="footer-links">
              <li><a href="#" className="footer-link">About</a></li>
              <li><a href="#" className="footer-link">Blog</a></li>
              <li><a href="#" className="footer-link">Careers</a></li>
              <li><a href="#" className="footer-link">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4 className="footer-title">Legal</h4>
            <ul className="footer-links">
              <li><a href="#" className="footer-link">Privacy Policy</a></li>
              <li><a href="#" className="footer-link">Terms of Service</a></li>
              <li><a href="#" className="footer-link">Compliance</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          &copy; 2026 NextPay. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Landing;
