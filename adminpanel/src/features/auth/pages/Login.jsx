import { useState } from "react";
import { GiFoodTruck } from "react-icons/gi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-radial-glow flex min-h-screen items-center justify-center px-4 py-10">
      <div className="card-glass-maroon admin-login-card w-full max-w-md rounded-2xl p-8 shadow-2xl">
        {/* Header */}
        <header className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-xl border border-gold/20 bg-wine-700 text-gold">
            <GiFoodTruck className="h-8 w-8" />
          </div>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-white">
            Foodies
          </h1>
          <span className="mt-1 rounded-full border border-gold/20 bg-wine-700 px-3 py-1 text-xs font-semibold text-gold">
            Admin Portal
          </span>
        </header>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-white/85"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="johndoe@gmail.com"
              className="h-11 w-full rounded-lg border border-white/15 bg-obsidian px-4 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-white/85"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-lg border border-white/15 bg-obsidian px-4 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
            />
          </div>

          <div className="flex items-center text-xs">
            <label className="flex items-center gap-2 text-white/65">
              <input
                type="checkbox"
                className="rounded border-white/20 accent-gold"
              />
              Remember me
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 h-11 w-full cursor-pointer rounded-lg bg-gold text-sm font-semibold text-obsidian transition hover:bg-amber active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Signing In..." : "Sign In to Admin Portal"}
          </button>
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-300/25 bg-red-950/40 px-3 py-2 text-sm text-red-200"
            >
              {error}
            </div>
          )}
        </form>
      </div>
    </main>
  );
};

export default Login;