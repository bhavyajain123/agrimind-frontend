
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/common/Logo";
import { useAuth } from "../context/AuthContext";
import { getAuthErrorMessage, resetPassword } from "../services/auth.service";
import toast from "react-hot-toast";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
const [existingPassword, setExistingPassword] = useState("");

  const { login } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

await login({
  email: email.trim(),
  password,
  existingPassword,
});

      toast.success("Login successful! Welcome to AgriMind.");
      nav("/", { replace: true });
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        "Login failed. Please check your credentials."
      );

      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const forgotPassword = async () => {
    if (isSubmitting) return;

    if (!email.trim()) {
      toast.error("Enter your email address first.");
      return;
    }

    try {
      setIsSubmitting(true);
      await resetPassword(email);
      toast.success(
        "If this email has an account, a reset link is on its way. Check Spam too."
      );
    } catch (error) {
      toast.error(getAuthErrorMessage(error, "Could not send the reset email."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <Logo />

        <div className="auth-art">
          <div className="auth-leaf">🌱</div>
          <h2>
            Grow smarter.
            <br />
            Harvest better.
          </h2>
          <p>
            Your farm's intelligent companion, from soil to harvest.
          </p>
        </div>

        <small>© 2026 AgriMind · Smart farming, made simple</small>
      </div>

      <form className="auth-form" onSubmit={submit}>
        <span className="eyebrow">WELCOME BACK</span>

        <h1>Sign in to your farm</h1>

        <p>
          Enter your details to access your AgriMind workspace.
        </p>

        <label className="field">
          <span>Email address</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />
        </label>

<label className="field">
  <span>Old AgriMind password (first-time linking only)</span>
  <input
    type="password"
    value={existingPassword}
    onChange={(e) => setExistingPassword(e.target.value)}
    placeholder="Your previous AgriMind password"
    autoComplete="current-password"
  />
</label>


        <button
          type="submit"
          className="btn btn-primary full-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>

        <div className="auth-switch">
          <button
            type="button"
            onClick={forgotPassword}
            disabled={isSubmitting}
            style={{
              border: 0,
              padding: 0,
              background: "none",
              color: "inherit",
              font: "inherit",
              textDecoration: "underline",
              cursor: "pointer",
            }}
          >
            Forgot password?
          </button>
        </div>

        <div className="auth-switch">
          New to AgriMind? <Link to="/register">Create an account</Link>
        </div>

        <small className="demo-note">
          Securely sign in to your AgriMind account.
        </small>
      </form>
    </div>
  );
}
