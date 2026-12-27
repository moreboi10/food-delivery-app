import { useState } from "react";
import { GiFoodTruck } from "react-icons/gi";
import { Link, useNavigate } from "react-router-dom";
import RoleToggle from "../components/RoleToggle.jsx";
import { authService } from "../services/authService.js";
import { useAuth } from "../../../context/AuthContext.jsx";
import "./AuthPages.css";

const Register = () => {
  const [data, setData] = useState({
    name: "",
    email: "",
    contact: "",
    role: "USER",
    password: "",
    confirmPassword: "",
  });
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((current) => ({ ...current, [name]: value }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setError("");
    if (data.password !== data.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const contactText = data.contact.trim();
    const contact = Number(contactText);
    if (!/^\d{10}$/.test(contactText) || !Number.isSafeInteger(contact)) {
      setError("Enter a valid contact number.");
      return;
    }

    setLoading(true);
    let accountCreated = false;
    try {
      await authService.register({
        name: data.name,
        email: data.email,
        contact,
        role: data.role,
        password: data.password,
      });
      accountCreated = true;

      if (data.role === "USER") {
        navigate("/login");
        return;
      }

      await login(data.email, data.password);
      navigate("/restaurant/setup");
    } catch (requestError) {
      const message = requestError.message || "Unable to register. Please try again.";
      setError(
        accountCreated && data.role === "RESTAURANT"
          ? `Account created, but automatic sign-in failed: ${message}`
          : message,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page bg-radial-glow">
      <section className="auth-card auth-card-register card-glass-maroon" aria-labelledby="register-title">
        <div className="auth-brand">
          <span className="auth-brand-icon"><GiFoodTruck aria-hidden="true" /></span>
          <span>Foodies</span>
        </div>
        <h1 id="register-title" className="auth-title">Create your account</h1>
        <p className="auth-subtitle">Join Foodies and find your next favourite.</p>

        <form className="auth-form" onSubmit={onSubmitHandler}>
          <RoleToggle
            role={data.role}
            onChange={(role) => setData((current) => ({ ...current, role }))}
          />
          <label className="auth-field">
            <span>Full Name</span>
            <input
              type="text"
              name="name"
              autoComplete="name"
              value={data.name}
              onChange={onChangeHandler}
              placeholder="Your full name"
              required
            />
          </label>
          <label className="auth-field">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={data.email}
              onChange={onChangeHandler}
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="auth-field">
            <span>Contact number</span>
            <input
              type="tel"
              name="contact"
              autoComplete="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              minLength={10}
              maxLength={10}
              value={data.contact}
              onChange={onChangeHandler}
              placeholder="9876543210"
              required
            />
          </label>
          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              value={data.password}
              onChange={onChangeHandler}
              placeholder="Create a password"
              minLength={6}
              maxLength={15}
              required
            />
          </label>
          <label className="auth-field">
            <span>Confirm password</span>
            <input
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              value={data.confirmPassword}
              onChange={onChangeHandler}
              placeholder="Confirm your password"
              required
            />
          </label>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
};

export default Register;
