import { useEffect, useMemo, useState } from "react";
import { LoaderCircle, Search } from "lucide-react";
import { adminUserService } from "../../services/adminUserService";

function getRole(user) {
  return String(user.role || "UNKNOWN").replace(/^ROLE_/, "").toUpperCase();
}

function roleClass(role) {
  if (role === "ADMIN") return "bg-gold/15 text-gold";
  if (role === "RESTAURANT") return "bg-wine-600 text-white/80";
  if (role === "USER") return "bg-emerald-500/15 text-emerald-200";
  return "bg-white/10 text-white/65";
}

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    adminUserService
      .getAllUsers()
      .then((response) => {
        if (!Array.isArray(response)) {
          throw new Error("The users API returned an unexpected response.");
        }
        if (active) setUsers(response);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load users.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const name = user.name || user.fullName || "";
      return (
        name.toLowerCase().includes(query) ||
        String(user.email || "").toLowerCase().includes(query)
      );
    });
  }, [users, search]);

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-white">Users</h1>
        </div>
        <label className="relative block w-full sm:max-w-sm">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/55"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email"
            aria-label="Search users by name or email"
            className="h-11 w-full rounded-lg border border-white/15 bg-obsidian pl-10 pr-4 text-sm text-white outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
          />
        </label>
      </header>

      {error && (
        <div role="alert" className="rounded-lg border border-red-300/25 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-wine-500/35 bg-wine-700">
        <div className="hidden md:block">
          <table className="w-full table-fixed text-left text-sm">
            <thead className="border-b border-wine-500/25 bg-obsidian text-xs uppercase tracking-wide text-white/60">
              <tr>
                <th scope="col" className="px-5 py-4 font-semibold">Name</th>
                <th scope="col" className="px-5 py-4 font-semibold">Email</th>
                <th scope="col" className="px-5 py-4 font-semibold">Contact</th>
                <th scope="col" className="px-5 py-4 font-semibold">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wine-500/25">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-5 py-12 text-center text-white/65">
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle size={18} className="animate-spin" />
                      Loading users...
                    </span>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-5 py-12 text-center text-white/65">
                    {error
                      ? "Users could not be loaded."
                      : users.length === 0
                        ? "No users found."
                        : "No users match your search."}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const role = getRole(user);
                  return (
                    <tr key={user.id || user.userId || user.email}>
                      <td className="px-5 py-4 font-medium text-white">
                        {user.name || user.fullName || "Unnamed user"}
                      </td>
                      <td className="break-all px-5 py-4 text-white/70">{user.email || "—"}</td>
                      <td className="px-5 py-4 text-white/70">{user.contact ?? "—"}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${roleClass(role)}`}>
                          {role}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="divide-y divide-wine-500/25 md:hidden">
          {loading ? (
            <div className="flex items-center justify-center gap-2 px-5 py-12 text-sm text-white/65">
              <LoaderCircle size={18} className="animate-spin" />
              Loading users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-white/65">
              {error
                ? "Users could not be loaded."
                : users.length === 0
                  ? "No users found."
                  : "No users match your search."}
            </p>
          ) : (
            filteredUsers.map((user) => {
              const role = getRole(user);
              return (
                <article key={user.id || user.userId || user.email} className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="min-w-0 break-words font-semibold text-white">
                      {user.name || user.fullName || "Unnamed user"}
                    </h2>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${roleClass(role)}`}>
                      {role}
                    </span>
                  </div>
                  <p className="break-all text-sm text-white/70">{user.email || "—"}</p>
                  <p className="text-sm text-white/70">Contact: {user.contact ?? "—"}</p>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
