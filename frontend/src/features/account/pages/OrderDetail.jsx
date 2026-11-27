import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../../auth/context/AuthContext";
import CartButton from "../../cart/components/CartButton";
import "./OrderDetail.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const STATUS_PROGRESSION = ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED"];

const ORDER_STATUS_LABELS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const ORDER_STATUS_CLASSES = {
  PENDING: "zos-status--pending",
  CONFIRMED: "zos-status--confirmed",
  PREPARING: "zos-status--preparing",
  SHIPPED: "zos-status--shipped",
  DELIVERED: "zos-status--delivered",
  CANCELLED: "zos-status--cancelled",
};

const PAYMENT_METHOD_LABELS = {
  CREDIT_CARD: "Credit Card",
  PAYPAL: "PayPal",
  CASH_ON_DELIVERY: "Cash on Delivery",
};

const PAYMENT_STATUS_LABELS = {
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};

const PAYMENT_METHOD_CLASSES = {
  CREDIT_CARD: "zos-payment-icon--card",
  PAYPAL: "zos-payment-icon--paypal",
  CASH_ON_DELIVERY: "zos-payment-icon--cash",
};

function ArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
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

function BoxIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <path d="M3.27 6.96L12 12.01l8.73-5.05" />
      <path d="M12 22.08V12" />
    </svg>
  );
}

function CreditCardIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  );
}

function CashIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2v20M17 5H7" />
      <path d="M17 19H7" />
    </svg>
  );
}

function PayPalIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.5 10.5c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2h-2c0 1.1-.9 2-2 2s-2-.9-2-2H6.5c-1.1 0-2-.9-2-2s.9-2 2-2h2c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2h-2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2h2c1.1 0 2-.9 2-2s-.9-2-2-2h-2zm-1 2.5c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5-.7 1.5-1.5 1.5-1.5-.7-1.5-1.5zm4 0c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5-.7 1.5-1.5 1.5-1.5-.7-1.5-1.5zm-8 0c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5-.7 1.5-1.5-1.5z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function formatOrderDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatPrice(value) {
  const price = Number(value);
  if (!Number.isFinite(price)) return "Price unavailable";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function getPaymentMethodIcon(method) {
  switch (method) {
    case "CREDIT_CARD":
      return <CreditCardIcon />;
    case "PAYPAL":
      return <PayPalIcon />;
    default:
      return <CashIcon />;
  }
}

/* Skeleton */
function OrderSkeleton() {
  return (
    <article className="zos-card zos-skeleton">
      <div className="zos-card-header">
        <div className="zos-skeleton-line zos-skeleton-line--short" />
        <div className="zos-skeleton-line zos-skeleton-line--short" />
      </div>
      <div className="zos-card-details">
        <div className="zos-skeleton-grid">
          <div className="zos-skeleton-line" />
          <div className="zos-skeleton-line" />
          <div className="zos-skeleton-line" />
          <div className="zos-skeleton-line" />
        </div>
      </div>
      <div className="zos-card-actions">
        <div className="zos-skeleton-line zos-skeleton-line--button" />
      </div>
    </article>
  );
}

/* Error State */
function ErrorState({ error, onRetry }) {
  return (
    <div className="zos-error-state" role="alert">
      <p>{error}</p>
      <button type="button" onClick={onRetry}>
        Try again <ArrowIcon />
      </button>
    </div>
  );
}

/* Empty State */
function EmptyState({ onBack }) {
  return (
    <div className="zos-empty-state" role="status">
      <span className="zos-empty-mark" aria-hidden="true"><BoxIcon /></span>
      <p className="zos-eyebrow">Nothing here</p>
      <h2>No order details to display.</h2>
      <button className="zos-primary-button" type="button" onClick={onBack}>
        <ArrowIcon /> Back to orders
      </button>
    </div>
  );
}

/* Order Overview */
function OrderOverview({ order, payment }) {
  const status = order.status ?? "PENDING";
  const statusLabel = ORDER_STATUS_LABELS[status] ?? status;
  const statusClass = ORDER_STATUS_CLASSES[status] ?? "";

  const paymentMethod = payment?.payment_method
    ? PAYMENT_METHOD_LABELS[payment.payment_method] ?? payment.payment_method
    : "\u2014";
  const paymentStatus = payment?.payment_status
    ? PAYMENT_STATUS_LABELS[payment.payment_status] ?? payment.payment_status
    : "\u2014";

  return (
    <section className="zos-overview" aria-labelledby="zos-overview-title">
      <div className="zos-overview-header">
        <div>
          <p className="zos-eyebrow">Order details</p>
          <h2 id="zos-overview-title">
            Order <span className="zos-order-number">{order.order_number ?? `#${order.order_id}`}</span>
          </h2>
        </div>
        <span className={"zos-status-badge " + statusClass}>{statusLabel}</span>
      </div>

      <dl className="zos-overview-grid">
        <div>
          <dt>Placed on</dt>
          <dd>{formatOrderDate(order.created_at)}</dd>
        </div>
        <div>
          <dt>Order total</dt>
          <dd className="zos-total">{formatPrice(order.total_price)}</dd>
        </div>
        <div>
          <dt>Payment method</dt>
          <dd>{paymentMethod}</dd>
        </div>
        <div>
          <dt>Payment status</dt>
          <dd className="zos-payment-status">{paymentStatus}</dd>
        </div>
      </dl>
    </section>
  );
}

/* Order Timeline */
function OrderTimeline({ order }) {
  // The backend does NOT expose order_status_history in the order detail response.
  // The history table exists in the database but GET /api/orders/:id only returns
  // the current order status and created_at.
  // TODO(wire): When backend exposes /api/orders/:id/history, replace with real history data.

  const currentStatus = order.status ?? "PENDING";
  const currentIndex = STATUS_PROGRESSION.indexOf(currentStatus);
  const isDelivered = currentStatus === "DELIVERED";
  const isCancelled = currentStatus === "CANCELLED";

  const timelineItems = STATUS_PROGRESSION.map((status, index) => {
    const isCompleted = index < currentIndex;
    const isCurrent = index === currentIndex;
    const isFuture = index > currentIndex;
    const label = ORDER_STATUS_LABELS[status] ?? status;

    // We only have a reliable timestamp for the first status (PENDING) from order.created_at.
    // Subsequent statuses do not have timestamps from the current API response.
    let timestamp = null;
    if (index === 0 && order.created_at) {
      timestamp = order.created_at;
    }

    return { status, label, isCompleted, isCurrent, isFuture, timestamp };
  });

  // Add cancellation as a final state if applicable
  if (isCancelled) {
    timelineItems.push({
      status: "CANCELLED",
      label: ORDER_STATUS_LABELS.CANCELLED,
      isCompleted: true,
      isCurrent: false,
      isFuture: false,
      timestamp: null,
    });
  }

  return (
    <section className="zos-timeline" aria-labelledby="zos-timeline-title">
      <p className="zos-eyebrow">Order journey</p>
      <h2 id="zos-timeline-title">Status timeline</h2>

      {currentStatus !== "CANCELLED" && !isDelivered && (
        <p className="zos-timeline-note" role="note">
          <span aria-hidden="true">i</span>
          This timeline reflects the current order status. The backend does not currently expose
          historical status change timestamps; only the order placement date is available.
        </p>
      )}

      <ol className="zos-timeline-list">
        {timelineItems.map((item, idx) => (
          <li key={item.status} className="zos-timeline-item">
            <div className="zos-timeline-marker">
              {item.isCompleted ? (
                <CheckIcon />
              ) : item.isCurrent ? (
                <span className="zos-timeline-dot zos-timeline-dot--current" />
              ) : (
                <span className="zos-timeline-dot" />
              )}
            </div>
            {idx < timelineItems.length - 1 && <div className="zos-timeline-connector" />}
            <div className="zos-timeline-content">
              <p className="zos-timeline-label">{item.label}</p>
              {item.timestamp && (
                <time className="zos-timeline-time" dateTime={item.timestamp}>
                  {formatDateTime(item.timestamp)}
                </time>
              )}
              {item.isCurrent && !item.timestamp && (
                <p className="zos-timeline-current">Current status</p>
              )}
              {item.isFuture && (
                <p className="zos-timeline-pending">Awaiting update</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* Ordered Items */
function OrderItems({ items }) {
  return (
    <section className="zos-items" aria-labelledby="zos-items-title">
      <p className="zos-eyebrow">Order contents</p>
      <h2 id="zos-items-title">Items ({items.length})</h2>

      <div className="zos-items-list">
        {items.map((item) => (
          <article key={item.order_item_id} className="zos-item">
            <div className="zos-item-image">
              {/* Product images are not included in the order items API response.
                   TODO(wire): Fetch product images when backend provides them. */}
              <span className="zos-image-placeholder">ZENTO</span>
            </div>
            <div className="zos-item-details">
              <h3>{item.product_name}</h3>
              <p className="zos-item-meta">
                <span>Qty: {item.quantity}</span>
                <span>Unit: {formatPrice(item.price)}</span>
              </p>
            </div>
            <div className="zos-item-total">
              {formatPrice(Number(item.price) * Number(item.quantity))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* Payment Details */
function PaymentDetails({ payment }) {
  if (!payment) {
    return (
      <section className="zos-payment" aria-labelledby="zos-payment-title">
        <p className="zos-eyebrow">Payment</p>
        <h2 id="zos-payment-title">Payment details</h2>
        <p className="zos-payment-none">No payment record found for this order.</p>
      </section>
    );
  }

  const methodLabel = PAYMENT_METHOD_LABELS[payment.payment_method] ?? payment.payment_method;
  const statusLabel = PAYMENT_STATUS_LABELS[payment.payment_status] ?? payment.payment_status;
  const methodClass = PAYMENT_METHOD_CLASSES[payment.payment_method] ?? "";

  return (
    <section className="zos-payment" aria-labelledby="zos-payment-title">
      <p className="zos-eyebrow">Payment</p>
      <h2 id="zos-payment-title">Payment details</h2>

      <dl className="zos-payment-grid">
        <div>
          <dt>Method</dt>
          <dd className="zos-payment-method">
            <span className={"zos-payment-icon " + methodClass}>{getPaymentMethodIcon(payment.payment_method)}</span>
            <span>{methodLabel}</span>
          </dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd className="zos-payment-status">{statusLabel}</dd>
        </div>
        {payment.transaction_id && (
          <div>
            <dt>Transaction ID</dt>
            <dd className="zos-transaction-id">{payment.transaction_id}</dd>
          </div>
        )}
        {payment.paid_at && (
          <div>
            <dt>Paid on</dt>
            <dd>{formatDateTime(payment.paid_at)}</dd>
          </div>
        )}
        <div>
          <dt>Amount</dt>
          <dd className="zos-payment-amount">{formatPrice(payment.amount)}</dd>
        </div>
      </dl>

      {payment.payment_status === "PENDING" && (
        <p className="zos-payment-note" role="note">
          <span aria-hidden="true">i</span>
          This payment is recorded as pending. No payment has been processed by this application.
        </p>
      )}
    </section>
  );
}

/* Delivery Details */
function DeliveryDetails({ order, address }) {
  if (!address) {
    return (
      <section className="zos-delivery" aria-labelledby="zos-delivery-title">
        <p className="zos-eyebrow">Delivery</p>
        <h2 id="zos-delivery-title">Delivery details</h2>
        <p className="zos-delivery-none">No delivery address found for this order.</p>
      </section>
    );
  }

  return (
    <section className="zos-delivery" aria-labelledby="zos-delivery-title">
      <p className="zos-eyebrow">Delivery</p>
      <h2 id="zos-delivery-title">Delivery details</h2>

      <div className="zos-delivery-grid">
        <div className="zos-delivery-address">
          <div className="zos-delivery-address-header">
            <span className="zos-delivery-icon"><PinIcon /></span>
            <p className="zos-delivery-title">{address.title}</p>
            {address.is_default && <span className="zos-default-badge">Default</span>}
          </div>
          <address>
            <span>{address.street}</span>
            <span>{address.city}, {address.postal_code}</span>
            <span>{address.country}</span>
          </address>
        </div>
        <div className="zos-delivery-contact">
          <p className="zos-contact-label">Recipient</p>
          <p className="zos-recipient-name">
            {order.user_first_name || ""} {order.user_last_name || ""}
          </p>
          <p className="zos-recipient-email">{order.user_email || ""}</p>
          <p className="zos-contact-label">Delivery phone</p>
          <p className="zos-delivery-phone">{address.phone_number}</p>
        </div>
      </div>

      <p className="zos-delivery-status" role="status">
        <span className="zos-delivery-status-dot" />
        Current order status: <strong>{ORDER_STATUS_LABELS[order.status] ?? order.status}</strong>
      </p>
    </section>
  );
}

/* Price Breakdown */
function PriceBreakdown({ items, order }) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);

  return (
    <section className="zos-breakdown" aria-labelledby="zos-breakdown-title">
      <p className="zos-eyebrow">Pricing</p>
      <h2 id="zos-breakdown-title">Price breakdown</h2>

      <dl className="zos-breakdown-grid">
        <div>
          <dt>Subtotal ({items.length} {items.length === 1 ? "item" : "items"})</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        {order.delivery_fee && order.delivery_fee > 0 && (
          <div>
            <dt>Delivery fee</dt>
            <dd>{formatPrice(order.delivery_fee)}</dd>
          </div>
        )}
        {order.discount && order.discount > 0 && (
          <div>
            <dt>Discount</dt>
            <dd className="zos-discount">-{formatPrice(order.discount)}</dd>
          </div>
        )}
        <div className="zos-breakdown-total">
          <dt>Order total</dt>
          <dd>{formatPrice(order.total_price)}</dd>
        </div>
      </dl>

      <p className="zos-breakdown-note" role="note">
        <span aria-hidden="true">i</span>
        Prices are from the order record. Delivery fees and discounts are shown when available.
      </p>
    </section>
  );
}

/* Order Actions */
function OrderActions({ order }) {
  const status = order.status ?? "PENDING";
  const canCancel = ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED"].includes(status);
  const isDelivered = status === "DELIVERED";
  const isCancelled = status === "CANCELLED";

  return (
    <section className="zos-actions" aria-labelledby="zos-actions-title">
      <p className="zos-eyebrow">Actions</p>
      <h2 id="zos-actions-title">Order actions</h2>

      <div className="zos-actions-grid">
        {canCancel && !isCancelled && (
          <button
            type="button"
            className="zos-action-button zos-action-button--cancel"
            disabled={false}
          >
            <span>Cancel order</span>
            <ArrowIcon />
          </button>
        )}

        {isDelivered && (
          <button type="button" className="zos-action-button" disabled>
            <span>View invoice</span>
            <ArrowIcon />
          </button>
        )}

        {!isDelivered && !isCancelled && (
          <button type="button" className="zos-action-button" disabled>
            <span>Track shipment</span>
            <ArrowIcon />
          </button>
        )}

        {isCancelled && (
          <p className="zos-action-cancelled">This order has been cancelled.</p>
        )}
      </div>

      <p className="zos-actions-note" role="note">
        <span aria-hidden="true">i</span>
        {canCancel && !isCancelled
          ? "Cancellation is available for orders in Pending, Confirmed, Preparing, or Shipped status. This action requires backend integration."
          : isDelivered
            ? "This order has been delivered. Invoice and tracking features will be available when integrated with the backend."
            : isCancelled
              ? "Cancelled orders cannot be modified."
              : "Tracking information will appear when the order ships and a carrier is assigned."}
      </p>
    </section>
  );
}

export default function OrderDetail() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const { id } = useParams();
  const [orderData, setOrderData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function handleSignOut() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Sign out failed", err);
    }
  }

  useEffect(() => {
    let isActive = true;

    async function fetchOrder() {
      if (!user?.user_id) {
        setError("You must be signed in to view order details.");
        setIsLoading(false);
        return;
      }

      try {
        // Fetch order + items
        const res = await fetch(`${API_BASE_URL}/api/orders/${id}`, {
          credentials: "include",
        });
        const data = await res.json().catch(() => ({}));

        if (!isActive) return;

        if (res.status === 404) {
          setError("Order not found.");
          setIsLoading(false);
          return;
        }
        if (!res.ok) {
          throw new Error(data.message || `Could not load order (${res.status}).`);
        }
        if (!data.result?.order) {
          throw new Error("Order response was not in the expected format.");
        }

        const order = data.result.order;
        const items = data.result.items ?? [];

        // Build a payment object from the joined columns on `order`
        const payment =
          order.payment_method || order.payment_status
            ? {
                payment_method: order.payment_method ?? null,
                payment_status: order.payment_status ?? null,
                amount: order.total_price ?? null,
              }
            : null;

        // Fetch delivery address if the order has one
        let address = null;
        if (order.address_id) {
          try {
            const addrRes = await fetch(
              `${API_BASE_URL}/api/addresses/${order.address_id}`,
              { credentials: "include" }
            );
            if (addrRes.ok) {
              const addrData = await addrRes.json().catch(() => ({}));
              address = addrData.result ?? addrData.data ?? addrData ?? null;
            }
          } catch {
            // non-fatal — UI shows "No delivery address" fallback
          }
        }

        if (!isActive) return;
        setOrderData({ order, items, payment, address });
        setError("");
      } catch (err) {
        if (isActive) setError(err.message || "Could not load order.");
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    fetchOrder();
    return () => {
      isActive = false;
    };
  }, [id, user?.user_id]);

  function handleBack() {
    navigate("/account/orders", { replace: true });
  }

  if (isLoading) {
    return (
      <div className="zos-page">
        <div className="zos-announcement">
          <span>Your order, tracked end to end</span>
          <i aria-hidden="true" />
          <span>Status updates reflect the latest information from our system</span>
        </div>

        <main className="zos-main">
          <div className="zos-skeleton-list" role="status" aria-label="Loading order details">
            <OrderSkeleton />
            <OrderSkeleton />
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="zos-page">
        <div className="zos-announcement">
          <span>Your order, tracked end to end</span>
          <i aria-hidden="true" />
          <span>Status updates reflect the latest information from our system</span>
        </div>

        <main className="zos-main">
          <ErrorState error={error} onRetry={handleBack} />
        </main>
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className="zos-page">
        <div className="zos-announcement">
          <span>Your order, tracked end to end</span>
          <i aria-hidden="true" />
          <span>Status updates reflect the latest information from our system</span>
        </div>

        <main className="zos-main">
          <EmptyState onBack={handleBack} />
        </main>
      </div>
    );
  }

  const order = orderData.order;
  const items = Array.isArray(orderData.items) ? orderData.items : [];
  const payment = orderData.payment ?? null;
  const address = orderData.address ?? null;

  return (
    <div className="zos-page">
      <div className="zos-announcement">
        <span>Your order, tracked end to end</span>
        <i aria-hidden="true" />
        <span>Status updates reflect the latest information from our system</span>
      </div>

      <main className="zos-main">
        <div className="zos-breadcrumbs">
          <Link to="/account">Account</Link>
          <span aria-hidden="true">/</span>
          <Link to="/account/orders">Orders</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Order {order.order_number ?? `#${order.order_id}`}</span>
        </div>

        <div className="zos-dashboard">
          <aside className="zos-sidebar" aria-label="Account navigation">
            <p className="zos-sidebar-label">Your account</p>
            <nav className="zos-side-nav">
              <Link to="/account"><span>01</span> Profile</Link>
              <Link to="/account/orders" className="is-active" aria-current="page">
                <span>02</span> Orders
              </Link>
              <Link to="/account/addresses"><span>03</span> Addresses</Link>
              <Link to="/cart"><span>04</span> Shopping bag</Link>
            </nav>
            <div className="zos-sidebar-note">
              <span className="zos-note-dot" aria-hidden="true" />
              <p>
                <strong>Only your orders.</strong>
                <span>Order history shown here belongs to your signed-in account.</span>
              </p>
            </div>
            <Link className="zos-back-account" to="/account">
              Back to account <ArrowIcon />
            </Link>
            <button
              className="zos-signout"
              type="button"
              style={{
                marginTop: "16px",
                padding: "8px 12px",
                background: "transparent",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: "4px",
                color: "#f85149",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "12px",
                fontWeight: "500"
              }}
              onClick={handleSignOut}
            >
              Sign out <ArrowIcon />
            </button>
          </aside>

          <div className="zos-content">
            <div className="zos-section-heading">
              <div>
                <p className="zos-eyebrow">Order detail</p>
                <h2>
                  Order <strong>{order.order_number ?? `#${order.order_id}`}</strong>
                </h2>
              </div>
            </div>

            <OrderOverview order={order} payment={payment} />
            <OrderTimeline order={order} />
            <OrderItems items={items} />
            <DeliveryDetails order={order} address={address} />
            <PaymentDetails payment={payment} />
            <PriceBreakdown items={items} order={order} />
            <OrderActions order={order} />

            <div className="zos-navigation">
              <Link className="zos-back-link" to="/account/orders">
                <ArrowIcon /> Back to orders
              </Link>
              <Link className="zos-back-link zos-back-link--account" to="/account">
                <ArrowIcon /> Back to account
              </Link>
            </div>

            <div className="zos-schema-note">
              <span className="zos-schema-mark" aria-hidden="true">Z.</span>
              <p>
                Order details include the order number, date, status, items, total, payment method,
                payment status, and delivery address. Status history is not currently exposed by
                the backend; the timeline shows the canonical progression with only the placement
                date available. Cancellation is available for Pending through Shipped orders.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="zos-footer">
        <Link className="zos-wordmark" to="/shop">ZENTO<span>.</span></Link>
        <span>LESS, BUT BETTER.</span>
        <Link to="/account/orders">Back to your orders <ArrowIcon /></Link>
      </footer>
    </div>
  );
}
