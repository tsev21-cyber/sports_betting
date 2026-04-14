import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "@/store";
import { fetchBets } from "@/store/betSlice";
import { ArrowRightIcon, UsersIcon, PlusIcon, TargetIcon } from "@/components/shared/Icons";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

const CATEGORY_LABELS: Record<string, string> = {
  football: "Futebol",
  f1: "Fórmula 1",
  tennis: "Tênis",
  bbb: "BBB",
  politics: "Política",
  custom: "Personalizada",
};

export default function BetsListPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { bets, loading, error } = useSelector((state: RootState) => state.bets);

  useEffect(() => {
    dispatch(fetchBets());
  }, [dispatch]);

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Apostas</h1>
          <p className="page-subtitle">
            {loading && bets.length === 0
              ? "Carregando..."
              : `${bets.length} ${bets.length === 1 ? "aposta rolando" : "apostas rolando"}`}
          </p>
        </div>
        <Link to="/bets/create" className="page-header-action" aria-label="Criar aposta">
          <PlusIcon size={20} />
        </Link>
      </header>

      <div className="filter-chips">
        <button className="chip chip-active">Todas</button>
        <button className="chip">Minhas</button>
        <button className="chip">Convidadas</button>
        <button className="chip">Encerrando</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {bets.length === 0 && !loading ? (
        <div className="empty-board">
          <TargetIcon size={28} />
          <p className="empty-board-title">Nenhuma aposta ativa</p>
          <p className="empty-board-sub">Crie a primeira e chame a galera</p>
        </div>
      ) : (
        <div className="bets-list">
          {bets.map((bet) => (
            <Link key={bet.id} to={`/bets/${bet.id}`} className="bet-row">
              <div className="bet-row-main">
                <span className="bet-row-category">
                  {CATEGORY_LABELS[bet.category] || bet.category}
                </span>
                <h3 className="bet-row-title">{bet.title}</h3>
                <div className="bet-row-meta">
                  <span className="bet-row-pot">{formatCurrency(bet.total_pot ?? 0)}</span>
                  <span className="bet-row-dot">·</span>
                  <span className="bet-row-participants">
                    <UsersIcon size={14} />
                    {bet.current_participants}/{bet.max_participants}
                  </span>
                </div>
              </div>
              <div className="bet-row-arrow">
                <ArrowRightIcon size={18} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
