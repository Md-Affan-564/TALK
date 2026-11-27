import { useEffect, useState, useCallback } from "react";
import apiRequest from "../services/api";
function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const authorize = useCallback(async () => {
    setLoading(true);
    try {
      const result = await apiRequest("GET", null, "/api/auth/me");
      if (result.ok) {
        setUser(result.data.user);
      }
    } catch (error) {
      console.log(error.message);
    } finally {
      setLoading(false);
    }
  });
  useEffect(() => {
    authorize();
  }, []);
  return {
    user,
    setUser,
    loading,
    authorize,
  };
}

export default useAuth;
