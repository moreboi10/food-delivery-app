import { Search, Bell, ChevronDown, Menu, X } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";

export default function AdminNavbar({
  onSearch,
  notificationCount = 1,
  onMenuClick,
  mobileMenuOpen,
}) {
  const { email } = useAuth();
  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between gap-3 border-b border-wine-500/40 bg-wine-900/90 px-4 sm:px-6 backdrop-blur">
      <button
        type="button"
        aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={mobileMenuOpen}
        onClick={onMenuClick}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gold transition hover:bg-wine-700 md:hidden"
      >
        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {/* Search Bar */}
      <div className="relative hidden w-full max-w-sm sm:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
        <input
          type="text"
          placeholder="Search orders, restaurants..."
          onChange={(e) => onSearch?.(e.target.value)}
          className="h-10 w-full rounded-lg border border-white/15 bg-obsidian pl-9 pr-4 text-sm text-white placeholder:text-white/45 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
        />
      </div>

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-lg text-white transition hover:bg-wine-700"
        >
          <Bell className="h-5 w-5" />
          {notificationCount > 0 && (
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-obsidian bg-gold" />
          )}
        </button>

        <button
          type="button"
          className="flex items-center gap-2.5 rounded-lg px-2 py-1 transition hover:bg-wine-700"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-sm font-semibold text-obsidian">
            {email?.charAt(0).toUpperCase() || "A"}
          </div>
          <div className="hidden text-left leading-tight sm:block">
            <p className="max-w-48 truncate text-sm font-semibold text-white">
              {email || "Admin"}
            </p>
            <p className="text-xs text-white/60">Administrator</p>
          </div>
          <ChevronDown className="h-4 w-4 text-white/60" />
        </button>
      </div>
    </header>
  );
}