import { useNavigate } from "react-router-dom";
import { useLoginMutation } from "../services/authQueries";
import { useAuthStore } from "../services/authStore";
import { useState } from "react";

export function useLogin() {
  const loginMutation = useLoginMutation();
  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();
  const [inputs, setInputs] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setSuccess("");
      const result = await loginMutation.mutateAsync(inputs);
      if (!result.ok) {
        setError(result.data.message || "Login Failed");
        return;
      }
      setSuccess(result.data.message || "Login Successful");
      setUser(result.data.user);
      navigate("/");

      setInputs({
        email: "",
        password: "",
      });
    } catch (err) {
      setError(err.message || "internal server error");
    }
  };
  return {
    inputs,
    setInputs,
    success,
    error,
    isPending: loginMutation.isPending,
    navigate,
    handleSubmit,
  };
}
