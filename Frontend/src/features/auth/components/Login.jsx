import React from "react";
import { useLogin } from "../hooks/useLogin";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const { inputs, setInputs, error, success, handleSubmit, isPending } =
    useLogin();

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
              disabled={isPending}
              className="w-full h-10 rounded-full bg-primary text-on-primary hover:bg-secondary font-label text-label-md transition-colors duration-state-change active:scale-[0.98]"
            >
              {isPending ? "Signing in..." : "Sign in"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-outline-variant" />
            <span className="font-label text-label-sm text-outline">or</span>
            <div className="flex-1 h-px bg-outline-variant" />
          </div>

          {/* Google */}
          <a
            href={`${import.meta.env.VITE_API_URL}/api/auth/google`}
            className="w-full h-10 rounded-full border border-outline-variant bg-surface-container-lowest hover:bg-surface-container flex items-center justify-center gap-2 font-label text-label-md text-on-surface transition-colors duration-state-change active:scale-[0.98]"
          >
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path
                fill="#FFC107"
                d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.5 6.5 29.5 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.4-.4-3.5z"
              />
              <path
                fill="#FF3D00"
                d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.5 6.5 29.5 4.5 24 4.5c-7.7 0-14.4 4.4-17.7 10.2z"
              />
              <path
                fill="#4CAF50"
                d="M24 43.5c5.4 0 10.3-2.1 14-5.4l-6.5-5.5c-2 1.5-4.6 2.4-7.5 2.4-5.3 0-9.7-3.4-11.3-8l-6.5 5C9.5 39 16.2 43.5 24 43.5z"
              />
              <path
                fill="#1976D2"
                d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4 5.5l6.5 5.5c-.5.4 6.7-4.9 6.7-15 0-1.2-.1-2.4-.4-3.5z"
              />
            </svg>
            <span>Continue with Google</span>
          </a>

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
