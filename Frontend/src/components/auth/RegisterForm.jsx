import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiRequest from "../../services/api";

const defaultForm = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function RegisterForm({ setUser }) {
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [inputs, setInputs] = useState(defaultForm);
  const [image, setImage] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (inputs.password !== inputs.confirmPassword) {
      setError("passwords does not match");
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
      const res = await apiRequest("POST", formData, "/api/auth/register");

      if (!res.ok) {
        setError(res.data.message || "registration failed");
        return;
      }

      setSuccess(res.data.message || "registration successful");
      navigate("/");
      setInputs(defaultForm);
      setImage(null);
      setUser(res.data.user);
    } catch (err) {
      setError(err.message || " registration failed");
    }
  }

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

            <p className="font-body text-body-md text-on-surface-variant">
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

      {/* Registration */}
      <main className="min-h-screen flex items-center justify-center px-5 py-8 sm:px-8">
        <div className="w-full max-w-[420px] mx-auto flex flex-col gap-4">
          {/* Heading */}
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-accent-text">
              GET STARTED
            </span>

            <h2 className="font-headline text-headline-md text-on-surface">
              Create your space
            </h2>

            <p className="font-body text-body-sm text-on-surface-variant">
              Set up your profile and start conversations with your people.
            </p>
          </div>

          {/* Feedback */}
          {error && (
            <p
              role="alert"
              className="rounded-md border border-error/20 bg-error-container px-3 py-2 text-sm text-on-error-container"
            >
              {error}
            </p>
          )}

          {success && (
            <p
              role="status"
              className="rounded-md border border-outline-variant bg-secondary-container px-3 py-2 text-sm text-on-secondary-container"
            >
              {success}
            </p>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {/* Username and Email */}
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-label-md text-on-surface">
                  Username
                </span>

                <input
                  className="w-full h-10 rounded-md border border-outline-variant bg-surface-container-low px-3 font-body text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  name="username"
                  onChange={(e) => {
                    setInputs((old) => ({ ...old, username: e.target.value }));
                  }}
                  value={inputs.username}
                  placeholder="Username"
                  required
                  type="text"
                />
              </label>

              <label className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-label-md text-on-surface">
                  Email address
                </span>

                <input
                  className="w-full h-10 rounded-md border border-outline-variant bg-surface-container-low px-3 font-body text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  name="email"
                  onChange={(e) => {
                    setInputs((old) => ({ ...old, email: e.target.value }));
                  }}
                  value={inputs.email}
                  placeholder="you@example.com"
                  required
                  type="email"
                />
              </label>
            </div>

            {/* Profile Picture */}
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">
                Profile picture
                <span className="ml-1 font-body text-body-sm text-on-surface-variant">
                  (optional)
                </span>
              </span>

              <input
                className="w-full cursor-pointer rounded-md border border-dashed border-outline-variant bg-surface-container-low px-3 py-2 font-body text-body-sm text-on-surface-variant file:mr-2 file:cursor-pointer file:rounded-full file:border-0 file:bg-secondary-container file:px-3 file:py-1.5 file:font-label file:text-label-sm file:text-on-secondary-container hover:border-primary"
                name="profilePic"
                accept="image/*"
                onChange={(e) => {
                  setImage(e.target.files[0]);
                }}
                type="file"
              />

              {image && (
                <span className="font-body text-body-sm text-secondary">
                  Selected: {image.name}
                </span>
              )}
            </label>

            {/* Password Fields */}
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-label-md text-on-surface">
                  Password
                </span>

                <input
                  className="w-full h-10 rounded-md border border-outline-variant bg-surface-container-low px-3 font-body text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  name="password"
                  onChange={(e) => {
                    setInputs((old) => ({ ...old, password: e.target.value }));
                  }}
                  value={inputs.password}
                  placeholder="Password"
                  required
                  type="password"
                />
              </label>

              <label className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-label-md text-on-surface">
                  Confirm password
                </span>

                <input
                  className="w-full h-10 rounded-md border border-outline-variant bg-surface-container-low px-3 font-body text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  name="confirmPassword"
                  onChange={(e) => {
                    setInputs((old) => ({
                      ...old,
                      confirmPassword: e.target.value,
                    }));
                  }}
                  value={inputs.confirmPassword}
                  placeholder="Confirm"
                  required
                  type="password"
                />
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="mt-1 w-full h-10 rounded-full bg-primary text-on-primary font-label text-label-md transition-colors duration-150 hover:bg-secondary active:scale-[0.98]"
            >
              Create TALK account
            </button>
          </form>

          {/* Login Link */}
          <div className="flex items-center justify-center gap-1 border-t border-outline-variant pt-4">
            <span className="font-body text-body-sm text-on-surface-variant">
              Already have an account?
            </span>

            <button
              type="button"
              className="font-label text-label-md text-primary hover:text-accent transition-colors"
              onClick={() => navigate("/login")}
            >
              Sign in
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default RegisterForm;
