import { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import { Outlet } from "react-router-dom";
import "./AdminLayout.css";
import AdminNavbar from "./AdminNavbar";

const AdminLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="admin-layout">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="admin-drawer-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      <aside className={`admin-sidebar-container ${mobileMenuOpen ? "is-open" : ""}`}>
        <AdminSidebar onNavigate={() => setMobileMenuOpen(false)} />
      </aside>
      <div className="admin-main">
        <AdminNavbar
          onMenuClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
          mobileMenuOpen={mobileMenuOpen}
        />
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;