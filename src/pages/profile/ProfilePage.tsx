import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch } from "@/store";
import { useAuth } from "@/hooks/useAuth";
import { logout } from "@/store/authSlice";
import { rankingService, type Badge } from "@/api/services";
import DuckMascot from "@/components/shared/DuckMascot";
import {
  TrophyIcon,
  MedalIcon,
  UsersIcon,
  LockIcon,
  ArrowRightIcon,
} from "@/components/shared/Icons";

export default function ProfilePage() {
  const { user } = useAuth();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [myRank, setMyRank] = useState<{ rank: number; wins: number; total_points: number } | null>(
    null
  );

  useEffect(() => {
    rankingService.badges().then(setBadges).catch(() => setBadges([]));
    rankingService.me().then(setMyRank).catch(() => setMyRank(null));
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  const earnedBadges = badges.filter((b) => !!b.earned_at);

  return (
    <div className="page-container">
      <section className="profile-hero">
        <DuckMascot size={72} />
        <h1 className="profile-name">{user?.username || "Jogador"}</h1>
        <p className="profile-email">{user?.email || "—"}</p>
      </section>

      <section className="profile-stats">
        <div className="profile-stat">
          <TrophyIcon size={18} />
          <span className="profile-stat-value">{myRank?.wins ?? 0}</span>
          <span className="profile-stat-label">Vitórias</span>
        </div>
        <div className="profile-stat">
          <MedalIcon size={18} />
          <span className="profile-stat-value">{earnedBadges.length}</span>
          <span className="profile-stat-label">Badges</span>
        </div>
        <div className="profile-stat">
          <UsersIcon size={18} />
          <span className="profile-stat-value">{user?.total_points ?? 0}</span>
          <span className="profile-stat-label">Pontos</span>
        </div>
      </section>

      <section className="board-section">
        <h2>Conquistas</h2>
        {badges.length === 0 ? (
          <div className="empty-board">
            <p className="empty-board-title">Sem conquistas ainda</p>
            <p className="empty-board-sub">Jogue pra desbloquear badges</p>
          </div>
        ) : (
          <div className="badges-grid">
            {badges.map((b) => {
              const earned = !!b.earned_at;
              return (
                <div
                  key={b.id}
                  className={`badge-card ${!earned ? "badge-locked" : ""}`}
                  title={b.description}
                >
                  <div className="badge-icon">
                    {earned ? <MedalIcon size={22} /> : <LockIcon size={18} />}
                  </div>
                  <span className="badge-name">{b.name}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="profile-links">
        <button className="profile-link-row" type="button">
          <span>Minhas ligas</span>
          <ArrowRightIcon size={16} />
        </button>
        <button className="profile-link-row" type="button">
          <span>Configurações</span>
          <ArrowRightIcon size={16} />
        </button>
        <button className="profile-link-row" type="button">
          <span>Ajuda</span>
          <ArrowRightIcon size={16} />
        </button>
        <button
          className="profile-link-row profile-link-danger"
          type="button"
          onClick={handleLogout}
        >
          <span>Sair</span>
          <ArrowRightIcon size={16} />
        </button>
      </section>
    </div>
  );
}
