import { useSelector } from "react-redux";
import type { RootState } from "@/store";

export function useAuth() {
  const { user, accessToken, loading, error } = useSelector(
    (state: RootState) => state.auth
  );
  return {
    user,
    accessToken,
    loading,
    error,
    isAuthenticated: !!accessToken,
  };
}
