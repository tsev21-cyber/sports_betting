import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store";
import { fetchBetByInvite, joinBet, clearBetError } from "@/store/betSlice";
import patinhoLogo from "@/assets/patinho-logo.png";
import DuckMascot from "@/components/shared/DuckMascot";
import {
  ClockIcon,
  UsersIcon,
  CheckIcon,
  LockIcon,
  SearchIcon,
} from "@/components/shared/Icons";

const CATEGORY_LABELS: Record<string, string> = {
  football: "Futebol",
  f1: "Fórmula 1",
  tennis: "Tênis",
  bbb: "BBB",
  politics: "Política",
  custom: "Personalizada",
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatDeadline(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffHours = Math.round((date.getTime() - now.getTime()) / 3600000);
  if (diffHours < 1) return "Encerra em menos de 1h";
  if (diffHours < 24) return `Encerra em ${diffHours}h`;
  const diffDays = Math.round(diffHours / 24);
  return `Encerra em ${diffDays} ${diffDays === 1 ? "dia" : "dias"}`;
}

export default function InvitePage() {
  const { inviteToken } = useParams<{ inviteToken: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { currentBet, loading, error } = useSelector(
    (state: RootState) => state.bets
  );
  const { accessToken, user } = useSelector((state: RootState) => state.auth);
  const isAuthenticated = !!accessToken;

  const [selectedOption, setSelectedOption] = useState("");

  useEffect(() => {
    if (inviteToken) {
      dispatch(fetchBetByInvite(inviteToken));
    }
    return () => {
      dispatch(clearBetError());
    };
  }, [dispatch, inviteToken]);

  const handleLoginRedirect = () => {
    navigate(`/register?redirect=/invite/${inviteToken}`);
  };

  const handleJoin = async (paymentMethod: "pix" | "wallet") => {
    if (!currentBet || !selectedOption) return;
    const result = await dispatch(
      joinBet({
        betId: currentBet.id,
        optionId: selectedOption,
        amount: currentBet.entry_value ?? currentBet.min_entry,
        paymentMethod,
      })
    );
    if (joinBet.fulfilled.match(result)) {
      navigate(`/bets/${currentBet.id}?from=invite`);
    }
  };

  if (loading && !currentBet) {
    return (
      <div className="invite-page">
        <div className="invite-loader">
          <DuckMascot size={84} animated />
          <p>Carregando convite...</p>
        </div>
      </div>
    );
  }

  if (!currentBet) {
    return (
      <div className="invite-page">
        <div className="invite-container">
          <div className="invite-empty">
            <span className="invite-empty-icon">
              <SearchIcon size={36} />
            </span>
            <h2>Convite não encontrado</h2>
            <p>Este link é inválido ou a aposta já foi encerrada.</p>
            <button
              className="btn btn-primary btn-full"
              onClick={() => navigate("/")}
            >
              Ir para o início
            </button>
          </div>
        </div>
      </div>
    );
  }

  const categoryLabel = CATEGORY_LABELS[currentBet.category] || "Aposta";
  const userAlreadyJoined = (currentBet.participations || []).some(
    (p) => p.user_id === user?.id
  );
  const entryValue = currentBet.entry_value ?? currentBet.min_entry;
  const totalPot = (currentBet.participations || []).reduce(
    (sum, p) => sum + p.amount,
    0
  );
  const isOpen = currentBet.status === "open";

  return (
    <div className="invite-page">
      <header className="invite-header">
        <img src={patinhoLogo} alt="Patinho" className="invite-header-logo" />
      </header>

      <div className="invite-container">
        {/* Hero — the "you've been invited" moment */}
        <div className="invite-hero">
          <div className="invite-hero-duck">
            <DuckMascot size={64} />
          </div>
          <span className="invite-hero-eyebrow">
            Você foi chamado pra uma aposta
          </span>
          <p className="invite-hero-category">{categoryLabel}</p>
          <h1 className="invite-hero-title">{currentBet.title}</h1>
          {currentBet.description && (
            <p className="invite-hero-desc">{currentBet.description}</p>
          )}
          <div className="invite-hero-deadline">
            <ClockIcon size={14} />
            <span>{formatDeadline(currentBet.closes_at)}</span>
          </div>
        </div>

        {/* Stats strip */}
        <div className="invite-stats">
          <div className="invite-stat">
            <span className="invite-stat-label">Pote</span>
            <span className="invite-stat-value">{formatCurrency(totalPot)}</span>
          </div>
          <div className="invite-stats-divider" />
          <div className="invite-stat">
            <span className="invite-stat-label">Participantes</span>
            <span className="invite-stat-value">
              <UsersIcon size={16} />
              {currentBet.current_participants}/{currentBet.max_participants}
            </span>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Action */}
        {!isAuthenticated ? (
          <div className="invite-cta">
            <div className="invite-cta-price">
              <span>Entrada</span>
              <strong>{formatCurrency(entryValue)}</strong>
            </div>
            <p className="invite-cta-hint">
              30 segundos pra se cadastrar e pagar pelo Pix
            </p>
            <button
              className="btn btn-primary btn-full btn-lg"
              onClick={handleLoginRedirect}
            >
              Entrar e participar
            </button>
          </div>
        ) : userAlreadyJoined ? (
          <div className="invite-cta invite-cta-joined">
            <span className="invite-cta-joined-badge">
              <CheckIcon size={16} />
              Você está dentro
            </span>
            <button
              className="btn btn-primary btn-full btn-lg"
              onClick={() => navigate(`/bets/${currentBet.id}`)}
            >
              Ver aposta
            </button>
          </div>
        ) : !isOpen ? (
          <div className="invite-cta">
            <p className="invite-cta-hint">
              Esta aposta não está mais aceitando participantes.
            </p>
          </div>
        ) : (
          <div className="invite-cta">
            <div className="invite-cta-price">
              <span>Sua entrada</span>
              <strong>{formatCurrency(entryValue)}</strong>
            </div>

            <div className="invite-options">
              <span className="invite-options-label">No que você aposta?</span>
              <div className="invite-options-grid">
                {currentBet.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`invite-option ${
                      selectedOption === opt.id ? "selected" : ""
                    }`}
                    onClick={() => setSelectedOption(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              className="btn btn-primary btn-full btn-lg"
              onClick={() => handleJoin("pix")}
              disabled={!selectedOption || loading}
            >
              {loading
                ? "Gerando Pix..."
                : `Pagar ${formatCurrency(entryValue)} via Pix`}
            </button>

            <button
              className="btn btn-ghost-dark btn-full"
              onClick={() => handleJoin("wallet")}
              disabled={!selectedOption || loading}
            >
              Usar saldo da carteira
            </button>
          </div>
        )}

        <p className="invite-footer-note">
          <LockIcon size={12} />
          Pagamento via Mercado Pago · Taxa da plataforma 8%
        </p>
      </div>
    </div>
  );
}
