import { useContext, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../auth/context/AuthContext';
import './orders.css';

const BRAND = 'loco_tns';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const ORDER_STATUS_LABELS = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

const ORDER_STATUS_CLASSES = {
  PENDING: 'or-status--processing',
  CONFIRMED: 'or-status--processing',
  PREPARING: 'or-status--processing',
  SHIPPED: 'or-status--shipped',
  OUT_FOR_DELIVERY: 'or-status--shipped',
  DELIVERED: 'or-status--delivered',
  CANCELLED: 'or-status--cancelled',
};

const PAYMENT_METHOD_LABELS = {
  CASH_ON_DELIVERY: 'Cash on Delivery',
  CREDIT_CARD: 'Credit Card',
  PAYPAL: 'PayPal',
};

const PAYMENT_STATUS_LABELS = {
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
};

/* progress track: which step each status belongs to */
const TRACK_STEPS = ['Placed', 'Preparing', 'On the way', 'Delivered'];
const TRACK_INDEX = {
  PENDING: 0,
  CONFIRMED: 0,
  PREPARING: 1,
  SHIPPED: 2,
  OUT_FOR_DELIVERY: 2,
  DELIVERED: 3,
};

const IN_PROGRESS = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'OUT_FOR_DELIVERY'];

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'progress', label: 'In progress' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

const FOOTER_COLS = [
  { title: 'Shop', links: ['All Products', 'New Arrivals', 'Best Sellers', 'Collections'] },
  { title: 'About', links: ['Our Story', 'Our Heritage', 'Sustainability', 'Blog'] },
  { title: 'Customer Care', links: ['FAQ', 'Shipping Info', 'Returns & Exchanges', 'Contact Us'] },
];

function matchesTab(order, tab) {
  const status = order.status ?? 'PENDING';
  if (tab === 'progress') return IN_PROGRESS.includes(status);
  if (tab === 'delivered') return status === 'DELIVERED';
  if (tab === 'cancelled') return status === 'CANCELLED';
  return true;
}

function formatOrderDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(date);
}

function formatPrice(value) {
  return Math.round(Number(value) || 0) + ' TND';
}

function getPrimaryImage(images) {
  if (!Array.isArray(images)) return '';
  return images.find((image) => image.is_primary)?.image_url ?? images[0]?.image_url ?? '';
}

function getOrderItems(order) {
  return Array.isArray(order?.items) ? order.items : [];
}

function formatPaymentMethod(method) {
  if (!method) return 'Cash on Delivery';
  return PAYMENT_METHOD_LABELS[method] ?? method.replace(/_/g, ' ');
}

function formatPaymentStatus(status) {
  if (!status) return 'Pending';
  return PAYMENT_STATUS_LABELS[status] ?? status;
}

/* ───────────── icons ───────────── */
function Icon({ size = 18, children, ...props }) {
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
      {...props}
    >
      {children}
    </svg>
  );
}
const UserIcon = () => (
  <Icon size={16}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
  </Icon>
);
const BagIcon = () => (
  <Icon size={16}>
    <path d="M6 7h12l1 13H5L6 7z" />
    <path d="M9 7a3 3 0 0 1 6 0" />
  </Icon>
);
const PinIcon = (p) => (
  <Icon size={16} {...p}>
    <path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z" />
    <circle cx="12" cy="9" r="2.5" />
  </Icon>
);
const OutIcon = () => (
  <Icon size={16}>
    <path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9" />
  </Icon>
);
const CheckIcon = (p) => (
  <Icon size={13} strokeWidth="2.2" {...p}>
    <path d="m5 12 5 5 9-10" />
  </Icon>
);
const ArrowIcon = (p) => (
  <Icon size={15} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);
