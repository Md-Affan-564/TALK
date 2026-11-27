import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiRequest from "../../services/api";

const Login = ({ setUser }) => {
  const navigate = useNavigate();

  // State
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [inputs, setInputs] = useState({
    email: "",
    password: "",
  });

  // Handlers
  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess("");
    setError("");

    try {
      const result = await apiRequest("POST", inputs, "/api/auth/login");

      if (!result.ok) {
        setError(result.data.message || "Login Failed");
        return;
      }

      setSuccess(result.data.message || "Login Successful");
      setInputs({
        email: "",
        password: "",
      });

      navigate("/");
      console.log(result);
      setUser(result.data.user);
    } catch (err) {
      setError(err.message || "Login Failed");
    }
  }

  // UI
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background text-on-surface">
      {/* Editorial Panel */}
      <aside className="hidden lg:flex min-h-screen flex-col justify-between p-8 xl:p-10 bg-sage-bubble border-r border-outline-variant">
        <div className="w-full max-w-md mx-auto flex flex-col gap-5">
          <img
            src="/images/talk-illustration.png"
            alt="TALK botanical illustration"
            className="w-full aspect-[3/2] object-cover rounded-lg"
          />

          <div className="flex flex-col gap-2">
            <h1 className="font-display text-headline-lg leading-tight text-on-surface">
              Conversations with warmth and room to breathe.
            </h1>

            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Real-time messaging crafted without the noise. A quieter space for
              everyday conversations.
            </p>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto">
          <span className="font-mono text-mono-sm text-on-surface-variant">
            Made for meaningful conversations.
          </span>
        </div>
      </aside>

      {/* Login */}
      <main className="min-h-screen flex items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-[360px] mx-auto flex flex-col gap-5">
          {/* Heading */}
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-accent-text">
              WELCOME BACK
            </span>

            <h2 className="font-headline text-headline-md text-on-surface">
              Sign in to TALK
            </h2>

            <p className="font-body text-body-sm text-on-surface-variant">
              Pick up where your conversations left off.
            </p>
          </div>

          {/* Error */}
          {error && (
            <p
              role="alert"
              className="bg-error-container text-on-error-container border border-error/20 px-3 py-2 rounded-md text-sm"
            >
              {error}
            </p>
          )}

          {/* Success */}
          {success && (
            <p
              role="status"
              className="bg-secondary-container text-on-secondary-container border border-outline-variant px-3 py-2 rounded-md text-sm"
            >
              {success}
            </p>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">
                Email address
              </span>

              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={inputs.email}
                onChange={(e) =>
                  setInputs((old) => ({
                    ...old,
                    email: e.target.value,
                  }))
                }
                required
                className="w-full h-10 rounded-md bg-surface-container-low text-on-surface placeholder:text-outline border border-outline-variant px-3 font-body text-body-sm focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none transition-colors"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">
                  Password
                </span>

                <span className="font-label text-label-sm text-primary cursor-pointer hover:underline">
                  Forgot password?
                </span>
              </div>

              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={inputs.password}
                onChange={(e) =>
                  setInputs((old) => ({
                    ...old,
                    password: e.target.value,
                  }))
                }
                required
                className="w-full h-10 rounded-md bg-surface-container-low text-on-surface placeholder:text-outline border border-outline-variant px-3 font-body text-body-sm focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none transition-colors"
              />
            </label>

            <button
              type="submit"
              className="w-full h-10 rounded-full bg-primary text-on-primary hover:bg-secondary font-label text-label-md transition-colors duration-state-change active:scale-[0.98]"
            >
              Sign in
            </button>
          </form>

          {/* Register */}
          <div className="pt-4 border-t border-outline-variant flex items-center justify-center gap-1">
            <span className="font-body text-body-sm text-on-surface-variant">
              New to TALK?
            </span>

            <span
              onClick={() => navigate("/register")}
              className="font-label text-label-md text-primary hover:underline cursor-pointer"
            >
              Create an account
            </span>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
