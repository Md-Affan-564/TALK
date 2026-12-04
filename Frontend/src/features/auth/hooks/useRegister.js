import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRegisterMutation } from "../services/authQueries";
import { useAuthStore } from "../services/authStore";

const defaultForm = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export function useRegister() {
  const registerMutation = useRegisterMutation();
  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();

  const [inputs, setInputs] = useState(defaultForm);
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (inputs.password !== inputs.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    const formData = new FormData();
    formData.append("username", inputs.username);
    formData.append("email", inputs.email);
    formData.append("password", inputs.password);

    if (image) {
      formData.append("profilePic", image);
    }

    try {
      const result = await registerMutation.mutateAsync(formData);

      if (!result.ok) {
        setError(result.data.message || "Registration failed");
        return;
      }

      setSuccess(result.data.message || "Registration successful");
      setUser(result.data.user);
      setInputs(defaultForm);
      setImage(null);
      navigate("/");
    } catch (err) {
      setError(err.message || "Registration failed");
    }
  };

  return {
    inputs,
    setInputs,
    image,
    setImage,
    error,
    success,
    handleSubmit,
    isPending: registerMutation.isPending,
    navigate,
  };
}
