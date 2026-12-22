import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../auth/context/AuthContext";
import { useWishlist } from "../../wishlist/hooks/useWishlist";
import "./account.css";

const BRAND = "loco_tns";
const ACCOUNT_IMG = `${import.meta.env.BASE_URL}account`;
const heroSneaker = `${ACCOUNT_IMG}/hero-sneaker.jpeg`;
const medina = `${ACCOUNT_IMG}/medina.jpeg`;
const rugBorder = `${ACCOUNT_IMG}/rug-border.png`;
const tornPaper = `${ACCOUNT_IMG}/torn-paper.png`;

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const PROFILE_FIELDS = [
  { name: "first_name", label: "First name", autoComplete: "given-name" },
  { name: "last_name", label: "Last name", autoComplete: "family-name" },
  { name: "email", label: "Email address", type: "email", autoComplete: "email" },
  { name: "phone_number", label: "Phone number", type: "tel", autoComplete: "tel" },
];

const FOOTER_COLS = [
  { title: "Shop", links: ["All Products", "New Arrivals", "Best Sellers", "Collections"] },
  { title: "About", links: ["Our Story", "Our Heritage", "Sustainability", "Blog"] },
  { title: "Customer Care", links: ["FAQ", "Shipping Info", "Returns & Exchanges", "Contact Us"] },
];

function getRoleLabel(role) {
  const roleLabels = {
    CUSTOMER: "Member",
    ADMIN: "Administrator",
    DELIVERY: "Delivery partner",
  };
  return roleLabels[role] ?? role;
}

function formatOrderDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

function formatPrice(value) {
  const price = Number(value);
  if (!Number.isFinite(price)) return "Price unavailable";
  return Math.round(price) + " TND";
}

function getPrimaryImage(images) {
  if (!Array.isArray(images)) return "";
  return images.find((image) => image.is_primary)?.image_url ?? images[0]?.image_url ?? "";
}

function getUserFacingError(error, fallback) {
  if (error instanceof TypeError) {
    return "Could not connect to the server. Check your connection and try again.";
  }
  return error instanceof Error ? error.message : fallback;
}

function getStatusTone(status) {
  const value = String(status ?? "").toLowerCase();
  if (value.includes("deliver")) return "is-delivered";
  if (value.includes("ship") || value.includes("out_for")) return "is-shipped";
  if (value.includes("process") || value.includes("pending") || value.includes("confirm") || value.includes("prepar")) {
    return "is-processing";
  }
  if (value.includes("cancel") || value.includes("fail")) return "is-cancelled";
  return "is-neutral";
}

function getStatusLabel(status) {
  const map = {
    PENDING: "Processing",
    CONFIRMED: "Confirmed",
    PREPARING: "Preparing",
    SHIPPED: "Shipped",
    OUT_FOR_DELIVERY: "On the way",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
  };
  return map[status] ?? (status ? String(status).replaceAll("_", " ") : "Status unavailable");
}

function getInitials(profile) {
  const first = String(profile.first_name ?? "").trim()[0] ?? "";
  const last = String(profile.last_name ?? "").trim()[0] ?? "";
  return (first + last).toUpperCase() || "?";
}

