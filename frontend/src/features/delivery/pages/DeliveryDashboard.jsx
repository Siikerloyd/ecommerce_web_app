/**
 * Delivery Personnel Dashboard — /delivery
 *
 * Role: DELIVERY only (enforced by RoleRoute in App.jsx)
 *
 * Backend endpoints this will wire to:
 *   GET   /delivery/me                   → getMyDeliveryProfile()
 *   GET   /delivery/orders               → getDeliveryAssignedOrders()
 *   GET   /delivery/orders/:orderId      → getmyassignedorder()
 *   PATCH /delivery/status               → updateMyStatus()  body: { status: AVAILABLE|BUSY|OFFLINE }
 *
 * Note: The backend does NOT have an endpoint to update order delivery status
 * (e.g., mark as DELIVERED). The only delivery-side status is their own
 * availability: AVAILABLE | BUSY | OFFLINE.
 */

import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../auth/context/AuthContext";
import {
  DELIVERY_AVAILABILITY_STATUSES,
  ORDER_STATUS_LABELS,
  VEHICLE_TYPE_LABELS,
  AVAILABILITY_STATUS_LABELS,
} from "../../../mock/delivery";
import "./DeliveryDashboard.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";


// ─── Icons ────────────────────────────────────────────────────────────────────

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}
function PhoneIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.44 2 2 0 0 1 3.59 1.27h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9a16 16 0 0 0 6 6l1.09-1.09a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
function BoxIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <path d="M3.27 6.96L12 12.01l8.73-5.05" /><path d="M12 22.08V12" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
function HistoryIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
function ProfileIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(value) {
  const d = new Date(value);
  if (isNaN(d)) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(d);
}
function formatPrice(v) {
  const n = Number(v);
  if (!isFinite(n)) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function OrderStatusBadge({ status }) {
  return (
    <span className={`ddl-badge ddl-badge--order ddl-badge--${status.toLowerCase().replace(/_/g, "-")}`}>
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
}

function AvailabilityBadge({ status }) {
  return (
    <span className={`ddl-badge ddl-badge--avail ddl-badge--avail-${status.toLowerCase()}`}>
      {AVAILABILITY_STATUS_LABELS[status] ?? status}
    </span>
  );
}

// ─── My Stats ─────────────────────────────────────────────────────────────────

function MyStats({ profile, activeOrders, historyOrders }) {
  const outForDelivery = activeOrders.filter((o) => o.status === "OUT_FOR_DELIVERY").length;
  const totalHistorical = historyOrders.length;

  return (
    <div className="ddl-stats">
      <div className="ddl-stat">
        <span className={`ddl-stat__availability ddl-stat__availability--${profile.status.toLowerCase()}`}>
          <AvailabilityBadge status={profile.status} />
        </span>
        <span className="ddl-stat__label">My status</span>
      </div>
      <div className="ddl-stat">
        <span className="ddl-stat__value ddl-stat__value--active">{activeOrders.length}</span>
        <span className="ddl-stat__label">Assigned</span>
      </div>
      <div className="ddl-stat">
        <span className="ddl-stat__value ddl-stat__value--moving">{outForDelivery}</span>
        <span className="ddl-stat__label">In progress</span>
      </div>
      <div className="ddl-stat">
        <span className="ddl-stat__value ddl-stat__value--done">{totalHistorical}</span>
        <span className="ddl-stat__label">Completed</span>
      </div>
    </div>
  );
}

// ─── Status Update Modal ──────────────────────────────────────────────────────

function StatusUpdateModal({ currentStatus, isSaving, error, onClose, onConfirm }) {
  const [selected, setSelected] = useState(currentStatus);

  return (
    <div className="ddl-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ddl-status-title">
      <div className="ddl-modal">
        <div className="ddl-modal__header">
          <div>
            <p className="ddl-eyebrow">My availability</p>
            <h2 id="ddl-status-title">Update my status</h2>
          </div>
          <button className="ddl-modal__close" type="button" onClick={onClose} disabled={isSaving} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <p className="ddl-modal__help">
          Your availability is visible to administrators when assigning delivery orders.
        </p>

        <div className="ddl-modal__status-options" role="listbox" aria-label="Availability status">
          {DELIVERY_AVAILABILITY_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              role="option"
              aria-selected={selected === s}
              disabled={isSaving}
              className={`ddl-modal__status-option ddl-modal__status-option--${s.toLowerCase()}${selected === s ? " is-selected" : ""}`}
              onClick={() => setSelected(s)}
            >
              <span className="ddl-modal__status-dot" />
              <span className="ddl-modal__status-label">{AVAILABILITY_STATUS_LABELS[s]}</span>
              {selected === s && <CheckIcon />}
            </button>
          ))}
        </div>

        {error && (
          <p className="ddl-modal__error" role="alert">
            {error}
          </p>
        )}

        <div className="ddl-modal__actions">
          <button type="button" className="ddl-btn ddl-btn--ghost" onClick={onClose} disabled={isSaving}>
            Cancel
          </button>
          <button
            type="button"
            className="ddl-btn ddl-btn--primary"
            disabled={isSaving || selected === currentStatus}
            onClick={() => onConfirm(selected)}
          >
            {isSaving ? "Saving..." : <>Save status <ArrowIcon /></>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Order Card (active delivery) ─────────────────────────────────────────────

function DeliveryOrderCard({ order, onViewDetails }) {
  return (
    <article className="ddl-order-card">
      <div className="ddl-order-card__header">
        <div>
          <span className="ddl-order-num">{order.order_number}</span>
          <span className="ddl-order-date">{formatDate(order.created_at)}</span>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="ddl-order-card__body">
        <div className="ddl-order-card__customer">
          <p className="ddl-label">Customer</p>
          <p className="ddl-value">{order.first_name} {order.last_name}</p>
          <a className="ddl-phone-link" href={`tel:${order.phone_number}`}>
            <PhoneIcon /> {order.phone_number}
          </a>
        </div>

        <div className="ddl-order-card__address">
          <p className="ddl-label"><PinIcon /> Delivery address</p>
          <p className="ddl-value">{order.street}</p>
          <p className="ddl-muted">{order.city}, {order.postal_code}, {order.country}</p>
          {order.address_phone_number && order.address_phone_number !== order.phone_number && (
            <a className="ddl-phone-link" href={`tel:${order.address_phone_number}`}>
              <PhoneIcon /> {order.address_phone_number}
            </a>
          )}
        </div>

        <div className="ddl-order-card__items">
          <p className="ddl-label">Items</p>
          <ul className="ddl-items-list">
            {order.items.map((item, i) => (
              <li key={i} className="ddl-item">
                <span className="ddl-item__name">{item.product_name}</span>
                <span className="ddl-item__meta">× {item.quantity} · {formatPrice(item.price)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="ddl-order-card__footer">
        <span className="ddl-order-total">{formatPrice(order.total_price)}</span>
        <button
          type="button"
          className="ddl-btn ddl-btn--detail"
          onClick={() => onViewDetails(order)}
        >
          View details <ArrowIcon />
        </button>
      </div>
    </article>
  );
}

// ─── Order Detail Panel ───────────────────────────────────────────────────────

function OrderDetailPanel({ order, onClose }) {
  return (
    <div className="ddl-detail-backdrop" role="dialog" aria-modal="true" aria-labelledby="ddl-detail-title">
      <div className="ddl-detail-panel">
        <div className="ddl-detail-panel__header">
          <div>
            <p className="ddl-eyebrow">Order details</p>
            <h2 id="ddl-detail-title">{order.order_number}</h2>
          </div>
          <button className="ddl-detail-panel__close" type="button" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="ddl-detail-panel__body">
          <section className="ddl-detail-section">
            <p className="ddl-detail-label">Status</p>
            <OrderStatusBadge status={order.status} />
          </section>

          <section className="ddl-detail-section">
            <p className="ddl-detail-label">Customer</p>
            <p className="ddl-detail-value">{order.first_name} {order.last_name}</p>
            <a className="ddl-phone-link" href={`tel:${order.phone_number}`}>
              <PhoneIcon /> {order.phone_number}
            </a>
          </section>

          <section className="ddl-detail-section">
            <p className="ddl-detail-label"><PinIcon /> Delivery address</p>
            <p className="ddl-detail-value">{order.street}</p>
            <p className="ddl-muted">{order.city}, {order.postal_code}</p>
            <p className="ddl-muted">{order.country}</p>
            {order.address_phone_number && order.address_phone_number !== order.phone_number && (
              <a className="ddl-phone-link" href={`tel:${order.address_phone_number}`}>
                <PhoneIcon /> {order.address_phone_number}
              </a>
            )}
          </section>

          <section className="ddl-detail-section">
            <p className="ddl-detail-label">Items</p>
            <ul className="ddl-detail-items">
              {order.items.map((item, i) => (
                <li key={i} className="ddl-detail-item">
                  <span>{item.product_name}</span>
                  <span className="ddl-detail-item__meta">× {item.quantity} · {formatPrice(item.price)}</span>
                </li>
              ))}
            </ul>
            <p className="ddl-detail-total">Total: <strong>{formatPrice(order.total_price)}</strong></p>
          </section>

          <p className="ddl-detail-note" role="note">
            Order placed {formatDate(order.created_at)}. Contact your dispatcher for status changes or issues.
          </p>
        </div>

        <div className="ddl-detail-panel__footer">
          <button type="button" className="ddl-btn ddl-btn--ghost" onClick={onClose}>
            ← Back
          </button>
          {/* TODO(wire): If backend adds a delivery-side status update endpoint, add action buttons here */}
        </div>
      </div>
    </div>
  );
}

// ─── History Row ──────────────────────────────────────────────────────────────

function HistoryRow({ order }) {
  return (
    <tr className="ddl-table__row">
      <td className="ddl-table__cell">
        <span className="ddl-order-num">{order.order_number}</span>
        <span className="ddl-order-date">{formatDate(order.created_at)}</span>
      </td>
      <td className="ddl-table__cell">
        {order.first_name} {order.last_name}
      </td>
      <td className="ddl-table__cell ddl-table__cell--address">
        <span>{order.city}</span>
        <span className="ddl-muted">{order.postal_code}</span>
      </td>
      <td className="ddl-table__cell">
        <OrderStatusBadge status={order.status} />
      </td>
      <td className="ddl-table__cell ddl-table__cell--price">{formatPrice(order.total_price)}</td>
    </tr>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function DeliveryDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [profileReloadKey, setProfileReloadKey] = useState(0);

  const [assignedOrders, setAssignedOrders] = useState([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [ordersReloadKey, setOrdersReloadKey] = useState(0);

  // UI state
  const [activeTab, setActiveTab] = useState("active"); // "active" | "history" | "profile"
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [detailOrder, setDetailOrder] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusUpdateError, setStatusUpdateError] = useState("");
  const [successToast, setSuccessToast] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const result = await fetch(`${API_BASE_URL}/api/delivery/me`, {
          credentials: "include",
          signal: controller.signal,
        });
        const data = await result.json().catch(() => ({}));

        if (!result.ok) {
          throw new Error(data.message || "Failed to load profile");
        }

        setProfile(data.result ?? null);
        setProfileError("");
      } catch (err) {
        if (err.name === "AbortError") return;
        setProfileError(err.message || "Failed to load profile");
      } finally {
        if (!controller.signal.aborted) {
          setIsProfileLoading(false);
        }
      }
    }

    loadProfile();
    return () => controller.abort();
  }, [profileReloadKey]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAssignedOrders() {
      try {
        const result = await fetch(`${API_BASE_URL}/api/delivery/orders`, {
          credentials: "include",
          signal: controller.signal,
        });
        const data = await result.json().catch(() => ({}));
        if (!result.ok) {
          throw new Error(data.message || "Failed to load orders");
        }

        const rows = data.orders ?? data.result ?? data;
        const grouped = Object.values(
          (Array.isArray(rows) ? rows : []).reduce((acc, row) => {
            if (!acc[row.order_id]) {
              acc[row.order_id] = {
                order_id: row.order_id,
                order_number: row.order_number,
                status: row.status,
                total_price: row.total_price,
                created_at: row.created_at,
                user_id: row.user_id,
                first_name: row.first_name,
                last_name: row.last_name,
                phone_number: row.phone_number,
                street: row.street,
                city: row.city,
                postal_code: row.postal_code,
                country: row.country,
                address_phone_number: row.address_phone_number ?? row.phone_number,
                items: [],
              };
            }
            if (row.product_id) {
              acc[row.order_id].items.push({
                product_id: row.product_id,
                product_name: row.product_name,
                quantity: row.quantity,
                price: row.price,
              });
            }
            return acc;
          }, {})
        );
        setAssignedOrders(grouped);
        setOrdersError("");
      } catch (err) {
        if (err.name === "AbortError") return;
        setOrdersError(err.message || "Failed to load orders");
      } finally {
        if (!controller.signal.aborted) {
          setIsOrdersLoading(false);
        }
      }
    }

    loadAssignedOrders();
    return () => controller.abort();
  }, [ordersReloadKey]);

  function handleRetryProfile() {
    setIsProfileLoading(true);
    setProfileError("");
    setProfileReloadKey((k) => k + 1);
  }

  function handleRetryOrders() {
    setIsOrdersLoading(true);
    setOrdersError("");
    setOrdersReloadKey((k) => k + 1);
  }

  const activeOrders = useMemo(
    () => assignedOrders.filter((o) => !["DELIVERED", "CANCELLED"].includes(o.status)),
    [assignedOrders]
  );

  const historyOrders = useMemo(
    () => assignedOrders.filter((o) => ["DELIVERED", "CANCELLED"].includes(o.status)),
    [assignedOrders]
  );

  async function handleSignOut() {
    try { await logout(); navigate("/login", { replace: true }); }
    catch { /* ignore */ }
  }

  async function handleConfirmStatusUpdate(newStatus) {
    setIsUpdatingStatus(true);
    setStatusUpdateError("");
    try {
      const result = await fetch(`${API_BASE_URL}/api/delivery/status`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await result.json().catch(() => ({}));
      if (!result.ok) {
        throw new Error(data.message || "Failed to update availability status");
      }

      setProfile((prev) => (prev ? { ...prev, status: data.result?.status ?? newStatus } : prev));
      setShowStatusModal(false);
      setSuccessToast(`Status updated to ${AVAILABILITY_STATUS_LABELS[newStatus] ?? newStatus}.`);
      setTimeout(() => setSuccessToast(""), 4000);
    } catch (err) {
      setStatusUpdateError(err.message || "Failed to update availability status");
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  const filteredActive = useMemo(() => {
    if (statusFilter === "ALL") return activeOrders;
    return activeOrders.filter((o) => o.status === statusFilter);
  }, [activeOrders, statusFilter]);

  const ACTIVE_STATUS_OPTIONS = [
    { value: "ALL", label: "All assigned" },
    { value: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  ];

  const initials = profile
    ? `${profile.first_name?.[0] ?? ""}${profile.last_name?.[0] ?? ""}`.toUpperCase() || "?"
    : "?";

  if (isProfileLoading) {
    return (
      <div className="ddl-page">
        <div className="ddl-announcement">
          <span>Delivery portal</span>
          <i aria-hidden="true" />
          <span>ZENTO Operations</span>
        </div>
        <main className="ddl-main">
          <div className="ddl-state-card" role="status" aria-live="polite">
            <BoxIcon />
            <p>Loading your delivery dashboard...</p>
          </div>
        </main>
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <div className="ddl-page">
        <div className="ddl-announcement">
          <span>Delivery portal</span>
          <i aria-hidden="true" />
          <span>ZENTO Operations</span>
        </div>
        <main className="ddl-main">
          <div className="ddl-state-card ddl-state-card--error" role="alert">
            <p>{profileError || "Could not load your delivery profile."}</p>
            <div className="ddl-state-card__actions">
              <button type="button" className="ddl-btn ddl-btn--primary" onClick={handleRetryProfile}>
                Try again
              </button>
              <button type="button" className="ddl-btn ddl-btn--signout" onClick={handleSignOut}>
                Sign out
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="ddl-page">
      {/* Announcement */}
      <div className="ddl-announcement">
        <span>Delivery portal</span>
        <i aria-hidden="true" />
        <span>ZENTO Operations</span>
      </div>

      <main className="ddl-main">
        {/* Page header */}
        <header className="ddl-page-header">
          <div className="ddl-page-header__identity">
            <div className="ddl-avatar" aria-hidden="true">{initials}</div>
            <div>
              <p className="ddl-eyebrow">My dashboard</p>
              <h1 className="ddl-page-title">
                {profile.first_name} {profile.last_name}
              </h1>
              <p className="ddl-page-sub">{VEHICLE_TYPE_LABELS[profile.vehicle_type] ?? profile.vehicle_type} · {profile.license_number}</p>
            </div>
          </div>
          <div className="ddl-page-header__actions">
            <button
              type="button"
              className="ddl-btn ddl-btn--status-update"
              onClick={() => {
                setStatusUpdateError("");
                setShowStatusModal(true);
              }}
            >
              <AvailabilityBadge status={profile.status} />
              <span>Change</span>
            </button>
            <Link to="/home" className="ddl-btn ddl-btn--ghost">← Shop</Link>
            <button type="button" className="ddl-btn ddl-btn--signout" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </header>

        {/* Stats */}
        <MyStats profile={profile} activeOrders={activeOrders} historyOrders={historyOrders} />

        {/* Tabs */}
        <div className="ddl-tabs" role="tablist">
          <button
            role="tab" type="button"
            className={`ddl-tab${activeTab === "active" ? " is-active" : ""}`}
            aria-selected={activeTab === "active"}
            onClick={() => setActiveTab("active")}
          >
            <BoxIcon /> My Deliveries
            {activeOrders.length > 0 && (
              <span className="ddl-tab__count">{activeOrders.length}</span>
            )}
          </button>
          <button
            role="tab" type="button"
            className={`ddl-tab${activeTab === "history" ? " is-active" : ""}`}
            aria-selected={activeTab === "history"}
            onClick={() => setActiveTab("history")}
          >
            <HistoryIcon /> History
          </button>
          <button
            role="tab" type="button"
            className={`ddl-tab${activeTab === "profile" ? " is-active" : ""}`}
            aria-selected={activeTab === "profile"}
            onClick={() => setActiveTab("profile")}
          >
            <ProfileIcon /> My Profile
          </button>
        </div>

        {/* Active deliveries tab */}
        {activeTab === "active" && (
          <section className="ddl-section" aria-label="My active deliveries">
            {isOrdersLoading ? (
              <div className="ddl-state-card" role="status" aria-live="polite">
                <BoxIcon />
                <p>Loading assigned deliveries...</p>
              </div>
            ) : ordersError ? (
              <div className="ddl-state-card ddl-state-card--error" role="alert">
                <p>{ordersError}</p>
                <button type="button" className="ddl-btn ddl-btn--primary" onClick={handleRetryOrders}>
                  Try again
                </button>
              </div>
            ) : (
              <>
                {activeOrders.length > 1 && (
                  <div className="ddl-toolbar">
                    <select
                      className="ddl-select"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      aria-label="Filter deliveries"
                    >
                      {ACTIVE_STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                )}

                {filteredActive.length === 0 ? (
                  <div className="ddl-empty" role="status">
                    <BoxIcon />
                    <p>
                      {activeOrders.length === 0
                        ? "No deliveries assigned to you yet."
                        : "No deliveries match the selected filter."}
                    </p>
                  </div>
                ) : (
                  <div className="ddl-cards-grid">
                    {filteredActive.map((order) => (
                      <DeliveryOrderCard
                        key={order.order_id}
                        order={order}
                        onViewDetails={setDetailOrder}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            <p className="ddl-rule-note" role="note">
              Contact your dispatcher to update order status or report delivery issues.
            </p>
          </section>
        )}

        {/* History tab */}
        {activeTab === "history" && (
          <section className="ddl-section" aria-label="Delivery history">
            {isOrdersLoading ? (
              <div className="ddl-state-card" role="status" aria-live="polite">
                <HistoryIcon />
                <p>Loading delivery history...</p>
              </div>
            ) : ordersError ? (
              <div className="ddl-state-card ddl-state-card--error" role="alert">
                <p>{ordersError}</p>
                <button type="button" className="ddl-btn ddl-btn--primary" onClick={handleRetryOrders}>
                  Try again
                </button>
              </div>
            ) : historyOrders.length === 0 ? (
              <div className="ddl-empty" role="status">
                <HistoryIcon />
                <p>No completed deliveries yet.</p>
              </div>
            ) : (
              <div className="ddl-table-wrap">
                <table className="ddl-table" aria-label="Delivery history table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>City</th>
                      <th>Status</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyOrders.map((order) => (
                      <HistoryRow key={order.order_id} order={order} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Profile tab */}
        {activeTab === "profile" && (
          <section className="ddl-section" aria-label="My profile">
            <div className="ddl-profile-card">
              <div className="ddl-profile-card__avatar" aria-hidden="true">{initials}</div>
              <div className="ddl-profile-card__info">
                <h2 className="ddl-profile-card__name">
                  {profile.first_name} {profile.last_name}
                </h2>
                <dl className="ddl-profile-grid">
                  <div>
                    <dt>Email</dt>
                    <dd>{profile.email}</dd>
                  </div>
                  <div>
                    <dt>Phone</dt>
                    <dd>{profile.phone_number}</dd>
                  </div>
                  <div>
                    <dt>Vehicle</dt>
                    <dd>{VEHICLE_TYPE_LABELS[profile.vehicle_type] ?? profile.vehicle_type}</dd>
                  </div>
                  <div>
                    <dt>License</dt>
                    <dd>{profile.license_number}</dd>
                  </div>
                  <div>
                    <dt>Availability</dt>
                    <dd><AvailabilityBadge status={profile.status} /></dd>
                  </div>
                  {profile.street && (
                    <div>
                      <dt>Base address</dt>
                      <dd>{profile.street}, {profile.city} {profile.postal_code}</dd>
                    </div>
                  )}
                </dl>

                <button
                  type="button"
                  className="ddl-btn ddl-btn--primary ddl-profile-card__status-btn"
                  onClick={() => {
                    setStatusUpdateError("");
                    setShowStatusModal(true);
                  }}
                >
                  Update availability <ArrowIcon />
                </button>
              </div>
            </div>

            <p className="ddl-rule-note" role="note">
              Your profile is managed by your administrator. You can only update your availability status.
            </p>
          </section>
        )}
      </main>

      {/* Detail panel */}
      {detailOrder && (
        <OrderDetailPanel
          order={detailOrder}
          onClose={() => setDetailOrder(null)}
        />
      )}

      {/* Status update modal */}
      {showStatusModal && (
        <StatusUpdateModal
          currentStatus={profile.status}
          isSaving={isUpdatingStatus}
          error={statusUpdateError}
          onClose={() => !isUpdatingStatus && setShowStatusModal(false)}
          onConfirm={handleConfirmStatusUpdate}
        />
      )}

      {/* Success toast */}
      {successToast && (
        <div className="ddl-toast" role="status" aria-live="polite">
          <CheckIcon /> {successToast}
        </div>
      )}

      <footer className="ddl-footer">
        <Link className="ddl-wordmark" to="/home" aria-label="loco_tns home">
          <img src="/images/loco-logo.png" alt="loco_tns" style={{ height: "26px", width: "auto", display: "block" }} />
        </Link>
        <span>Delivery Portal</span>
        <span>Signed in as {user?.first_name ?? profile.first_name}</span>
      </footer>
    </div>
  );
}
