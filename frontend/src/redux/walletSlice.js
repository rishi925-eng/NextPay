import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { generateIdempotencyKey } from '../services/api';

const initialState = {
  balance: '0.00',
  transactions: [],
  currentTransaction: null,
  totalTransactions: 0,
  currentPage: 1,
  totalPages: 1,
  loading: false,
  transferLoading: false,
  topUpLoading: false,
  withdrawLoading: false,
  error: null,
  successMessage: null
};

// Backend response format: { success: true, data: { wallet: { balance, ... } } }
export const fetchBalance = createAsyncThunk('wallet/fetchBalance', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/wallet/balance');
    // response.data = { success: true, data: { wallet: { balance } } }
    return response.data.data.wallet;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch balance');
  }
});

export const topUp = createAsyncThunk('wallet/topUp', async ({ amount }, { rejectWithValue }) => {
  try {
    const response = await api.post('/wallet/topup', { amount }, {
      headers: { 'Idempotency-Key': generateIdempotencyKey() }
    });
    // response.data = { success: true, data: { wallet: { balance }, transaction } }
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Top up failed');
  }
});

export const withdraw = createAsyncThunk('wallet/withdraw', async ({ amount, pin }, { rejectWithValue }) => {
  try {
    const response = await api.post('/wallet/withdraw', { amount, pin }, {
      headers: { 'Idempotency-Key': generateIdempotencyKey() }
    });
    // response.data = { success: true, data: { wallet: { balance }, transaction } }
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Withdrawal failed');
  }
});

export const transfer = createAsyncThunk('wallet/transfer', async ({ toEmail, amount, description, pin }, { rejectWithValue }) => {
  try {
    const response = await api.post('/transactions/transfer', { toEmail, amount, description, pin }, {
      headers: { 'Idempotency-Key': generateIdempotencyKey() }
    });
    // response.data = { success: true, data: { transaction, fromBalance, toBalance } }
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Transfer failed');
  }
});

export const fetchTransactions = createAsyncThunk('wallet/fetchTransactions', async ({ page = 1, limit = 10, type = 'all' } = {}, { rejectWithValue }) => {
  try {
    const response = await api.get(`/transactions?page=${page}&limit=${limit}&type=${type}`);
    // response.data = { success: true, data: { transactions, total, page, totalPages } }
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch transactions');
  }
});

export const fetchTransactionById = createAsyncThunk('wallet/fetchTransactionById', async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/transactions/${id}`);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch transaction');
  }
});

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    clearError: (state) => { state.error = null; },
    clearSuccess: (state) => { state.successMessage = null; },
    updateBalance: (state, action) => { state.balance = String(action.payload); }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Balance — payload is wallet object { balance, id, ... }
      .addCase(fetchBalance.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchBalance.fulfilled, (state, action) => {
        state.loading = false;
        state.balance = String(action.payload.balance);
      })
      .addCase(fetchBalance.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Top Up — payload is { wallet: { balance }, transaction }
      .addCase(topUp.pending, (state) => { state.topUpLoading = true; state.error = null; state.successMessage = null; })
      .addCase(topUp.fulfilled, (state, action) => {
        state.topUpLoading = false;
        if (action.payload.wallet) {
          state.balance = String(action.payload.wallet.balance);
        }
        const amount = action.payload.transaction?.amount;
        state.successMessage = `₹${Number(amount).toLocaleString('en-IN')} added successfully!`;
      })
      .addCase(topUp.rejected, (state, action) => { state.topUpLoading = false; state.error = action.payload; })

      // Withdraw — payload is { wallet: { balance }, transaction }
      .addCase(withdraw.pending, (state) => { state.withdrawLoading = true; state.error = null; state.successMessage = null; })
      .addCase(withdraw.fulfilled, (state, action) => {
        state.withdrawLoading = false;
        if (action.payload.wallet) {
          state.balance = String(action.payload.wallet.balance);
        }
        const amount = action.payload.transaction?.amount;
        state.successMessage = `₹${Number(amount).toLocaleString('en-IN')} withdrawn successfully!`;
      })
      .addCase(withdraw.rejected, (state, action) => { state.withdrawLoading = false; state.error = action.payload; })

      // Transfer — payload is { transaction, fromBalance, toBalance }
      .addCase(transfer.pending, (state) => { state.transferLoading = true; state.error = null; state.successMessage = null; })
      .addCase(transfer.fulfilled, (state, action) => {
        state.transferLoading = false;
        // Update balance from fromBalance (current user's new balance)
        if (action.payload.fromBalance !== undefined) {
          state.balance = String(action.payload.fromBalance);
        }
        state.successMessage = 'Transfer successful!';
      })
      .addCase(transfer.rejected, (state, action) => { state.transferLoading = false; state.error = action.payload; })

      // Fetch Transactions — payload is { transactions, total, page, totalPages }
      .addCase(fetchTransactions.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions = action.payload.transactions || [];
        state.totalTransactions = action.payload.total || 0;
        state.currentPage = action.payload.page || 1;
        state.totalPages = action.payload.totalPages || 1;
      })
      .addCase(fetchTransactions.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Fetch Transaction By ID
      .addCase(fetchTransactionById.pending, (state) => { state.loading = true; })
      .addCase(fetchTransactionById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentTransaction = action.payload;
      })
      .addCase(fetchTransactionById.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  }
});

export const { clearError, clearSuccess, updateBalance } = walletSlice.actions;
export default walletSlice.reducer;
