import { useState } from "react";
import { LogOut, Search, ShoppingCart, UserRound, UtensilsCrossed } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useCart } from "../../context/CartContext.jsx";
import "./Header.css";

export default function Header() {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const [search, setSearch] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(`/menu?search=${encodeURIComponent(search.trim())}`);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="site-brand" to="/" aria-label="Foodies home">
          <span className="site-brand-mark" aria-hidden="true">
            <UtensilsCrossed size={19} />
          </span>
          <span>Foodies</span>
        </Link>

        <nav className="site-nav" aria-label="Main navigation">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/menu">Menu</NavLink>
          <NavLink to="/orders">Orders</NavLink>
        </nav>

        <form className="header-search" role="search" onSubmit={handleSearch}>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search food"
            aria-label="Search food"
          />
          <button type="submit" aria-label="Submit search">
            <Search size={18} />
          </button>
        </form>

        <div className="site-actions">
          <Link className="header-cart" to="/cart" aria-label={`Cart, ${totalItems} items`}>
            <ShoppingCart size={21} />
            <span className="cart-count">{totalItems}</span>
          </Link>
          {isAuthenticated ? (
            <>
              <Link className="header-profile" to="/profile">
                <UserRound size={18} />
                <span>Profile</span>
              </Link>
              <button className="header-action" type="button" onClick={handleLogout}>
                <LogOut size={17} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link className="header-action header-login" to="/login">
              <UserRound size={18} />
              <span>Log in</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
