import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "@/store";
import { fetchWallet } from "@/store/walletSlice";
import { fetchBets } from "@/store/betSlice";
import { useAuth } from "@/hooks/useAuth";
import DuckMascot from "@/components/shared/DuckMascot";
import {
  ArrowRightIcon,
  DepositIcon,
  WithdrawIcon,
  TrophyIcon,
  FireIcon,
  MedalIcon,
  UsersIcon,
  UsersIcon as LeagueIcon,
  TargetIcon,
} from "@/components/shared/Icons";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export default function DashboardPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useAuth();
  const { wallet } = useSelector((state: RootState) => state.wallet);
  const { bets } = useSelector((state: RootState) => state.bets);

  useEffect(() => {
    dispatch(fetchWallet());
    dispatch(fetchBets());
  }, [dispatch]);

  const activeBets = (bets || []).filter((b) => b.status === "open");
  const firstName = user?.username?.split(" ")[0] || "Jogador";
  const hasActive = activeBets.length > 0;

  return (
    <div className="dashboard-page">
      {/* Greeting strip — simple, warm, no gradient clutter */}
      <section className="greeting">
        <div className="greeting-text">
          <p className="greeting-eyebrow">{getGreeting()},</p>
          <h1 className="greeting-name">{firstName}</h1>
          <p className="greeting-sub">
            {hasActive
              ? "Seus amigos já estão apostando."
              : "Bora combinar a próxima com a galera?"}
          </p>
        </div>
        <DuckMascot size={72} className="greeting-duck" />
      </section>

      {/* Wallet card — quiet, confident */}
      <section className="wallet-card">
        <div className="wallet-card-header">
          <span className="wallet-card-label">Saldo disponível</span>
          <Link to="/wallet" className="wallet-card-link">
            Extrato
          </Link>
        </div>
        <div className="wallet-card-value">
          {wallet ? formatCurrency(wallet.balance) : "R$ 0,00"}
        </div>
        <div className="wallet-card-actions">
          <Link to="/wallet?action=deposit" className="wallet-action">
            <DepositIcon size={18} />
            <span>Depositar</span>
          </Link>
          <div className="wallet-action-divider" />
          <Link to="/wallet?action=withdraw" className="wallet-action">
            <WithdrawIcon size={18} />
            <span>Sacar</span>
          </Link>
        </div>
      </section>

      {/* Primary action — one clear CTA */}
      <Link to="/bets/create" className="primary-action">
        <div className="primary-action-text">
          <span className="primary-action-eyebrow">Criar nova</span>
          <span className="primary-action-title">Aposta</span>
        </div>
        <div className="primary-action-arrow">
          <ArrowRightIcon size={22} />
        </div>
      </Link>

      {/* Active bets */}
      <section className="board-section">
        <div className="board-head">
          <h2>Em andamento</h2>
          {hasActive && (
            <Link to="/bets" className="board-link">
              Ver todas
            </Link>
          )}
        </div>

        {!hasActive ? (
          <div className="empty-board">
            <TargetIcon size={28} />
            <p className="empty-board-title">Nada rolando por aqui ainda</p>
            <p className="empty-board-sub">
              Cria a primeira e chama a galera
            </p>
          </div>
        ) : (
          <div className="bets-scroll">
            {activeBets.slice(0, 6).map((bet) => (
              <Link
                key={bet.id}
                to={`/bets/${bet.id}`}
                className="bet-card"
              >
                <div className="bet-card-head">
                  <span className="live-chip">
                    <span className="live-dot" />
                    Ao vivo
                  </span>
                </div>
                <h4 className="bet-card-title">{bet.title}</h4>
                <div className="bet-card-meta">
                  <span className="bet-card-pot">
                    {formatCurrency(bet.total_pot ?? 0)}
                  </span>
                  <span className="bet-card-participants">
                    <UsersIcon size={14} />
                    {bet.current_participants}/{bet.max_participants}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Shortcuts — icon-led, not emoji-led */}
      <section className="board-section">
        <h2>Atalhos</h2>
        <nav className="shortcuts">
          <Link to="/ranking" className="shortcut">
            <span className="shortcut-ico">
              <TrophyIcon size={20} />
            </span>
            <span className="shortcut-text">Ranking</span>
          </Link>
          <Link to="/bets?filter=public" className="shortcut">
            <span className="shortcut-ico">
              <FireIcon size={20} />
            </span>
            <span className="shortcut-text">Populares</span>
          </Link>
          <Link to="/profile/badges" className="shortcut">
            <span className="shortcut-ico">
              <MedalIcon size={20} />
            </span>
            <span className="shortcut-text">Badges</span>
          </Link>
          <Link to="/profile/leagues" className="shortcut">
            <span className="shortcut-ico">
              <LeagueIcon size={20} />
            </span>
            <span className="shortcut-text">Ligas</span>
          </Link>
        </nav>
      </section>
    </div>
  );
}
