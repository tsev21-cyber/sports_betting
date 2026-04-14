import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { authService, type User } from "@/api/services";
import { ApiError, clearTokens, getAccessToken, setTokens } from "@/api/client";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: getAccessToken(),
  loading: false,
  error: null,
};

export const login = createAsyncThunk<
  { user: User; access_token: string },
  { email: string; password: string },
  { rejectValue: string }
>("auth/login", async (payload, { rejectWithValue }) => {
  try {
    const token = await authService.login(payload);
    setTokens(token.access_token, token.refresh_token);
    const user = await authService.me();
    return { user, access_token: token.access_token };
  } catch (e) {
    const msg = e instanceof ApiError ? e.message : "Falha ao entrar";
    return rejectWithValue(msg);
  }
});

export const register = createAsyncThunk<
  { user: User; access_token: string },
  {
    email: string;
    username: string;
    password: string;
    phone?: string;
    birth_date?: string;
  },
  { rejectValue: string }
>("auth/register", async (payload, { rejectWithValue }) => {
  try {
    const token = await authService.register(payload);
    setTokens(token.access_token, token.refresh_token);
    const user = await authService.me();
    return { user, access_token: token.access_token };
  } catch (e) {
    const msg = e instanceof ApiError ? e.message : "Falha ao cadastrar";
    return rejectWithValue(msg);
  }
});

export const fetchMe = createAsyncThunk<User, void, { rejectValue: string }>(
  "auth/me",
  async (_, { rejectWithValue }) => {
    try {
      return await authService.me();
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Erro ao carregar perfil";
      return rejectWithValue(msg);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      clearTokens();
      state.user = null;
      state.accessToken = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.access_token;
      })
      .addCase(login.rejected, (state, action: PayloadAction<string | undefined>) => {
        state.loading = false;
        state.error = action.payload ?? "Erro desconhecido";
      })
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.access_token;
      })
      .addCase(register.rejected, (state, action: PayloadAction<string | undefined>) => {
        state.loading = false;
        state.error = action.payload ?? "Erro desconhecido";
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(fetchMe.rejected, (state) => {
        clearTokens();
        state.user = null;
        state.accessToken = null;
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
