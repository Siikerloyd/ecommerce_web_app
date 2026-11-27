import { useContext, useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../auth/context/AuthContext";
import CartButton from "../cart/components/CartButton";
import "./Navbar.css";

function ChevronDownIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Close menus when route changes
  useEffect(() => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Click outside to close user dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  const initials = user
    ? (user.first_name?.[0] || "") + (user.last_name?.[0] || "").toUpperCase() || "U"
    : "";

  const displayName = user
    ? user.first_name || user.email?.split("@")[0] || "Account"
    : "";

  return (
    <header className="zn-navbar" role="banner">
      {/* Brand Wordmark */}
      <Link to="/home" className="zn-brand" aria-label="ZENTO, Go to homepage">
        ZENTO<span className="zn-brand-dot">.</span>
      </Link>

      {/* Main Nav Links (Desktop) */}
      <nav className="zn-links" aria-label="Primary navigation">
        <NavLink
          to="/home"
          className={({ isActive }) => "zn-link" + (isActive ? " active" : "")}
        >
          Home
        </NavLink>
        <NavLink
          to="/shop"
          className={({ isActive }) => "zn-link" + (isActive ? " active" : "")}
        >
          Shop
        </NavLink>
        {user && (
          <>
            <NavLink
              to="/account/orders"
              className={({ isActive }) => "zn-link" + (isActive ? " active" : "")}
            >
              Orders
            </NavLink>
            <NavLink
              to="/wishlist"
              className={({ isActive }) => "zn-link" + (isActive ? " active" : "")}
            >
              Wishlist
            </NavLink>
          </>
        )}
      </nav>

      {/* Actions (Auth status + Cart trigger) */}
      <div className="zn-actions">
        {user ? (
          <div className="zn-user-wrapper" ref={menuRef}>
            <button
              className="zn-user-btn"
              type="button"
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
              aria-label="Account menu"
              onClick={() => setUserMenuOpen((open) => !open)}
            >
              <span className="zn-avatar">{initials}</span>
              <span className="zn-user-name">{displayName}</span>
              <ChevronDownIcon
                className={"zn-chevron" + (userMenuOpen ? " is-open" : "")}
              />
            </button>

            {userMenuOpen && (
              <div className="zn-dropdown" role="menu">
                <div className="zn-dropdown-header">
                  <p className="zn-dropdown-label">Signed in as</p>
                  <p className="zn-dropdown-email">{user.email}</p>
                </div>

                <Link
                  to="/account"
                  className="zn-dropdown-item"
                  role="menuitem"
                  onClick={() => setUserMenuOpen(false)}
                >
                  Profile Details
                </Link>
                <Link
                  to="/account/orders"
                  className="zn-dropdown-item"
                  role="menuitem"
                  onClick={() => setUserMenuOpen(false)}
                >
                  Order History
                </Link>
                <Link
                  to="/account/addresses"
                  className="zn-dropdown-item"
                  role="menuitem"
                  onClick={() => setUserMenuOpen(false)}
                >
                  Saved Addresses
                </Link>
                <Link
                  to="/wishlist"
                  className="zn-dropdown-item"
                  role="menuitem"
                  onClick={() => setUserMenuOpen(false)}
                >
                  Wishlist
                </Link>

                <div className="zn-dropdown-divider" />

                <button
                  type="button"
                  className="zn-dropdown-item zn-dropdown-item--signout"
                  role="menuitem"
                  onClick={handleSignOut}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="zn-guest-group">
            <Link to="/login" className="zn-signin">
              Sign in
            </Link>
            <Link to="/register" className="zn-signup">
              Sign up
            </Link>
          </div>
        )}

        {/* Global Cart Button */}
        <CartButton />

        {/* Mobile menu button */}
        <button
          className="zn-mobile-toggle"
          type="button"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <nav className="zn-mobile-menu" aria-label="Mobile navigation">
          <NavLink
            to="/home"
            className={({ isActive }) => "zn-mobile-link" + (isActive ? " active" : "")}
            onClick={() => setMobileMenuOpen(false)}
          >
            Home
          </NavLink>
          <NavLink
            to="/shop"
            className={({ isActive }) => "zn-mobile-link" + (isActive ? " active" : "")}
            onClick={() => setMobileMenuOpen(false)}
          >
            Shop
          </NavLink>
          {user ? (
            <>
              <NavLink
                to="/account"
                className={({ isActive }) => "zn-mobile-link" + (isActive ? " active" : "")}
                onClick={() => setMobileMenuOpen(false)}
              >
                Profile
              </NavLink>
              <NavLink
                to="/account/orders"
                className={({ isActive }) => "zn-mobile-link" + (isActive ? " active" : "")}
                onClick={() => setMobileMenuOpen(false)}
              >
                Orders
              </NavLink>
              <NavLink
                to="/account/addresses"
                className={({ isActive }) => "zn-mobile-link" + (isActive ? " active" : "")}
                onClick={() => setMobileMenuOpen(false)}
              >
                Addresses
              </NavLink>
              <NavLink
                to="/wishlist"
                className={({ isActive }) => "zn-mobile-link" + (isActive ? " active" : "")}
                onClick={() => setMobileMenuOpen(false)}
              >
                Wishlist
              </NavLink>
              <button
                type="button"
                className="zn-mobile-link"
                style={{ textAlign: "left", background: "none", border: "none", color: "#f85149", cursor: "pointer" }}
                onClick={handleSignOut}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="zn-mobile-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="zn-mobile-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Create Account
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
