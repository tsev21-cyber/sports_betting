import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "@/components/shared/Layout";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import InvitePage from "@/pages/invite/InvitePage";
import BetsListPage from "@/pages/bets/BetsListPage";
import WalletPage from "@/pages/wallet/WalletPage";
import RankingPage from "@/pages/ranking/RankingPage";
import ProfilePage from "@/pages/profile/ProfilePage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/invite/:inviteToken" element={<InvitePage />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/bets" element={<BetsListPage />} />
        <Route path="/wallet" element={<WalletPage />} />
        <Route path="/ranking" element={<RankingPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
