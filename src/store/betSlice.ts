import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { betsService, type Bet, type Participation } from "@/api/services";
import { ApiError } from "@/api/client";

interface BetState {
  bets: Bet[];
  currentBet: Bet | null;
  loading: boolean;
  error: string | null;
  pixCode: string | null;
}

const initialState: BetState = {
  bets: [],
  currentBet: null,
  loading: false,
  error: null,
  pixCode: null,
};

export const fetchBets = createAsyncThunk<Bet[], void, { rejectValue: string }>(
  "bets/list",
  async (_, { rejectWithValue }) => {
    try {
      return await betsService.list({ limit: 50 });
    } catch (e) {
      return rejectWithValue(e instanceof ApiError ? e.message : "Erro ao carregar apostas");
    }
  }
);

export const fetchBetByInvite = createAsyncThunk<Bet, string, { rejectValue: string }>(
  "bets/fetchByInvite",
  async (inviteToken, { rejectWithValue }) => {
    try {
      return await betsService.getByInvite(inviteToken);
    } catch (e) {
      return rejectWithValue(e instanceof ApiError ? e.message : "Convite inválido");
    }
  }
);

export const fetchBetById = createAsyncThunk<Bet, string, { rejectValue: string }>(
  "bets/fetchById",
  async (betId, { rejectWithValue }) => {
    try {
      return await betsService.getById(betId);
    } catch (e) {
      return rejectWithValue(e instanceof ApiError ? e.message : "Aposta não encontrada");
    }
  }
);

export const joinBet = createAsyncThunk<
  Participation,
  { betId: string; optionId: string; amount: number; paymentMethod?: "pix" | "wallet" },
  { rejectValue: string }
>("bets/join", async (payload, { rejectWithValue }) => {
  try {
    if (payload.paymentMethod === "pix") {
      const result = await betsService.directJoin(payload.betId, {
        bet_option_id: payload.optionId,
        amount: payload.amount,
        payment_method: "pix",
      });
      if (result.participation) return result.participation;
      throw new Error("Pagamento pendente. Finalize o Pix para entrar na aposta.");
    }
    return await betsService.join(payload.betId, {
      bet_option_id: payload.optionId,
      amount: payload.amount,
    });
  } catch (e) {
    return rejectWithValue(
      e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Erro ao entrar"
    );
  }
});

const betSlice = createSlice({
  name: "bets",
  initialState,
  reducers: {
    clearBetError(state) {
      state.error = null;
    },
    clearCurrentBet(state) {
      state.currentBet = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBets.fulfilled, (state, action) => {
        state.loading = false;
        state.bets = action.payload;
      })
      .addCase(fetchBets.rejected, (state, action: PayloadAction<string | undefined>) => {
        state.loading = false;
        state.error = action.payload ?? null;
      })
      .addCase(fetchBetByInvite.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.currentBet = null;
      })
      .addCase(fetchBetByInvite.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBet = action.payload;
      })
      .addCase(fetchBetByInvite.rejected, (state, action: PayloadAction<string | undefined>) => {
        state.loading = false;
        state.error = action.payload ?? null;
      })
      .addCase(fetchBetById.fulfilled, (state, action) => {
        state.currentBet = action.payload;
      })
      .addCase(joinBet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(joinBet.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentBet) {
          state.currentBet.participations = [
            ...(state.currentBet.participations || []),
            action.payload,
          ];
          state.currentBet.current_participants += 1;
          state.currentBet.total_pot += action.payload.amount;
        }
      })
      .addCase(joinBet.rejected, (state, action: PayloadAction<string | undefined>) => {
        state.loading = false;
        state.error = action.payload ?? null;
      });
  },
});

export const { clearBetError, clearCurrentBet } = betSlice.actions;
export default betSlice.reducer;
