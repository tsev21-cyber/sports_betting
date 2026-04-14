import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "@/store";
import { fetchWallet, fetchTransactions } from "@/store/walletSlice";
import { DepositIcon, WithdrawIcon, CheckIcon } from "@/components/shared/Icons";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 1) return "agora";
  if (diffMin < 60) return `${diffMin} min atrás`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24)
    return `Hoje, ${date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
  if (diffHours < 48)
    return `Ontem, ${date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
  return date.toLocaleDateString("pt-BR");
}

const TX_LABELS: Record<string, string> = {
  deposit: "Depósito via Pix",
  withdrawal: "Saque via Pix",
  bet_entry: "Entrada em aposta",
  win: "Prêmio recebido",
  refund: "Reembolso",
};

export default function WalletPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { wallet, transactions, loading, error } = useSelector(
    (state: RootState) => state.wallet
  );

  useEffect(() => {
    dispatch(fetchWallet());
    dispatch(fetchTransactions());
  }, [dispatch]);

  const totalDeposited = transactions
    .filter((t) => t.type === "deposit")
    .reduce((s, t) => s + t.amount, 0);
  const totalWon = transactions
    .filter((t) => t.type === "win")
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Carteira</h1>
          <p className="page-subtitle">Seu saldo e movimentações</p>
        </div>
      </header>

      <section className="wallet-card">
        <div className="wallet-card-header">
          <span className="wallet-card-label">Saldo disponível</span>
        </div>
        <div className="wallet-card-value">
          {loading && !wallet ? "..." : formatCurrency(wallet?.balance ?? 0)}
        </div>
        <div className="wallet-card-actions">
          <button className="wallet-action" type="button">
            <DepositIcon size={18} />
            <span>Depositar</span>
          </button>
          <div className="wallet-action-divider" />
          <button className="wallet-action" type="button">
            <WithdrawIcon size={18} />
            <span>Sacar</span>
          </button>
        </div>
      </section>

      <section className="wallet-mini-stats">
        <div className="mini-stat">
          <span className="mini-stat-label">Total depositado</span>
          <span className="mini-stat-value">{formatCurrency(totalDeposited)}</span>
        </div>
        <div className="mini-stat">
          <span className="mini-stat-label">Total ganho</span>
          <span className="mini-stat-value mini-stat-positive">
            {formatCurrency(totalWon)}
          </span>
        </div>
      </section>

      <section className="board-section">
        <h2>Movimentações recentes</h2>

        {error && <div className="alert alert-error">{error}</div>}

        {transactions.length === 0 ? (
          <div className="empty-board">
            <p className="empty-board-title">Sem movimentações ainda</p>
            <p className="empty-board-sub">
              Seus depósitos, apostas e prêmios aparecem aqui
            </p>
          </div>
        ) : (
          <div className="transactions-list">
            {transactions.map((tx) => {
              const isPositive = tx.amount > 0;
              const type = tx.type as keyof typeof TX_LABELS;
              return (
                <div key={tx.id} className="transaction-row">
                  <div className={`transaction-icon transaction-${type}`}>
                    {(type === "deposit" || type === "refund") && <DepositIcon size={16} />}
                    {type === "win" && <CheckIcon size={16} />}
                    {(type === "bet_entry" || type === "withdrawal") && (
                      <WithdrawIcon size={16} />
                    )}
                  </div>
                  <div className="transaction-text">
                    <span className="transaction-label">
                      {tx.description || TX_LABELS[type] || tx.type}
                    </span>
                    <span className="transaction-date">
                      {formatRelativeDate(tx.created_at)}
                    </span>
                  </div>
                  <span
                    className={`transaction-amount ${
                      isPositive ? "transaction-amount-positive" : ""
                    }`}
                  >
                    {isPositive ? "+" : ""}
                    {formatCurrency(tx.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