function Icon({ name, size = 18 }) {
  const paths = {
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
      </>
    ),
    box: (
      <>
        <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
        <path d="m3 8 9 5 9-5M12 13v8" />
      </>
    ),
    pin: (
      <>
        <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </>
    ),
    heart: (
      <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.3 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
      </>
    ),
    out: (
      <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="m16 17 5-5-5-5M21 12H9" />
      </>
    ),
    diamond: (
      <>
        <path d="M6 3h12l4 6-10 12L2 9l4-6Z" />
        <path d="M2 9h20" />
      </>
    ),
    ornament: (
      <>
        <path d="M12 2.5 21.5 12 12 21.5 2.5 12z" />
        <path d="M12 6.8 17.2 12 12 17.2 6.8 12z" />
        <path d="M12 10.2 13.8 12 12 13.8 10.2 12z" fill="currentColor" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
      </>
    ),
    tiktok: (
      <>
        <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
        <path d="M14 3c.4 2.4 2 4 4.5 4.2" />
      </>
    ),
    youtube: (
      <>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="m10 9.5 5 2.5-5 2.5z" fill="currentColor" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function OrderThumb({ image, label }) {
  const [failed, setFailed] = useState(false);

  return (
    <span className="za-order-thumb">
      {image && !failed ? (
        <img
          src={image}
          alt={label || "Order item"}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="za-order-thumb-fallback" aria-hidden="true">
          <Icon name="ornament" size={20} />
        </span>
      )}
    </span>
  );
}

export default function Account() {
  const { logout, user, setUser } = useContext(AuthContext);
  const { savedProductIds, loading: isWishlistLoading } = useWishlist(user?.user_id);
  const profile = user ?? {};
  const navigate = useNavigate();
  const [draft, setDraft] = useState(profile);
  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("status");
  const [orders, setOrders] = useState([]);
  const [orderImages, setOrderImages] = useState({});
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [ordersReload, setOrdersReload] = useState(0);
  const [addresses, setAddresses] = useState([]);
  const [isAddressesLoading, setIsAddressesLoading] = useState(true);
  const [addressesError, setAddressesError] = useState("");
  const [addressesReload, setAddressesReload] = useState(0);
  const [activeNav, setActiveNav] = useState("account");

  function startEditing() {
    setDraft(profile);
    setErrors({});
    setNotice("");
    setIsEditing(true);
  }

  function openSettings() {
    setActiveNav("settings");
    startEditing();
    window.setTimeout(() => {
      document.getElementById("profile")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  }

  function cancelEditing() {
    setDraft(profile);
    setErrors({});
    setNotice("");
    setIsEditing(false);
    setActiveNav("account");
  }

  function updateDraft(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validateDraft() {
    const nextErrors = {};
    const firstName = String(draft.first_name ?? "").trim();
    const lastName = String(draft.last_name ?? "").trim();
    const email = String(draft.email ?? "").trim();
    const phone = String(draft.phone_number ?? "").trim();
    const normalizedPhone = phone.replace(/[\s()+-]/g, "");

    if (firstName.length < 2 || firstName.length > 50) {
      nextErrors.first_name = "Use between 2 and 50 characters.";
    }
    if (lastName.length < 2 || lastName.length > 50) {
      nextErrors.last_name = "Use between 2 and 50 characters.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 100) {
      nextErrors.email = "Enter a valid email address (up to 100 characters).";
    }
    if (!/^[0-9\s()+-]+$/.test(phone) || normalizedPhone.length < 8 || normalizedPhone.length > 20) {
      nextErrors.phone_number = "Enter a phone number containing 8 to 20 digits.";
    }

    return nextErrors;
  }

  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrders() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/orders`, {
          credentials: "include",
          signal: controller.signal,
        });
        let data;
        try {
          data = await response.json();
        } catch {
          throw new Error("The orders response was not valid JSON.");
        }

        if (!response.ok) {
          throw new Error(data.message || `Could not load orders (${response.status}).`);
        }
        if (!Array.isArray(data.result)) {
          throw new Error("The orders response was not in the expected format.");
        }
        if (!controller.signal.aborted) {
          setOrders(data.result);
          setOrdersError("");
        }

        // Hydrate thumbnails for the 3 most recent orders using existing /api/products/:id/images
        const recentProductIds = Array.from(
          new Set(
            data.result
              .slice(0, 3)
              .map((order) => order.items?.[0]?.product_id)
              .filter((id) => id !== null && id !== undefined),
          ),
        );

        if (recentProductIds.length > 0) {
          const entries = await Promise.all(
            recentProductIds.map(async (productId) => {
              try {
                const imgRes = await fetch(`${API_BASE_URL}/api/products/${productId}/images`, {
                  signal: controller.signal,
                });
                if (!imgRes.ok) return [productId, ""];
                const imgData = await imgRes.json();
                return [productId, getPrimaryImage(imgData.result)];
              } catch (imgErr) {
                if (imgErr.name === "AbortError") throw imgErr;
                return [productId, ""];
              }
            }),
          );
          if (!controller.signal.aborted) {
            setOrderImages(Object.fromEntries(entries));
          }
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Could not load orders:", error);
          setOrdersError(
            getUserFacingError(error, "Could not load your orders. Please try again."),
          );
        }
      } finally {
        if (!controller.signal.aborted) setIsOrdersLoading(false);
      }
    }

    fetchOrders();
    return () => controller.abort();
  }, [ordersReload]);

  useEffect(() => {
    let isActive = true;

    async function fetchAddresses() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/addresses`, {
          credentials: "include",
        });
        let data;
        try {
          data = await response.json();
        } catch {
          throw new Error("The addresses response was not valid JSON.");
        }

        if (!response.ok) {
          throw new Error(data.message || `Could not load addresses (${response.status}).`);
        }
        if (!Array.isArray(data.result)) {
          throw new Error("The addresses response was not in the expected format.");
        }
        if (isActive) {
          setAddresses(data.result);
          setAddressesError("");
        }
      } catch (error) {
        console.error("Could not load addresses:", error);
        if (isActive) {
          setAddressesError(
            getUserFacingError(error, "Could not load your addresses. Please try again."),
          );
        }
      } finally {
        if (isActive) setIsAddressesLoading(false);
      }
    }

    fetchAddresses();
    return () => {
      isActive = false;
    };
  }, [addressesReload]);

  async function saveProfile(event) {
    event.preventDefault();

    if (!user?.user_id) {
      setNoticeType("error");
      setNotice("Your account is not available. Please sign in again.");
      return;
    }

    const nextErrors = validateDraft();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      first_name: String(draft.first_name ?? "").trim(),
      last_name: String(draft.last_name ?? "").trim(),
      email: String(draft.email ?? "").trim(),
      phone_number: String(draft.phone_number ?? "").trim(),
    };

    setIsSaving(true);
    setNotice("");
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/users/${user.user_id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.message || `Could not update profile (${response.status}).`);
      }

      setUser((currentUser) =>
        currentUser ? { ...currentUser, ...payload } : currentUser,
      );
      setDraft((currentDraft) => ({ ...currentDraft, ...payload }));
      setIsEditing(false);
      setActiveNav("account");
      setNoticeType("status");
      setNotice("Your account details have been updated.");
    } catch (error) {
      console.error("Could not update account profile:", error);
      setNoticeType("error");
      setNotice(getUserFacingError(error, "Could not update your account details. Please try again."));
    } finally {
      setIsSaving(false);
    }
  }

  async function signOut() {
    setIsSigningOut(true);
    setNotice("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Could not sign out:", error);
      setNoticeType("error");
      const message = error instanceof Error ? error.message : "";
      setNotice(
        message === "Logout failed"
          ? "Could not sign out. Please try again."
          : getUserFacingError(error, "Could not sign out. Please try again."),
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  const fullName =
    [profile.first_name, profile.last_name].filter(Boolean).join(" ") || "Your account";

  return (
    <div className="za-page" id="top">
      {/* HERO */}
      <header className="za-hero">
        <img className="za-hero-bg" src={medina} alt="" aria-hidden="true" />
        <img className="za-hero-rug" src={rugBorder} alt="" aria-hidden="true" />
        <img className="za-hero-shoe" src={heroSneaker} alt="" aria-hidden="true" />
        <div className="za-hero-copy">
          <p className="za-eyebrow">Your account</p>
          <h1>My Account</h1>
          <p className="za-hero-sub">
            Manage your profile, orders and preferences.
            <span className="za-hero-rule" aria-hidden="true" />
          </p>
        </div>
      </header>

      <div className="za-layout">
        {/* ARCHED SIDEBAR */}
        <aside className="za-sidebar" aria-label="Account navigation">
          <span className="za-sidebar-crown" aria-hidden="true">
            <Icon name="ornament" size={16} />
          </span>

          <div className="za-avatar-ring" aria-hidden="true">
            <div className="za-avatar">
              <span>{getInitials(profile)}</span>
            </div>
          </div>

          <h2 className="za-side-name">{fullName}</h2>
          <p className="za-side-email">{profile.email || "No email on file"}</p>
          <span className="za-member-badge">
            <Icon name="diamond" size={13} /> {getRoleLabel(user?.role) || "Member"}
          </span>

          <nav className="za-side-nav">
            <Link
              className={`za-side-link${activeNav === "account" ? " is-active" : ""}`}
              to="/account"
              aria-current={activeNav === "account" ? "page" : undefined}
              onClick={() => setActiveNav("account")}
            >
              <span className="za-nav-ico"><Icon name="user" /></span>
              My Account
            </Link>
            <Link className="za-side-link" to="/account/orders">
              <span className="za-nav-ico"><Icon name="box" /></span>
              My Orders
            </Link>
            <Link className="za-side-link" to="/account/addresses">
              <span className="za-nav-ico"><Icon name="pin" /></span>
              My Addresses
            </Link>
            <Link className="za-side-link" to="/wishlist">
              <span className="za-nav-ico"><Icon name="heart" /></span>
              My Wishlist
            </Link>
            <button
              className={`za-side-link${activeNav === "settings" ? " is-active" : ""}`}
              type="button"
              onClick={openSettings}
            >
              <span className="za-nav-ico"><Icon name="settings" /></span>
              Settings
            </button>
            <button
              className="za-side-link za-side-logout"
              type="button"
              onClick={signOut}
              disabled={isSigningOut}
            >
              <span className="za-nav-ico"><Icon name="out" /></span>
              {isSigningOut ? "Signing out…" : "Logout"}
            </button>
          </nav>

          <div className="za-sidebar-arch" aria-hidden="true">
            <img src={medina} alt="" loading="lazy" />
          </div>
        </aside>

        {/* MAIN */}
        <main className="za-main">
          {/* STATS */}
          <div className="za-stats">
            <Link className="za-stat" to="/account/orders">
              <span className="za-stat-icon"><Icon name="box" size={26} /></span>
              <strong>{isOrdersLoading ? "–" : orders.length}</strong>
              <span className="za-stat-label">
                Total {orders.length === 1 ? "Order" : "Orders"}
              </span>
              <span className="za-stat-link">View Orders <ArrowIcon /></span>
              <span className="za-stat-weave" aria-hidden="true" />
            </Link>

            <Link className="za-stat" to="/wishlist">
              <span className="za-stat-icon"><Icon name="heart" size={26} /></span>
              <strong>{isWishlistLoading ? "–" : savedProductIds.length}</strong>
              <span className="za-stat-label">
                Wishlist {savedProductIds.length === 1 ? "Item" : "Items"}
              </span>
              <span className="za-stat-link">View Wishlist <ArrowIcon /></span>
              <span className="za-stat-weave" aria-hidden="true" />
            </Link>

            <Link className="za-stat" to="/account/addresses">
              <span className="za-stat-icon"><Icon name="pin" size={26} /></span>
              <strong>{isAddressesLoading ? "–" : addresses.length}</strong>
              <span className="za-stat-label">
                Saved {addresses.length === 1 ? "Address" : "Addresses"}
              </span>
              <span className="za-stat-link">Manage Addresses <ArrowIcon /></span>
              <span className="za-stat-weave" aria-hidden="true" />
            </Link>
          </div>

          {/* RECENT ORDERS */}
          <section className="za-card" id="orders" aria-labelledby="za-orders-title">
            <div className="za-card-head">
              <div className="za-card-title-wrap">
                <span className="za-title-diamond" aria-hidden="true">
                  <Icon name="ornament" size={18} />
                </span>
                <div>
                  <h2 id="za-orders-title">Recent Orders</h2>
                  <p className="za-card-sub">Track and manage your orders.</p>
                </div>
              </div>
              <Link className="za-inline-link" to="/account/orders">
                View All Orders <ArrowIcon />
              </Link>
            </div>
            {isOrdersLoading ? (
              <p className="za-data-message" role="status">Loading your orders…</p>
            ) : ordersError ? (
              <div className="za-data-error">
                <p role="alert">{ordersError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setIsOrdersLoading(true);
                    setOrdersError("");
                    setOrdersReload((current) => current + 1);
                  }}
                  disabled={isOrdersLoading}
                >
                  {isOrdersLoading ? "Loading…" : "Try again"}
                </button>
              </div>
            ) : orders.length === 0 ? (
              <p className="za-data-message">You have no orders yet.</p>
            ) : (
              <ul className="za-order-list">
                {orders.slice(0, 3).map((order) => {
                  const firstItem = order.items?.[0];
                  return (
                    <li className="za-order-row" key={order.order_id}>
                      <OrderThumb
                        image={firstItem ? orderImages[firstItem.product_id] : ""}
                        label={firstItem?.product_name}
                      />
                      <div className="za-order-id">
                        <strong>#{order.order_number || order.order_id}</strong>
                        <span>{formatOrderDate(order.created_at)}</span>
                      </div>
                      <span className={`za-pill-status ${getStatusTone(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                      <span className="za-order-total">
                        Total: <strong>{formatPrice(order.total_price)}</strong>
                      </span>
                      <Link className="za-details-button" to={`/account/orders/${order.order_id}`}>
                        View Details <ArrowIcon />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="za-two-col">
            {/* ACCOUNT DETAILS */}
            <section className="za-card" id="profile" aria-labelledby="za-profile-title">
              <div className="za-card-head">
                <div>
                  <h2 id="za-profile-title">Account details</h2>
                  <p className="za-card-sub">Your personal information.</p>
                </div>
                {!isEditing && (
                  <button
                    className="za-outline-button"
                    type="button"
                    onClick={startEditing}
                    disabled={!user || isSaving}
                  >
                    Edit details
                  </button>
                )}
              </div>

              {notice && (
                <p
                  className={`za-notice${noticeType === "error" ? " is-error" : ""}`}
                  role={noticeType === "error" ? "alert" : "status"}
                >
                  {notice}
                </p>
              )}

              {isEditing ? (
                <form className="za-profile-form" onSubmit={saveProfile} noValidate>
                  {PROFILE_FIELDS.map((field) => (
                    <label className="za-field" key={field.name}>
                      <span>{field.label}</span>
                      <input
                        name={field.name}
                        type={field.type ?? "text"}
                        autoComplete={field.autoComplete}
                        value={draft[field.name] ?? ""}
                        onChange={updateDraft}
                        disabled={isSaving}
                        maxLength={field.name === "email" ? 100 : field.name === "phone_number" ? 20 : 50}
                        aria-invalid={Boolean(errors[field.name])}
                        aria-describedby={errors[field.name] ? `za-error-${field.name}` : undefined}
                      />
                      {errors[field.name] && (
                        <small id={`za-error-${field.name}`}>{errors[field.name]}</small>
                      )}
                    </label>
                  ))}
                  <div className="za-form-actions">
                    <button className="za-primary-button" type="submit" disabled={isSaving}>
                      {isSaving ? "Saving…" : "Save changes"} <ArrowIcon />
                    </button>
                    <button
                      className="za-cancel-button"
                      type="button"
                      onClick={cancelEditing}
                      disabled={isSaving}
                    >
                      Cancel
                    </button>
                  </div>
                  <p className="za-form-hint">
                    Your changes are saved to your account when you select “Save changes.”
                  </p>
                </form>
              ) : (
                <dl className="za-profile-details">
                  <div>
                    <dt>First name</dt>
                    <dd>{profile.first_name || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt>Last name</dt>
                    <dd>{profile.last_name || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt>Email address</dt>
                    <dd>{profile.email || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt>Phone number</dt>
                    <dd>{profile.phone_number || "Not provided"}</dd>
                  </div>
                </dl>
              )}
            </section>

            {/* ADDRESS BOOK */}
            <section className="za-card" id="addresses" aria-labelledby="za-addresses-title">
              <div className="za-card-head">
                <div>
                  <h2 id="za-addresses-title">Address book</h2>
                  <p className="za-card-sub">Your saved destinations.</p>
                </div>
                <Link className="za-inline-link" to="/account/addresses">
                  Manage <ArrowIcon />
                </Link>
              </div>
              {isAddressesLoading ? (
                <p className="za-data-message" role="status">Loading your addresses…</p>
              ) : addressesError ? (
                <div className="za-data-error">
                  <p role="alert">{addressesError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddressesLoading(true);
                      setAddressesError("");
                      setAddressesReload((current) => current + 1);
                    }}
                    disabled={isAddressesLoading}
                  >
                    {isAddressesLoading ? "Loading…" : "Try again"}
                  </button>
                </div>
              ) : addresses.length === 0 ? (
                <p className="za-data-message">You have no saved addresses.</p>
              ) : (
                <ul className="za-data-list">
                  {addresses.map((address) => (
                    <li className="za-data-item" key={address.address_id}>
                      <div className="za-data-item-heading">
                        <strong>{address.title || "Address"}</strong>
                        {address.is_default && <span className="za-pill-default">Default</span>}
                      </div>
                      <p>
                        {address.street} · {address.city}, {address.postal_code} · {address.country}
                      </p>
                      <small>{address.phone_number}</small>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </main>
      </div>

      {/* STAY IN THE LOOP BAND */}
      <section className="za-loop-band" aria-label="Newsletter">
        <img className="za-loop-paper" src={tornPaper} alt="Stay in the loop!" />
        <div className="za-loop-copy">
          <span className="za-loop-mail" aria-hidden="true">
            <Icon name="mail" size={20} />
          </span>
          <div>
            <h2>Get exclusive drops and updates.</h2>
            <p>Be the first to know about new releases, special offers and more.</p>
          </div>
        </div>
        <form className="za-loop-form" onSubmit={(e) => e.preventDefault()}>
          <input type="email" placeholder="Your email address" aria-label="Email address" />
          <button type="submit">Subscribe</button>
        </form>
      </section>

      {/* FOOTER */}
      <footer className="za-footer">
        <div className="za-footer-top">
          <div className="za-footer-brand">
            <Link to="/home" className="za-logo" aria-label={`${BRAND} home`}>
              <img src="/images/loco-logo.png" alt={BRAND} />
            </Link>
            <p>
              More than sneakers.
              <br />A piece of our culture.
            </p>
            <div className="za-social">
              <a href="#top" aria-label="Instagram"><Icon name="instagram" size={19} /></a>
              <a href="#top" aria-label="TikTok"><Icon name="tiktok" size={19} /></a>
              <a href="#top" aria-label="YouTube"><Icon name="youtube" size={21} /></a>
            </div>
          </div>

          {FOOTER_COLS.map((col) => (
            <div key={col.title} className="za-footer-col">
              <h4>{col.title}</h4>
              {col.links.map((l) => (
                <a key={l} href="#top">{l}</a>
              ))}
            </div>
          ))}

          <div className="za-footer-news">
            <h4>Stay in the loop</h4>
            <p>Get exclusive drops and updates.</p>
            <form className="za-news-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Your email address" aria-label="Email address" />
              <button type="submit" aria-label="Subscribe"><ArrowIcon /></button>
            </form>
          </div>
        </div>

        <div className="za-footer-bottom">
          <p>© {new Date().getFullYear()} {BRAND}. All rights reserved.</p>
          <p><a href="#top">Privacy Policy</a> · <a href="#top">Terms of Service</a></p>
        </div>
      </footer>
    </div>
  );
}
