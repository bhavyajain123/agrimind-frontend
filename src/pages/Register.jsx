
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/common/Logo";
import { useAuth } from "../context/AuthContext";
import { getAuthErrorMessage } from "../services/auth.service";
import toast from "react-hot-toast";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    try {
      setIsSubmitting(true);


const result = await register({
  name: name.trim(),
  email: email.trim(),
  password,
});

if (result?.verificationRequired) {
  toast.success(
    "Verification email sent! Verify your email, then sign in."
  );

  nav("/login", { replace: true });
  return;
}


      toast.success("Account created successfully! Welcome to AgriMind.");
      nav("/", { replace: true });
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        "Registration failed. Please try again."
      );

      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <Logo />

        <div className="auth-art">
          <div className="auth-leaf">🌾</div>
          <h2>
            A better season
            <br />
            starts here.
          </h2>
          <p>
            Bring your farm data, AI insights and daily decisions together.
          </p>
        </div>

        <small>© 2026 AgriMind · Smart farming, made simple</small>
      </div>

      <form className="auth-form" onSubmit={submit}>
        <span className="eyebrow">GET STARTED</span>

        <h1>Create your account</h1>

        <p>Set up your AgriMind workspace in a few steps.</p>

        <label className="field">
          <span>Full name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
            minLength={2}
            maxLength={50}
            required
          />
        </label>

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
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            required
          />
        </label>

        <button
          type="submit"
          className="btn btn-primary full-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>

        <div className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>

        <small className="demo-note">
          Create your AgriMind account to get started.
        </small>
      </form>
    </div>
  );
}
