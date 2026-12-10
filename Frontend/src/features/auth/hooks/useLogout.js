import { useNavigate } from "react-router-dom";
import { useLogoutMutation } from "../services/authQueries";
import { useAuthStore } from "../services/authStore";

export const useLogout = () => {
  const navigate = useNavigate();
  const logoutMutation = useLogoutMutation();
  const setUser = useAuthStore((state) => state.setUser);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();

    setUser(null);
    navigate("/login", { replace: true });
  };

  return {
    handleLogout,
    isPending: logoutMutation.isPending,
    error: logoutMutation.error,
  };
};
