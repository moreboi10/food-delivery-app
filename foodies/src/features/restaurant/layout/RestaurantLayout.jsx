import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Utensils,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import "./RestaurantLayout.css";

const navigation = [
  { to: "/restaurant/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { to: "/restaurant/foods", label: "Manage Foods", Icon: Utensils },
  { to: "/restaurant/orders", label: "Orders", Icon: ClipboardList },
];

export default function RestaurantLayout() {
  const navigate = useNavigate();
  const { email, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="restaurant-shell">
      {mobileMenuOpen && (
        <button
          className="restaurant-drawer-backdrop"
          type="button"
          aria-label="Close restaurant navigation"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      <aside className={`restaurant-sidebar${mobileMenuOpen ? " is-open" : ""}`}>
        <NavLink className="restaurant-brand" to="/restaurant/dashboard">
          <span className="restaurant-brand-mark">F</span>
          <span>Foodies</span>
        </NavLink>

        <p className="restaurant-sidebar-label">Workspace</p>
        <nav className="restaurant-sidebar-nav" aria-label="Restaurant navigation">
          {navigation.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `restaurant-sidebar-link${isActive ? " active" : ""}`
              }
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button
          className="restaurant-sidebar-logout"
          type="button"
          onClick={handleLogout}
        >
          <LogOut size={18} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </aside>

      <div className="restaurant-workspace">
        <header className="restaurant-topbar">
          <div>
            <button
              className="restaurant-menu-button"
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
            <p className="restaurant-topbar-eyebrow">Restaurant owner</p>
            <h1>Management workspace</h1>
          </div>
          <span className="restaurant-account-email">{email}</span>
        </header>
        <div className="restaurant-main">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
