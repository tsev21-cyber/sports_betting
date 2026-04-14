import { useEffect, useState } from "react";
import { TrophyIcon, MedalIcon, FireIcon } from "@/components/shared/Icons";
import { rankingService, type RankingEntry } from "@/api/services";

type Period = "weekly" | "overall";

export default function RankingPage() {
  const [period, setPeriod] = useState<Period>("overall");
  const [entries, setEntries] = useState<RankingEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    (period === "weekly" ? rankingService.weekly() : rankingService.overall())
      .then(setEntries)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Erro"))
      .finally(() => setLoading(false));
  }, [period]);

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Ranking</h1>
          <p className="page-subtitle">Os mais quentes da galera</p>
        </div>
      </header>

      <div className="filter-chips">
        <button
          className={`chip ${period === "weekly" ? "chip-active" : ""}`}
          onClick={() => setPeriod("weekly")}
        >
          Semana
        </button>
        <button
          className={`chip ${period === "overall" ? "chip-active" : ""}`}
          onClick={() => setPeriod("overall")}
        >
          Geral
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && entries.length === 0 ? (
        <div className="empty-board">
          <p className="empty-board-title">Carregando...</p>
        </div>
      ) : entries.length === 0 ? (
        <div className="empty-board">
          <TrophyIcon size={28} />
          <p className="empty-board-title">Ainda sem ranking</p>
          <p className="empty-board-sub">Jogue e comece a pontuar</p>
        </div>
      ) : (
        <>
          <section className="podium">
            {top3[1] && (
              <div className="podium-step podium-2">
                <div className="podium-avatar">
                  {top3[1].username.slice(0, 2).toUpperCase()}
                </div>
                <span className="podium-name">{top3[1].username}</span>
                <span className="podium-wins">{top3[1].wins} vitórias</span>
                <div className="podium-bar podium-bar-2">
                  <MedalIcon size={20} />
                  <span>2º</span>
                </div>
              </div>
            )}
            {top3[0] && (
              <div className="podium-step podium-1">
                <div className="podium-avatar podium-avatar-gold">
                  <TrophyIcon size={20} />
                </div>
                <span className="podium-name">{top3[0].username}</span>
                <span className="podium-wins">{top3[0].wins} vitórias</span>
                <div className="podium-bar podium-bar-1">
                  <span>1º</span>
                </div>
              </div>
            )}
            {top3[2] && (
              <div className="podium-step podium-3">
                <div className="podium-avatar">
                  {top3[2].username.slice(0, 2).toUpperCase()}
                </div>
                <span className="podium-name">{top3[2].username}</span>
                <span className="podium-wins">{top3[2].wins} vitórias</span>
                <div className="podium-bar podium-bar-3">
                  <MedalIcon size={20} />
                  <span>3º</span>
                </div>
              </div>
            )}
          </section>

          {rest.length > 0 && (
            <section className="board-section">
              <div className="board-head">
                <h2>Classificação</h2>
                <span className="board-head-fire">
                  <FireIcon size={16} />
                  Ativos
                </span>
              </div>
              <div className="ranking-list">
                {rest.map((u, i) => (
                  <div key={u.user_id} className="ranking-row">
                    <span className="ranking-pos">{i + 4}</span>
                    <div className="ranking-avatar">
                      {u.username.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="ranking-info">
                      <span className="ranking-name">{u.username}</span>
                      <span className="ranking-meta">
                        {u.wins} vitórias · {u.total_points} pts
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
