import { Link } from "react-router-dom";
import "./AccountShell.css";

const ACCOUNT_TABS = [
  { id: "profile", label: "Profile", to: "/account" },
  { id: "orders", label: "Orders", to: "/account/orders" },
  { id: "addresses", label: "Addresses", to: "/account/addresses" },
  { id: "wishlist", label: "Wishlist", to: "/wishlist" },
  { id: "cart", label: "Shopping bag", to: "/cart" },
];

export default function AccountShell({
  activeTab,
  eyebrow,
  title,
  subtitle,
  action,
  breadcrumbs,
  onSignOut,
  isSigningOut = false,
  className = "",
  children,
}) {
  return (
    <div className={`zac-shell${className ? ` ${className}` : ""}`}>
      <main className="zac-main">
        {Array.isArray(breadcrumbs) && breadcrumbs.length > 0 && (
          <nav className="zac-breadcrumbs" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, idx) => (
              <span key={idx} className="zac-crumb-item">
                {idx > 0 && <span className="zac-crumb-sep" aria-hidden="true">/</span>}
                {crumb.to ? (
                  <Link to={crumb.to}>{crumb.label}</Link>
                ) : (
                  <span aria-current="page">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        <header className="zac-masthead">
          <div className="zac-masthead-copy">
            {eyebrow && <p className="zac-eyebrow">{eyebrow}</p>}
            <h1 className="zac-title">{title}</h1>
            {subtitle && <p className="zac-subtitle">{subtitle}</p>}
          </div>
          {action && <div className="zac-masthead-action">{action}</div>}
        </header>

        <div className="zac-nav-bar">
          <nav className="zac-tabs" aria-label="Account sections">
            {ACCOUNT_TABS.map((tab) => (
              <Link
                key={tab.id}
                to={tab.to}
                className={`zac-tab${activeTab === tab.id ? " is-active" : ""}`}
                aria-current={activeTab === tab.id ? "page" : undefined}
              >
                {tab.label}
              </Link>
            ))}
          </nav>

          {onSignOut && (
            <button
              type="button"
              className="zac-signout"
              onClick={onSignOut}
              disabled={isSigningOut}
            >
              {isSigningOut ? "Signing out…" : "Sign out"}
            </button>
          )}
        </div>

        <div className="zac-body">{children}</div>
      </main>

      <footer className="zac-footer">
        <Link className="zac-wordmark" to="/home" aria-label="loco_tns home">
          <img src="/images/loco-logo.png" alt="loco_tns" style={{ height: "28px", width: "auto", display: "block" }} />
        </Link>
        <span>Curated Everyday Technology</span>
        <Link to="/shop">Explore the collection →</Link>
      </footer>
    </div>
  );
}