const ArrowLeftIcon = (p) => (
  <Icon size={15} {...p}>
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </Icon>
);
const ShieldIcon = (p) => (
  <Icon size={20} {...p}>
    <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
    <path d="m8.5 12 2.5 2.5L16 9.5" />
  </Icon>
);
const CardIcon = (p) => (
  <Icon size={14} {...p}>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="M2 10h20" />
  </Icon>
);
const OrnamentIcon = (p) => (
  <Icon {...p}>
    <path d="M12 2.5 21.5 12 12 21.5 2.5 12z" />
    <path d="M12 6.8 17.2 12 12 17.2 6.8 12z" />
    <path d="M12 10.2 13.8 12 12 13.8 10.2 12z" fill="currentColor" />
    <path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3" />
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

function Logo() {
  return (
    <Link to="/home" className="or-logo" aria-label={`${BRAND} home`}>
      <img className="or-logo-img" src="/images/loco-logo.png" alt={BRAND} />
    </Link>
  );
}

/* ───────────── item thumbnail ───────────── */
function ItemThumb({ image, name }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="or-thumb">
      {image && !failed ? (
        <img
          src={image}
          alt={name || 'Order item'}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="or-thumb-fallback" aria-hidden="true">
          <OrnamentIcon size={20} strokeWidth={1.3} />
        </span>
      )}
    </div>
  );
}

