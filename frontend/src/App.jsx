import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';

// Feature Components
import TransferMoney from './components/TransferMoney';
import AddMoney from './components/AddMoney';
import WithdrawMoney from './components/WithdrawMoney';
import TransactionHistory from './components/TransactionHistory';
import AdminDashboard from './components/AdminDashboard';
import SplitBill from './components/SplitBill';
import ScheduledPayments from './components/ScheduledPayments';
import MerchantWebhooks from './components/MerchantWebhooks';
import SecuritySettings from './components/SecuritySettings';
import EmailLogs from './components/EmailLogs';

// Shared Components
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Redux & Services
import { loadUser } from './redux/authSlice';
import { connectSocket, disconnectSocket } from './services/socket';

const App = () => {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    if (token) {
      dispatch(loadUser());
      connectSocket(token);
    }
    return () => {
      disconnectSocket();
    };
  }, [dispatch, token]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <Layout>
              <Home />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/transfer" 
        element={
          <ProtectedRoute>
            <Layout>
              <TransferMoney />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/add-money" 
        element={
          <ProtectedRoute>
            <Layout>
              <AddMoney />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/withdraw" 
        element={
          <ProtectedRoute>
            <Layout>
              <WithdrawMoney />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/transactions" 
        element={
          <ProtectedRoute>
            <Layout>
              <TransactionHistory />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/split-bills" 
        element={
          <ProtectedRoute>
            <Layout>
              <SplitBill />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/scheduled-payments" 
        element={
          <ProtectedRoute>
            <Layout>
              <ScheduledPayments />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/webhooks" 
        element={
          <ProtectedRoute>
            <Layout>
              <MerchantWebhooks />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/security" 
        element={
          <ProtectedRoute>
            <Layout>
              <SecuritySettings />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/email-log" 
        element={
          <ProtectedRoute>
            <Layout>
              <EmailLogs />
            </Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute>
            <Layout>
              <AdminDashboard />
            </Layout>
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
};

export default App;
