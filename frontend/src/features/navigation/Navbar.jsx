import { useContext, useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../auth/context/AuthContext";
import { useCart } from "../cart/hooks/useCart";
import NavFish from "./NavFish";
import logoWithoutFishSvg from "../../../../Logo-Without-Fish-Transparent-Black.svg?raw";
import "./Navbar.css";

const BRAND = "loco_tns";
const LOGO_WITHOUT_FISH_CONTENT = logoWithoutFishSvg
  .replace(/^<svg[^>]*>/, "")
  .replace(/<\/svg>\s*$/, "")
  .replace(/<title>[\s\S]*?<\/title>/, "")
  .replaceAll('fill="#000000"', 'fill="currentColor"');

function Icon({ size = 18, children, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

const SearchIcon = (p) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
);
const UserIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
  </Icon>
);
const BagIcon = (p) => (
  <Icon {...p}>
    <path d="M6 7h12l1 13H5L6 7z" />
    <path d="M9 7a3 3 0 0 1 6 0" />
  </Icon>
);
const TruckIcon = (p) => (
  <Icon {...p}>
    <path d="M2 6h11v10H2zM13 9h4l3 3v4h-7" />
    <circle cx="6.5" cy="17.5" r="1.5" />
    <circle cx="16.5" cy="17.5" r="1.5" />
  </Icon>
);
const StarIcon = (p) => (
  <Icon {...p}>
    <path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M19 5l-3.5 3.5M8.5 15.5 5 19" />
  </Icon>
);
const InstagramIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
  </Icon>
);
const TiktokIcon = (p) => (
  <Icon {...p}>
    <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
    <path d="M14 3c.4 2.4 2 4 4.5 4.2" />
  </Icon>
);
const YoutubeIcon = (p) => (
  <Icon {...p}>
    <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
    <path d="m10 9.5 5 2.5-5 2.5z" fill="currentColor" />
  </Icon>
);
const MenuIcon = (p) => (
  <Icon {...p} strokeWidth="1.8">
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </Icon>
);
const CloseIcon = (p) => (
  <Icon {...p} strokeWidth="1.8">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Icon>
);

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { itemCount, openCart } = useCart();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navRef = useRef(null);
  const logoRef = useRef(null);
  const toolsRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Close menus on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile/account menus on Escape
  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  const closeMenus = () => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const handleSectionLink = (event, sectionId) => {
    event.preventDefault();
    closeMenus();
    if (location.pathname === "/home" || location.pathname === "/") {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    navigate("/home");
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  const handleSearchClick = () => {
    closeMenus();
    const shopSearch = document.getElementById("sp-search-input");
    if (location.pathname === "/shop" && shopSearch) {
      shopSearch.scrollIntoView({ behavior: "smooth", block: "center" });
      shopSearch.focus({ preventScroll: true });
      return;
    }
    navigate("/shop");
    window.setTimeout(() => {
      const el = document.getElementById("sp-search-input");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus({ preventScroll: true });
      }
    }, 120);
  };

  const handleSignOut = async () => {
    closeMenus();
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  const isHomeActive = location.pathname === "/home" || location.pathname === "/";
  const isShopActive = location.pathname === "/shop" || location.pathname.startsWith("/products/");
  const isCustomizerActive = location.pathname === "/customize/air-force-1";
  const isAdminActive = location.pathname.startsWith("/admin");

  return (
    <header className="lt-header" role="banner">
      {/* Top announcement bar */}
      <div className="lt-topbar">
        <div className="lt-topbar-left">
          <p>
            <TruckIcon size={18} /> Free delivery across Tunisia
          </p>
          <span className="lt-sep" aria-hidden="true" />
          <p>
            <StarIcon size={16} /> Limited drops
          </p>
        </div>
        <div className="lt-topbar-right">
          <span>Follow us:</span>
          <a href="#contact" onClick={(e) => handleSectionLink(e, "contact")} aria-label="Instagram">
            <InstagramIcon size={16} />
          </a>
          <a href="#contact" onClick={(e) => handleSectionLink(e, "contact")} aria-label="TikTok">
            <TiktokIcon size={16} />
          </a>
          <a href="#contact" onClick={(e) => handleSectionLink(e, "contact")} aria-label="YouTube">
            <YoutubeIcon size={16} />
          </a>
        </div>
      </div>

      {/* Main navigation bar */}
      <nav className="lt-nav" aria-label="Main" ref={navRef}>
        <NavFish navRef={navRef} logoRef={logoRef} toolsRef={toolsRef} />
        <Link ref={logoRef} to="/home" className="lt-logo" onClick={closeMenus} aria-label={`${BRAND} home`}>
          <svg
            className="lt-logo-img"
            viewBox="0 0 784 304"
            width="784"
            height="304"
            fill="currentColor"
            aria-hidden="true"
            focusable="false"
            dangerouslySetInnerHTML={{ __html: LOGO_WITHOUT_FISH_CONTENT }}
          />
        </Link>

        <ul className="lt-links">
          <li>
            <NavLink
              to="/home"
              className={() => (isHomeActive ? "is-active" : "")}
              onClick={closeMenus}
            >
              Home
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/shop"
              className={() => (isShopActive ? "is-active" : "")}
              onClick={closeMenus}
            >
              Shop
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/customize/air-force-1"
              className={() => (isCustomizerActive ? "is-active" : "")}
              onClick={closeMenus}
            >
              Customize
            </NavLink>
          </li>
          <li>
            <a href="/home#about" onClick={(e) => handleSectionLink(e, "about")}>
              About
            </a>
          </li>
          <li>
            <a href="/home#contact" onClick={(e) => handleSectionLink(e, "contact")}>
              Contact
            </a>
          </li>
        </ul>

        <div className="lt-nav-tools" ref={toolsRef}>
          <button
            type="button"
            className="lt-icon-btn"
            aria-label="Search"
            onClick={handleSearchClick}
          >
            <SearchIcon size={24} />
          </button>

          {user ? (
            <div className="lt-user-wrap" ref={menuRef}>
              <button
                type="button"
                className="lt-icon-btn"
                aria-label="Account menu"
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                onClick={() => setUserMenuOpen((open) => !open)}
              >
                <UserIcon size={24} />
                <span className="lt-user-dot" aria-hidden="true" />
              </button>

              {userMenuOpen && (
                <div className="lt-dropdown" role="menu">
                  <div className="lt-dropdown-head">
                    <span className="lt-dropdown-label">Signed in as</span>
                    <p className="lt-dropdown-email">{user.email}</p>
                  </div>
                  {user.role === "ADMIN" && (
                    <Link
                      to="/admin"
                      className="lt-dropdown-item"
                      role="menuitem"
                      onClick={closeMenus}
                    >
                      Admin dashboard
                    </Link>
                  )}
                  <Link to="/account" className="lt-dropdown-item" role="menuitem" onClick={closeMenus}>
                    Profile Details
                  </Link>
                  <Link
                    to="/account/orders"
                    className="lt-dropdown-item"
                    role="menuitem"
                    onClick={closeMenus}
                  >
                    Order History
                  </Link>
                  <Link
                    to="/account/addresses"
                    className="lt-dropdown-item"
                    role="menuitem"
                    onClick={closeMenus}
                  >
                    Saved Addresses
                  </Link>
                  <Link to="/wishlist" className="lt-dropdown-item" role="menuitem" onClick={closeMenus}>
                    Wishlist
                  </Link>
                  <div className="lt-dropdown-divider" />
                  <button
                    type="button"
                    className="lt-dropdown-item lt-dropdown-item--danger"
                    role="menuitem"
                    onClick={handleSignOut}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="lt-icon-btn"
              aria-label="Sign in"
              onClick={closeMenus}
            >
              <UserIcon size={24} />
            </Link>
          )}

          <button
            type="button"
            className="lt-icon-btn"
            aria-label={`Open cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
            aria-haspopup="dialog"
            onClick={() => {
              closeMenus();
              openCart();
            }}
          >
            <BagIcon size={24} />
            <span className="lt-badge-count">{itemCount}</span>
          </button>

          <button
            type="button"
            className="lt-icon-btn lt-mobile-toggle"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="lt-mobile-menu" role="navigation" aria-label="Mobile navigation">
          <Link
            to="/home"
            className={isHomeActive ? "is-active" : ""}
            onClick={closeMenus}
          >
            Home
          </Link>
          <Link
            to="/shop"
            className={isShopActive ? "is-active" : ""}
            onClick={closeMenus}
          >
            Shop
          </Link>
          <Link
            to="/customize/air-force-1"
            className={isCustomizerActive ? "is-active" : ""}
            onClick={closeMenus}
          >
            Customize
          </Link>
          <a href="/home#about" onClick={(e) => handleSectionLink(e, "about")}>
            About
          </a>
          <a href="/home#contact" onClick={(e) => handleSectionLink(e, "contact")}>
            Contact
          </a>
          <div className="lt-mobile-divider" />
          {user ? (
            <>
              {user.role === "ADMIN" && (
                <Link
                  to="/admin"
                  className={isAdminActive ? "is-active" : ""}
                  onClick={closeMenus}
                >
                  Admin dashboard
                </Link>
              )}
              <Link to="/account" onClick={closeMenus}>
                Profile Details
              </Link>
              <Link to="/account/orders" onClick={closeMenus}>
                Order History
              </Link>
              <Link to="/account/addresses" onClick={closeMenus}>
                Saved Addresses
              </Link>
              <Link to="/wishlist" onClick={closeMenus}>
                Wishlist
              </Link>
              <button type="button" className="lt-mobile-signout" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenus}>
                Sign in
              </Link>
              <Link to="/register" onClick={closeMenus}>
                Create account
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
