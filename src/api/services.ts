import { apiFetch } from "./client";

/* -------- Types (shape mirrors backend Pydantic schemas) -------- */

export interface User {
  id: string;
  email: string;
  username: string;
  phone?: string | null;
  birth_date?: string | null;
  is_admin: boolean;
  total_points: number;
  created_at: string;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  pending_balance?: number;
  created_at: string;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  wallet_id: string;
  type: "deposit" | "withdrawal" | "bet_entry" | "win" | "refund";
  amount: number;
  description: string;
  status: string;
  created_at: string;
}

export interface BetOption {
  id: string;
  label: string;
}

export interface Participation {
  id: string;
  user_id: string;
  username?: string;
  bet_option_id: string;
  amount: number;
  created_at: string;
}

export interface Bet {
  id: string;
  title: string;
  description?: string | null;
  category: string;
  status: "open" | "closed" | "resolved" | "disputed" | "cancelled";
  is_public: boolean;
  entry_value?: number;
  min_entry: number;
  max_entry: number;
  max_participants: number;
  current_participants: number;
  total_pot: number;
  closes_at: string;
  created_at: string;
  invite_token?: string;
  options: BetOption[];
  participations?: Participation[];
}

export interface RankingEntry {
  user_id: string;
  username: string;
  total_points: number;
  wins: number;
  rank: number;
}

export interface Badge {
  id: string;
  code: string;
  name: string;
  description: string;
  earned_at?: string | null;
}

/* -------- Auth -------- */

export const authService = {
  register: (data: {
    email: string;
    username: string;
    password: string;
    phone?: string;
    birth_date?: string;
    cpf?: string;
  }) =>
    apiFetch<Token>("/auth/register", {
      method: "POST",
      body: data,
      auth: false,
    }),

  login: (data: { email: string; password: string }) =>
    apiFetch<Token>("/auth/login", {
      method: "POST",
      body: data,
      auth: false,
    }),

  me: () => apiFetch<User>("/users/me"),

  refresh: (refresh_token: string) =>
    apiFetch<Token>("/auth/refresh", {
      method: "POST",
      body: { refresh_token },
      auth: false,
    }),
};

/* -------- Wallet -------- */

export const walletService = {
  get: () => apiFetch<Wallet>("/wallet"),

  deposit: (amount: number) =>
    apiFetch<{ payment_id: string; pix_code?: string; qr_code?: string }>(
      "/wallet/deposit",
      { method: "POST", body: { amount } }
    ),

  withdraw: (amount: number, pix_key: string) =>
    apiFetch<WalletTransaction>("/wallet/withdraw", {
      method: "POST",
      body: { amount, pix_key },
    }),

  transactions: (params?: { skip?: number; limit?: number }) =>
    apiFetch<WalletTransaction[]>("/wallet/transactions", { query: params }),
};

/* -------- Bets -------- */

export const betsService = {
  list: (params?: { status?: string; skip?: number; limit?: number }) =>
    apiFetch<Bet[]>("/bets", { query: params }),

  create: (data: {
    title: string;
    description?: string;
    category: string;
    is_public: boolean;
    entry_value: number;
    max_participants: number;
    closes_at: string;
    options: { label: string }[];
  }) => apiFetch<Bet>("/bets", { method: "POST", body: data }),

  getByInvite: (inviteToken: string) =>
    apiFetch<Bet>(`/bets/invite/${inviteToken}`, { auth: false }),

  getById: (betId: string) => apiFetch<Bet>(`/bets/${betId}`),

  join: (betId: string, data: { bet_option_id: string; amount: number }) =>
    apiFetch<Participation>(`/bets/${betId}/join`, {
      method: "POST",
      body: data,
    }),

  directJoin: (
    betId: string,
    data: { bet_option_id: string; amount: number; payment_method: "pix" | "wallet" }
  ) =>
    apiFetch<{ payment_id?: string; pix_code?: string; participation?: Participation }>(
      `/bets/${betId}/direct-join`,
      { method: "POST", body: data }
    ),

  vote: (betId: string, bet_option_id: string) =>
    apiFetch<{ id: string; bet_option_id: string }>(`/bets/${betId}/vote`, {
      method: "POST",
      body: { bet_option_id },
    }),
};

/* -------- Ranking -------- */

export const rankingService = {
  overall: () => apiFetch<RankingEntry[]>("/ranking/", { auth: false }),
  weekly: () => apiFetch<RankingEntry[]>("/ranking/weekly", { auth: false }),
  me: () => apiFetch<{ rank: number; total_points: number; wins: number }>("/ranking/me"),
  badges: () => apiFetch<Badge[]>("/ranking/badges"),
};