/* ───────────── order card ───────────── */
function OrderCard({ order, index, isSelected, imageMap, onSelect, onViewDetails }) {
  const status = order.status ?? 'PENDING';
  const statusLabel = ORDER_STATUS_LABELS[status] ?? status;
  const statusClass = ORDER_STATUS_CLASSES[status] ?? '';
  const step = TRACK_INDEX[status];
  const cancelled = status === 'CANCELLED';
  const delivered = status === 'DELIVERED';
  const items = getOrderItems(order);
  const totalQty = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  return (
    <article
      className={'or-card' + (isSelected ? ' is-selected' : '')}
      onClick={() => onSelect(order.order_id)}
    >
      <div className="or-card-header">
        <div className="or-card-title-group">
          <span
            className={'or-step-circle' + (delivered ? ' is-done' : isSelected ? ' is-active' : '')}
            aria-hidden="true"
          >
            {delivered ? <CheckIcon size={15} /> : index + 1}
          </span>
          <div>
            <div className="or-order-id">Order #{order.order_number ?? order.order_id}</div>
            <div className="or-card-sub">
              <span className={'or-status-badge ' + statusClass}>
                {delivered && <CheckIcon size={12} />}
                {statusLabel}
              </span>
              <span className="or-date">{formatOrderDate(order.created_at)}</span>
            </div>
          </div>
        </div>

        <div className="or-card-total">
          <strong>{formatPrice(order.total_price)}</strong>
          <span>
            {totalQty > 0
              ? `${totalQty} ${totalQty === 1 ? 'pair' : 'pairs'}`
              : formatOrderDate(order.created_at)}
          </span>
        </div>
      </div>

      {/* Inline item preview strip */}
      {items.length > 0 && (
        <div className="or-card-items" aria-label="Items in this order">
          {items.slice(0, 3).map((item) => (
            <div key={item.order_item_id} className="or-mini-item">
              <ItemThumb
                image={imageMap[item.product_id]}
                name={item.product_name}
              />
              <div className="or-mini-copy">
                <p>{item.product_name}</p>
                <span>Qty: {item.quantity}</span>
              </div>
            </div>
          ))}
          {items.length > 3 && (
            <span className="or-more-pill">+{items.length - 3} more</span>
          )}
        </div>
      )}

      {!cancelled && step !== undefined && (
        <ol
          className={'or-track' + (delivered ? ' is-complete' : '')}
          aria-label={'Order progress: ' + statusLabel}
        >
          {TRACK_STEPS.map((label, i) => (
            <li
              key={label}
              className={i < step ? 'is-done' : i === step ? 'is-current' : ''}
              aria-current={i === step ? 'step' : undefined}
            >
              <i aria-hidden="true" />
              <span>{label}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="or-card-footer">
        <div className="or-meta">
          {order.payment_method && (
            <span>
              <CardIcon /> {formatPaymentMethod(order.payment_method)}
            </span>
          )}
          {order.shipping_city && (
            <span>
              <PinIcon size={14} /> {order.shipping_city}
            </span>
          )}
        </div>

        <div className="or-card-actions">
          <button
            type="button"
            className={'or-btn-summary' + (isSelected ? ' is-active' : '')}
            aria-pressed={isSelected}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(order.order_id);
            }}
          >
            {isSelected ? 'Viewing summary' : 'Summary'}
          </button>
          <button
            type="button"
            className="or-btn-outline"
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(order.order_id);
            }}
          >
            View details <ArrowIcon />
          </button>
        </div>
      </div>
    </article>
  );
}

/* ───────────── sticky order summary panel ───────────── */
function OrderSummary({ order, allOrdersCount, totalSpent, imageMap, onViewDetails }) {
  const items = getOrderItems(order);
  const status = order?.status ?? 'PENDING';
  const statusLabel = ORDER_STATUS_LABELS[status] ?? status;
  const statusClass = ORDER_STATUS_CLASSES[status] ?? '';

  const subtotal = items.length > 0
    ? items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0)
    : Number(order?.total_price) || 0;

  return (
    <aside className="or-summary" aria-label="Order Summary">
      <div className="or-summary-head">
        <h2>Order Summary</h2>
        <span className="or-summary-rule" aria-hidden="true" />
      </div>

      {order ? (
        <>
          <div className="or-summary-ref">
            <div>
              <span className="or-summary-kicker">Selected order</span>
              <strong>#{order.order_number ?? order.order_id}</strong>
            </div>
            <span className={'or-status-badge ' + statusClass}>
              {status === 'DELIVERED' && <CheckIcon size={12} />}
              {statusLabel}
            </span>
          </div>

          {items.length > 0 ? (
            <ul className="or-summary-items">
              {items.map((item) => {
                const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 0);
                return (
                  <li key={item.order_item_id} className="or-summary-item">
                    <ItemThumb
                      image={imageMap[item.product_id]}
                      name={item.product_name}
                    />
                    <div className="or-summary-item-info">
                      <p className="or-summary-item-name">{item.product_name}</p>
                      <span className="or-summary-item-meta">Qty: {item.quantity}</span>
                      <span className="or-summary-item-meta">
                        Unit: {formatPrice(item.price)}
                      </span>
                    </div>
                    <strong className="or-summary-item-price">{formatPrice(lineTotal)}</strong>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="or-summary-empty">
              Item details will appear on the full order page.
            </p>
          )}

          <div className="or-summary-totals">
            <div className="or-summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="or-summary-row">
              <span>Shipping</span>
              <span className="or-summary-free">Free</span>
            </div>
            <div className="or-summary-row">
              <span>Payment</span>
              <span>{formatPaymentMethod(order.payment_method)}</span>
            </div>
            <div className="or-summary-row">
              <span>Payment status</span>
              <span>{formatPaymentStatus(order.payment_status)}</span>
            </div>
            <div className="or-summary-divider" aria-hidden="true" />
            <div className="or-summary-row or-summary-total">
              <span>Total</span>
              <strong>{formatPrice(order.total_price)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="or-btn-solid or-summary-cta"
            onClick={() => onViewDetails(order.order_id)}
          >
            View full details <ArrowIcon />
          </button>

          <div className="or-summary-overview">
            <span>
              <small>All orders</small>
              <strong>{allOrdersCount}</strong>
            </span>
            <span className="or-summary-overview-sep" aria-hidden="true" />
            <span>
              <small>Total spent</small>
              <strong>{formatPrice(totalSpent)}</strong>
            </span>
          </div>
        </>
      ) : (
        <div className="or-summary-placeholder">
          <p>Select an order to review its items, pricing, and delivery status.</p>
          <div className="or-summary-overview">
            <span>
              <small>All orders</small>
              <strong>{allOrdersCount}</strong>
            </span>
            <span className="or-summary-overview-sep" aria-hidden="true" />
            <span>
              <small>Total spent</small>
              <strong>{formatPrice(totalSpent)}</strong>
            </span>
          </div>
        </div>
      )}

      <div className="or-trust">
        <span className="or-trust-icon" aria-hidden="true">
          <ShieldIcon size={20} />
        </span>
        <div>
          <strong>Authentic &amp; Protected Orders</strong>
          <p>Cash on delivery and free shipping across Tunisia.</p>
        </div>
      </div>
    </aside>
  );
}

export default function Orders() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [imageMap, setImageMap] = useState({});
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrders() {
      setIsLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_BASE_URL}/api/orders`, {
          credentials: 'include',
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to load orders');
        const loadedOrders = Array.isArray(data.result) ? data.result : [];
        setOrders(loadedOrders);

        // Hydrate product thumbnails using existing /api/products/:id/images endpoint
        const uniqueProductIds = Array.from(
          new Set(
            loadedOrders.flatMap((order) =>
              getOrderItems(order)
                .map((item) => item.product_id)
                .filter((id) => id !== null && id !== undefined),
            ),
          ),
        );

        if (uniqueProductIds.length > 0) {
          const entries = await Promise.all(
            uniqueProductIds.map(async (productId) => {
              try {
                const imgRes = await fetch(`${API_BASE_URL}/api/products/${productId}/images`, {
                  signal: controller.signal,
                });
                if (!imgRes.ok) return [productId, ''];
                const imgData = await imgRes.json();
                return [productId, getPrimaryImage(imgData.result)];
              } catch (imgErr) {
                if (imgErr.name === 'AbortError') throw imgErr;
                return [productId, ''];
              }
            }),
          );
          if (!controller.signal.aborted) {
            setImageMap(Object.fromEntries(entries));
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError') setError('Could not load your orders.');
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    fetchOrders();
    return () => controller.abort();
  }, [reloadKey]);

  const stats = useMemo(
    () => ({
      all: orders.length,
      progress: orders.filter((o) => matchesTab(o, 'progress')).length,
      delivered: orders.filter((o) => matchesTab(o, 'delivered')).length,
      cancelled: orders.filter((o) => matchesTab(o, 'cancelled')).length,
    }),
    [orders],
  );

  const totalSpent = useMemo(
    () =>
      orders
        .filter((o) => (o.status ?? 'PENDING') !== 'CANCELLED')
        .reduce((sum, o) => sum + (Number(o.total_price) || 0), 0),
    [orders],
  );

  const visibleOrders = useMemo(() => orders.filter((o) => matchesTab(o, tab)), [orders, tab]);

  const selectedOrder = useMemo(() => {
    if (visibleOrders.length === 0) return null;
    return (
      visibleOrders.find((order) => order.order_id === selectedOrderId) ?? visibleOrders[0]
    );
  }, [visibleOrders, selectedOrderId]);

  return (
    <div className="or" id="top">
      {/* PAGE HEADER */}
      <section className="or-hero" aria-label="Orders header">
        <div className="or-hero-scrim" aria-hidden="true" />
        <div className="or-hero-inner">
          <p className="or-eyebrow">
            Your drops
            <span aria-hidden="true" />
          </p>
          <h1>My orders</h1>
          <p className="or-sub">Track every pair, from the loom to your door.</p>
        </div>
      </section>

      <div className="or-container">
        {/* ACCOUNT NAV STRIP */}
        <div className="or-account-bar">
          <nav className="or-nav" aria-label="Account">
            <Link to="/account" className="or-nav-item">
              <UserIcon /> Profile
            </Link>
            <Link to="/account/orders" className="or-nav-item is-active" aria-current="page">
              <BagIcon /> Orders
            </Link>
            <Link to="/account/addresses" className="or-nav-item">
              <PinIcon size={16} /> Addresses
            </Link>
          </nav>
          <button
            type="button"
            onClick={() => logout()}
            className="or-nav-item or-nav-out"
          >
            <OutIcon /> Sign out
          </button>
        </div>

        {/* TWO-COLUMN WORKSPACE: LEFT ORDERS LIST / RIGHT ORDER SUMMARY */}
        <div className="or-body">
          <main className="or-content">
            {!isLoading && !error && orders.length > 0 && (
              <>
                <section className="or-stats" aria-label="Order totals">
                  <div className="or-stat-card">
                    <div className="or-stat-val">{stats.all}</div>
                    <div className="or-stat-label">Total orders</div>
                  </div>
                  <div className="or-stat-card">
                    <div className="or-stat-val">{stats.progress}</div>
                    <div className="or-stat-label">In progress</div>
                  </div>
                  <div className="or-stat-card">
                    <div className="or-stat-val">{stats.delivered}</div>
                    <div className="or-stat-label">Delivered</div>
                  </div>
                </section>

                <div className="or-tabs" role="tablist" aria-label="Filter orders">
                  {TABS.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      role="tab"
                      aria-selected={tab === t.key}
                      className={'or-tab' + (tab === t.key ? ' is-active' : '')}
                      onClick={() => setTab(t.key)}
                    >
                      {t.label} <span>{stats[t.key]}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {isLoading ? (
              <div className="or-order-grid" role="status" aria-live="polite" aria-label="Loading orders">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="or-skeleton" />
                ))}
              </div>
            ) : error ? (
              <div className="or-error" role="alert">
                <p>{error}</p>
                <button
                  type="button"
                  className="or-btn-outline"
                  onClick={() => setReloadKey((k) => k + 1)}
                >
                  Try again
                </button>
              </div>
            ) : orders.length === 0 ? (
              <div className="or-empty">
                <svg viewBox="0 0 120 130" width="84" aria-hidden="true">
                  <path
                    d="M10 128V52Q10 8 60 8Q110 8 110 52V128"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M22 128V54Q22 20 60 20Q98 20 98 54V128"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />
                </svg>
                <h2>You have no orders yet</h2>
                <p>Your first pair is waiting in the shop.</p>
                <Link to="/shop" className="or-btn-solid">
                  Shop the drop <ArrowIcon />
                </Link>
              </div>
            ) : visibleOrders.length === 0 ? (
              <div className="or-empty or-empty--small">
                <p>No orders in this view.</p>
              </div>
            ) : (
              <div className="or-order-grid">
                {visibleOrders.map((order, idx) => (
                  <OrderCard
                    key={order.order_id}
                    order={order}
                    index={idx}
                    isSelected={selectedOrder?.order_id === order.order_id}
                    imageMap={imageMap}
                    onSelect={setSelectedOrderId}
                    onViewDetails={(id) => navigate(`/account/orders/${id}`)}
                  />
                ))}
              </div>
            )}

            {/* BOTTOM ACTION ROW */}
            <div className="or-bottom-bar">
              <Link to="/shop" className="or-back-link">
                <ArrowLeftIcon /> Back to Shop
              </Link>
              <Link to="/shop" className="or-btn-solid">
                Continue Shopping <ArrowIcon />
              </Link>
            </div>
          </main>

          {/* RIGHT STICKY ORDER SUMMARY */}
          <OrderSummary
            order={selectedOrder}
            allOrdersCount={stats.all}
            totalSpent={totalSpent}
            imageMap={imageMap}
            onViewDetails={(id) => navigate(`/account/orders/${id}`)}
          />
        </div>
      </div>

      {/* FOOTER */}
      <footer className="or-footer">
        <div className="or-footer-top">
          <div className="or-footer-brand">
            <Logo />
            <p>
              More than sneakers.
              <br />A piece of our culture.
            </p>
            <div className="or-social">
              <a href="#top" aria-label="Instagram">
                <InstagramIcon size={20} />
              </a>
              <a href="#top" aria-label="TikTok">
                <TiktokIcon size={20} />
              </a>
              <a href="#top" aria-label="YouTube">
                <YoutubeIcon size={22} />
              </a>
            </div>
          </div>

          {FOOTER_COLS.map((col) => (
            <div key={col.title} className="or-footer-col">
              <h4>{col.title}</h4>
              {col.links.map((l) => (
                <a key={l} href="#top">
                  {l}
                </a>
              ))}
            </div>
          ))}

          <div className="or-footer-news">
            <h4>Stay in the loop</h4>
            <p>Get exclusive drops and updates.</p>
            <form className="or-news-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Your email address" aria-label="Email address" />
              <button type="submit" aria-label="Subscribe">
                <ArrowIcon />
              </button>
            </form>
          </div>
        </div>
        <div className="or-footer-bottom">
          <p>
            © {new Date().getFullYear()} {BRAND}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
