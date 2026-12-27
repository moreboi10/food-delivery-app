import { useState } from "react";
import { GiFoodTruck } from "react-icons/gi";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService.js";
import "./AuthPages.css";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const requestReset = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await authService.forgotPassword(email);
      setNotice(response?.message || "Reset code generated. Check server logs/email.");
      setStep(2);
    } catch (requestError) {
      setError(requestError.message || "Unable to request a reset code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword({ email, token, newPassword });
      navigate("/login", {
        replace: true,
        state: { passwordResetSuccess: "Password reset successfully. Please sign in." },
      });
    } catch (requestError) {
      setError(requestError.message || "Unable to reset your password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page bg-radial-glow">
      <section className="auth-card card-glass-maroon" aria-labelledby="forgot-password-title">
        <div className="auth-brand">
          <span className="auth-brand-icon"><GiFoodTruck aria-hidden="true" /></span>
          <span>Foodies</span>
        </div>
        <h1 id="forgot-password-title" className="auth-title">
          {step === 1 ? "Forgot your password?" : "Reset your password"}
        </h1>
        <p className="auth-subtitle">
          {step === 1
            ? "Enter your email and we’ll help you get back into your account."
            : "Enter the reset code and choose a new password."}
        </p>

        {step === 2 && (
          <div className="auth-notice" role="status">
            {notice}
          </div>
        )}

        {step === 1 ? (
          <form className="auth-form" onSubmit={requestReset}>
            <label className="auth-field">
              <span>Email address</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                disabled={loading}
              />
            </label>
            {error && <div className="auth-error" role="alert">{error}</div>}
            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Code"}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={resetPassword}>
            <label className="auth-field">
              <span>Reset code</span>
              <input
                type="text"
                name="token"
                autoComplete="one-time-code"
                value={token}
                onChange={(event) => setToken(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit reset code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                minLength={6}
                maxLength={6}
                required
                disabled={loading}
              />
            </label>
            <label className="auth-field">
              <span>New password</span>
              <input
                type="password"
                name="newPassword"
                autoComplete="new-password"
                minLength={6}
                maxLength={15}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Enter a new password"
                required
                disabled={loading}
              />
            </label>
            <label className="auth-field">
              <span>Confirm new password</span>
              <input
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                minLength={6}
                maxLength={15}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm your new password"
                required
                disabled={loading}
              />
            </label>
            {error && <div className="auth-error" role="alert">{error}</div>}
            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        <p className="auth-switch">
          <Link to="/login">Back to Sign In</Link>
        </p>
      </section>
    </main>
  );
};

export default ForgotPassword;
