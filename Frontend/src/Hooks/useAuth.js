import { useEffect, useState, useCallback } from "react";
import apiRequest from "../services/api";
import { useAuthStore } from "../features/auth/services/authStore";

function useAuth() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [loading, setLoading] = useState(true);

  const authorize = useCallback(async () => {
    setLoading(true);

    try {
      const result = await apiRequest("GET", null, "/api/auth/me");

      if (result.ok) {
        setUser(result.data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.log(error.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    authorize();
  }, [authorize]);

  return {
    user,
    setUser,
    loading,
    authorize,
  };
}

export default useAuth;
