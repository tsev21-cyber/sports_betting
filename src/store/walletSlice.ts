import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { walletService, type Wallet, type WalletTransaction } from "@/api/services";
import { ApiError } from "@/api/client";

interface WalletState {
  wallet: Wallet | null;
  transactions: WalletTransaction[];
  loading: boolean;
  error: string | null;
  pixCode: string | null;
}

const initialState: WalletState = {
  wallet: null,
  transactions: [],
  loading: false,
  error: null,
  pixCode: null,
};

export const fetchWallet = createAsyncThunk<Wallet, void, { rejectValue: string }>(
  "wallet/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await walletService.get();
    } catch (e) {
      return rejectWithValue(e instanceof ApiError ? e.message : "Erro ao carregar carteira");
    }
  }
);

export const fetchTransactions = createAsyncThunk<
  WalletTransaction[],
  void,
  { rejectValue: string }
>("wallet/transactions", async (_, { rejectWithValue }) => {
  try {
    return await walletService.transactions({ limit: 20 });
  } catch (e) {
    return rejectWithValue(e instanceof ApiError ? e.message : "Erro ao carregar extrato");
  }
});

export const deposit = createAsyncThunk<
  { pix_code?: string; qr_code?: string; payment_id: string },
  number,
  { rejectValue: string }
>("wallet/deposit", async (amount, { rejectWithValue }) => {
  try {
    return await walletService.deposit(amount);
  } catch (e) {
    return rejectWithValue(e instanceof ApiError ? e.message : "Erro ao depositar");
  }
});

export const withdraw = createAsyncThunk<
  WalletTransaction,
  { amount: number; pix_key: string },
  { rejectValue: string }
>("wallet/withdraw", async (payload, { rejectWithValue }) => {
  try {
    return await walletService.withdraw(payload.amount, payload.pix_key);
  } catch (e) {
    return rejectWithValue(e instanceof ApiError ? e.message : "Erro ao sacar");
  }
});

const walletSlice = createSlice({
  name: "wallet",
  initialState,
  reducers: {
    clearWalletError(state) {
      state.error = null;
    },
    clearPixCode(state) {
      state.pixCode = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWallet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWallet.fulfilled, (state, action) => {
        state.loading = false;
        state.wallet = action.payload;
      })
      .addCase(fetchWallet.rejected, (state, action: PayloadAction<string | undefined>) => {
        state.loading = false;
        state.error = action.payload ?? null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.transactions = action.payload;
      })
      .addCase(deposit.fulfilled, (state, action) => {
        state.pixCode = action.payload.pix_code ?? null;
      });
  },
});

export const { clearWalletError, clearPixCode } = walletSlice.actions;
export default walletSlice.reducer;
