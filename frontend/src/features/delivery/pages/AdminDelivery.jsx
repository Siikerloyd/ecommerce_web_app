/**
 * Admin Delivery Dashboard — /admin/delivery
 *
 * Role: ADMIN only (enforced by RoleRoute in App.jsx)
 *
 * Backend endpoints this will wire to:
 *   GET  /delivery                   → allDelivery()      list all delivery personnel
 *   GET  /orders/:orderId/delivery   → whoAssignedToDeliver()
 *   PATCH /orders/:orderId/delivery  → manageaOrders()    assign delivery (body: { delivery_id })
 *                                      Requirement: order.status === "SHIPPED"
 *
 * Assignment rule (from service): order must be SHIPPED → becomes OUT_FOR_DELIVERY.
 */

import { useContext, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../auth/context/AuthContext";
import {
  MOCK_DELIVERY_PERSONNEL,
  MOCK_ADMIN_ORDERS,
  ORDER_STATUS_LABELS,
  VEHICLE_TYPE_LABELS,
  AVAILABILITY_STATUS_LABELS,
} from "../../../mock/delivery";
import "./AdminDelivery.css";

// ─── Icons ────────────────────────────────────────────────────────────────────

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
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
function TruckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3" />
      <rect x="9" y="11" width="14" height="10" rx="2" /><circle cx="12" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" />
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

// ─── Status Badges ────────────────────────────────────────────────────────────

function OrderStatusBadge({ status }) {
  return (
    <span className={`adl-badge adl-badge--order adl-badge--${status.toLowerCase().replace(/_/g, "-")}`}>
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
}

function AvailabilityBadge({ status }) {
  return (
    <span className={`adl-badge adl-badge--avail adl-badge--avail-${status.toLowerCase()}`}>
      {AVAILABILITY_STATUS_LABELS[status] ?? status}
    </span>
  );
}

// ─── Stats Bar ────────────────────────────────────────────────────────────────

function StatsBar({ orders, personnel }) {
  const shipped = orders.filter((o) => o.status === "SHIPPED").length;
  const outForDelivery = orders.filter((o) => o.status === "OUT_FOR_DELIVERY").length;
  const delivered = orders.filter((o) => o.status === "DELIVERED").length;
  const available = personnel.filter((p) => p.status === "AVAILABLE").length;

  return (
    <div className="adl-stats">
      <div className="adl-stat">
        <span className="adl-stat__value adl-stat__value--warn">{shipped}</span>
        <span className="adl-stat__label">Awaiting Assignment</span>
      </div>
      <div className="adl-stat">
        <span className="adl-stat__value adl-stat__value--info">{outForDelivery}</span>
        <span className="adl-stat__label">Out for Delivery</span>
      </div>
      <div className="adl-stat">
        <span className="adl-stat__value adl-stat__value--success">{delivered}</span>
        <span className="adl-stat__label">Delivered</span>
      </div>
      <div className="adl-stat">
        <span className="adl-stat__value adl-stat__value--avail">{available}</span>
        <span className="adl-stat__label">Personnel Available</span>
      </div>
    </div>
  );
}

// ─── Personnel Card ───────────────────────────────────────────────────────────

function PersonnelCard({ person }) {
  const initials = `${person.first_name[0]}${person.last_name[0]}`.toUpperCase();
  return (
    <article className="adl-person-card">
      <div className="adl-person-card__avatar" aria-hidden="true">{initials}</div>
      <div className="adl-person-card__info">
        <p className="adl-person-card__name">{person.first_name} {person.last_name}</p>
        <p className="adl-person-card__sub">{VEHICLE_TYPE_LABELS[person.vehicle_type] ?? person.vehicle_type}</p>
        <p className="adl-person-card__sub">{person.license_number}</p>
        <p className="adl-person-card__phone">{person.phone_number}</p>
      </div>
      <AvailabilityBadge status={person.status} />
    </article>
  );
}

// ─── Assign Modal ─────────────────────────────────────────────────────────────

function AssignModal({ order, personnel, onClose, onConfirm }) {
  const [selected, setSelected] = useState(null);
  const [confirming, setConfirming] = useState(false);

  const available = personnel.filter((p) => p.status === "AVAILABLE");

  function handleConfirm() {
    if (!selected) return;
    setConfirming(true);
  }

  function handleFinalConfirm() {
    // TODO(wire): PATCH /orders/${order.order_id}/delivery { delivery_id: selected.delivery_id }
    onConfirm(order.order_id, selected);
  }

  return (
    <div className="adl-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="adl-modal-title">
      <div className="adl-modal">
        <div className="adl-modal__header">
          <div>
            <p className="adl-eyebrow">Assign delivery</p>
            <h2 id="adl-modal-title">Order {order.order_number}</h2>
          </div>
          <button className="adl-modal__close" type="button" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="adl-modal__order-summary">
          <div className="adl-modal__order-row">
            <span><PinIcon /> {order.street}, {order.city}, {order.postal_code}</span>
            <span>{formatPrice(order.total_price)}</span>
          </div>
          <p className="adl-modal__customer">
            Customer: <strong>{order.first_name} {order.last_name}</strong> — {order.phone_number}
          </p>
          <p className="adl-modal__items-count">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</p>
        </div>

        {!confirming ? (
          <>
            <p className="adl-modal__label">Select delivery person</p>
            {available.length === 0 ? (
              <p className="adl-modal__empty">No delivery personnel are currently available.</p>
            ) : (
              <div className="adl-modal__personnel-list" role="listbox" aria-label="Delivery personnel">
                {available.map((p) => (
                  <button
                    key={p.delivery_id}
                    type="button"
                    role="option"
                    aria-selected={selected?.delivery_id === p.delivery_id}
                    className={`adl-modal__person-option${selected?.delivery_id === p.delivery_id ? " is-selected" : ""}`}
                    onClick={() => setSelected(p)}
                  >
                    <span className="adl-modal__person-avatar" aria-hidden="true">
                      {p.first_name[0]}{p.last_name[0]}
                    </span>
                    <span className="adl-modal__person-info">
                      <span className="adl-modal__person-name">{p.first_name} {p.last_name}</span>
                      <span className="adl-modal__person-vehicle">{VEHICLE_TYPE_LABELS[p.vehicle_type]} · {p.license_number}</span>
                    </span>
                    {selected?.delivery_id === p.delivery_id && <CheckIcon />}
                  </button>
                ))}
              </div>
            )}
            <div className="adl-modal__actions">
              <button type="button" className="adl-btn adl-btn--ghost" onClick={onClose}>Cancel</button>
              <button
                type="button"
                className="adl-btn adl-btn--primary"
                disabled={!selected}
                onClick={handleConfirm}
              >
                Assign <ArrowIcon />
              </button>
            </div>
          </>
        ) : (
          <div className="adl-modal__confirm">
            <p className="adl-modal__confirm-text">
              Assign <strong>{selected.first_name} {selected.last_name}</strong> to order{" "}
              <strong>{order.order_number}</strong>?
            </p>
            <p className="adl-modal__confirm-note">
              The order status will change to <strong>Out for Delivery</strong>.
            </p>
            <div className="adl-modal__actions">
              <button type="button" className="adl-btn adl-btn--ghost" onClick={() => setConfirming(false)}>
                Back
              </button>
              <button type="button" className="adl-btn adl-btn--primary" onClick={handleFinalConfirm}>
                Confirm assignment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Order Row ────────────────────────────────────────────────────────────────

function OrderRow({ order, personnel, onAssign, onReassign }) {
  const assignedPerson = order.delivery_id
    ? personnel.find((p) => p.delivery_id === order.delivery_id)
    : null;

  const canAssign = order.status === "SHIPPED";
  const canReassign = order.status === "OUT_FOR_DELIVERY";

  return (
    <tr className="adl-table__row">
      <td className="adl-table__cell adl-table__cell--order">
        <span className="adl-order-num">{order.order_number}</span>
        <span className="adl-order-date">{formatDate(order.created_at)}</span>
      </td>
      <td className="adl-table__cell">
        <span className="adl-customer">{order.first_name} {order.last_name}</span>
        <span className="adl-customer-phone">{order.phone_number}</span>
      </td>
      <td className="adl-table__cell adl-table__cell--address">
        <span>{order.street}</span>
        <span className="adl-muted">{order.city}, {order.postal_code}</span>
      </td>
      <td className="adl-table__cell">
        <OrderStatusBadge status={order.status} />
      </td>
      <td className="adl-table__cell">
        {assignedPerson ? (
          <span className="adl-assigned-person">
            <span className="adl-assigned-avatar" aria-hidden="true">
              {assignedPerson.first_name[0]}{assignedPerson.last_name[0]}
            </span>
            {assignedPerson.first_name} {assignedPerson.last_name}
          </span>
        ) : (
          <span className="adl-muted adl-unassigned">— Unassigned</span>
        )}
      </td>
      <td className="adl-table__cell adl-table__cell--price">{formatPrice(order.total_price)}</td>
      <td className="adl-table__cell adl-table__cell--actions">
        {canAssign && (
          <button type="button" className="adl-btn adl-btn--assign" onClick={() => onAssign(order)}>
            Assign <ArrowIcon />
          </button>
        )}
        {canReassign && (
          <button type="button" className="adl-btn adl-btn--reassign" onClick={() => onReassign(order)}>
            Reassign
          </button>
        )}
        {!canAssign && !canReassign && (
          <span className="adl-muted">—</span>
        )}
      </td>
    </tr>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AdminDelivery() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Local mock state (simulates what would come from real API)
  // TODO(wire): Replace with fetch(`${API_BASE_URL}/delivery`) and fetch orders list
  const [personnel] = useState(MOCK_DELIVERY_PERSONNEL);
  const [orders, setOrders] = useState(MOCK_ADMIN_ORDERS);

  // UI state
  const [activeTab, setActiveTab] = useState("orders"); // "orders" | "personnel"
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [assignModal, setAssignModal] = useState(null); // order object or null
  const [successToast, setSuccessToast] = useState("");

  async function handleSignOut() {
    try { await logout(); navigate("/login", { replace: true }); }
    catch { /* ignore */ }
  }

  // Filtered orders
  const filteredOrders = useMemo(() => {
    let result = orders;
    if (statusFilter !== "ALL") result = result.filter((o) => o.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          `${o.first_name} ${o.last_name}`.toLowerCase().includes(q) ||
          o.city.toLowerCase().includes(q)
      );
    }
    return result;
  }, [orders, statusFilter, search]);

  function handleAssign(order) { setAssignModal(order); }
  function handleReassign(order) { setAssignModal(order); }

  function handleConfirmAssign(orderId, person) {
    // TODO(wire): PATCH /orders/${orderId}/delivery { delivery_id: person.delivery_id }
    setOrders((prev) =>
      prev.map((o) =>
        o.order_id === orderId
          ? { ...o, status: "OUT_FOR_DELIVERY", delivery_id: person.delivery_id }
          : o
      )
    );
    setAssignModal(null);
    const msg = `Order assigned to ${person.first_name} ${person.last_name}.`;
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(""), 4000);
  }

  const STATUS_FILTER_OPTIONS = [
    { value: "ALL", label: "All orders" },
    { value: "SHIPPED", label: "Shipped (need assignment)" },
    { value: "OUT_FOR_DELIVERY", label: "Out for delivery" },
    { value: "DELIVERED", label: "Delivered" },
    { value: "PREPARING", label: "Preparing" },
    { value: "PENDING", label: "Pending" },
    { value: "CONFIRMED", label: "Confirmed" },
    { value: "CANCELLED", label: "Cancelled" },
  ];

  return (
    <div className="adl-page">
      {/* Announcement */}
      <div className="adl-announcement">
        <span>Admin console</span>
        <i aria-hidden="true" />
        <span>Delivery Management</span>
        <i aria-hidden="true" />
        <span>ZENTO Operations</span>
      </div>

      <main className="adl-main">
        {/* Page header */}
        <header className="adl-page-header">
          <div>
            <p className="adl-eyebrow">Operations</p>
            <h1 className="adl-page-title">Delivery Management</h1>
            <p className="adl-page-sub">
              Assign and monitor delivery orders across your fleet.
            </p>
          </div>
          <div className="adl-page-header__actions">
            <Link to="/home" className="adl-btn adl-btn--ghost">
              ← Storefront
            </Link>
            <button type="button" className="adl-btn adl-btn--signout" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </header>

        {/* Stats */}
        <StatsBar orders={orders} personnel={personnel} />

        {/* Tabs */}
        <div className="adl-tabs" role="tablist">
          <button
            role="tab"
            type="button"
            className={`adl-tab${activeTab === "orders" ? " is-active" : ""}`}
            aria-selected={activeTab === "orders"}
            onClick={() => setActiveTab("orders")}
          >
            <BoxIcon /> Orders
          </button>
          <button
            role="tab"
            type="button"
            className={`adl-tab${activeTab === "personnel" ? " is-active" : ""}`}
            aria-selected={activeTab === "personnel"}
            onClick={() => setActiveTab("personnel")}
          >
            <UserIcon /> Delivery Personnel
          </button>
        </div>

        {/* Orders tab */}
        {activeTab === "orders" && (
          <section className="adl-section" aria-label="Delivery orders">
            {/* Toolbar */}
            <div className="adl-toolbar">
              <div className="adl-search-wrap">
                <SearchIcon />
                <input
                  className="adl-search"
                  type="search"
                  placeholder="Search order, customer, city…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search orders"
                />
              </div>
              <select
                className="adl-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                {STATUS_FILTER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            {/* Table */}
            {filteredOrders.length === 0 ? (
              <div className="adl-empty" role="status">
                <BoxIcon />
                <p>No orders match the current filter.</p>
              </div>
            ) : (
              <div className="adl-table-wrap">
                <table className="adl-table" aria-label="Delivery orders table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Delivery address</th>
                      <th>Status</th>
                      <th>Assigned to</th>
                      <th>Total</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <OrderRow
                        key={order.order_id}
                        order={order}
                        personnel={personnel}
                        onAssign={handleAssign}
                        onReassign={handleReassign}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="adl-rule-note" role="note">
              <TruckIcon />
              Only orders with status <strong>Shipped</strong> can be assigned. Assignment sets the status to <strong>Out for Delivery</strong>.
            </p>
          </section>
        )}

        {/* Personnel tab */}
        {activeTab === "personnel" && (
          <section className="adl-section" aria-label="Delivery personnel">
            <div className="adl-personnel-grid">
              {personnel.map((p) => (
                <PersonnelCard key={p.delivery_id} person={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Assign modal */}
      {assignModal && (
        <AssignModal
          order={assignModal}
          personnel={personnel}
          onClose={() => setAssignModal(null)}
          onConfirm={handleConfirmAssign}
        />
      )}

      {/* Success toast */}
      {successToast && (
        <div className="adl-toast" role="status" aria-live="polite">
          <CheckIcon /> {successToast}
        </div>
      )}

      <footer className="adl-footer">
        <Link className="adl-wordmark" to="/home" aria-label="loco_tns home">
          <img src="/images/loco-logo.png" alt="loco_tns" style={{ height: "26px", width: "auto", display: "block" }} />
        </Link>
        <span>Admin Operations</span>
        <span>Signed in as {user?.first_name ?? "Admin"} · {user?.role ?? "ADMIN"}</span>
      </footer>
    </div>
  );
}
