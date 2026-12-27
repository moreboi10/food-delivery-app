// import React from 'react'
import { useState } from "react";
import { GiFoodTruck } from "react-icons/gi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import "./AuthPages.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, restaurantId } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const session = await login(email, password);
      navigate(
        session.role === "RESTAURANT"
          ? restaurantId
            ? "/restaurant/dashboard"
            : "/restaurant/setup"
          : "/",
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page bg-radial-glow">
      <section className="auth-card card-glass-maroon" aria-labelledby="login-title">
        <div className="auth-brand">
          <span className="auth-brand-icon"><GiFoodTruck aria-hidden="true" /></span>
          <span>Foodies</span>
        </div>
        <h1 id="login-title" className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to continue to your account.</p>
        {location.state?.passwordResetSuccess && (
          <div className="auth-notice auth-notice-success" role="status">
            {location.state.passwordResetSuccess}
          </div>
        )}

        <form className="auth-form" onSubmit={onSubmitHandler}>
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
            />
          </label>
          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
            />
          </label>
          <div className="auth-forgot-password">
            <Link
              className="auth-forgot-link"
              to="/forgot-password"
            >
              Forgot password?
            </Link>
          </div>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">
          New to Foodies? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
};

export default Login;
