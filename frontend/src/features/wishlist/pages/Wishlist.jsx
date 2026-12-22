import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../auth/context/AuthContext";
import { useCart } from "../../cart/hooks/useCart";
import "./wishlist.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const CARD_ASPECT = 0.58; // image area height / width (matches .zw-media in the CSS)

const STATUS_LABELS = {
  ACTIVE: "In stock",
  OUT_OF_STOCK: "Out of stock",
  DISCONTINUED: "Discontinued",
};

// Swatch colours for the little dot next to the colour name (falls back to bronze)
const COLOR_SWATCHES = {
  beige: "#c9b79c",
  black: "#111111",
  white: "#f2efe8",
  red: "#d1262b",
  brown: "#7a4b2a",
  tan: "#b98a5a",
  cream: "#efe4c8",
  green: "#2f6b4a",
  blue: "#2f5d9e",
  navy: "#1d2b4d",
  grey: "#8a8a8a",
  gray: "#8a8a8a",
  orange: "#d9772b",
  yellow: "#e2b92f",
};

const FOOTER_COLS = [
  { title: "Shop", links: ["All Products", "New Arrivals", "Best Sellers", "Collections"] },
  { title: "About", links: ["Our Story", "Our Heritage", "Sustainability", "Blog"] },
  { title: "Customer Care", links: ["FAQ", "Shipping Info", "Returns & Exchanges", "Contact Us"] },
];

/* ---------- Product framing (finds the product inside the photo) ---------- */

const measureCache = new Map();

function measureProduct(src) {
  if (measureCache.has(src)) return measureCache.get(src);

  const promise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const SIZE = 160;
        const EDGE = 4;
        const canvas = document.createElement("canvas");
        canvas.width = SIZE;
        canvas.height = SIZE;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, SIZE, SIZE);
        const { data } = ctx.getImageData(0, 0, SIZE, SIZE);

        const rowHits = new Array(SIZE).fill(0);
        const colHits = new Array(SIZE).fill(0);

        for (let y = 0; y < SIZE; y += 1) {
          let r = 0, g = 0, b = 0, n = 0;
          for (let k = 0; k < EDGE; k += 1) {
            const left = (y * SIZE + k) * 4;
            const right = (y * SIZE + (SIZE - 1 - k)) * 4;
            r += data[left] + data[right];
            g += data[left + 1] + data[right + 1];
            b += data[left + 2] + data[right + 2];
            n += 2;
          }
          r /= n; g /= n; b /= n;

          for (let x = EDGE; x < SIZE - EDGE; x += 1) {
            const i = (y * SIZE + x) * 4;
            const distance = Math.abs(data[i] - r) + Math.abs(data[i + 1] - g) + Math.abs(data[i + 2] - b);
            if (distance > 90) {
              rowHits[y] += 1;
              colHits[x] += 1;
            }
          }
        }

        const first = (list) => list.findIndex((count) => count >= 3);
        const last = (list) => {
          for (let i = list.length - 1; i >= 0; i -= 1) if (list[i] >= 3) return i;
          return -1;
        };

        const minY = first(rowHits), maxY = last(rowHits);
        const minX = first(colHits), maxX = last(colHits);
        if (minX < 0 || minY < 0 || maxX < 0 || maxY < 0) return resolve(null);

        const box = { x0: minX / SIZE, x1: (maxX + 1) / SIZE, y0: minY / SIZE, y1: (maxY + 1) / SIZE };
        const width = box.x1 - box.x0;
        const height = box.y1 - box.y0;
        if (width < 0.15 || height < 0.1 || (width > 0.97 && height > 0.97)) return resolve(null);
        return resolve(box);
      } catch {
        // canvas is tainted (no CORS headers) - fall back to a normal crop
        return resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });

  measureCache.set(src, promise);
  return promise;
}

function getFrameStyle(box, fill, aspect) {
  if (!box) return undefined;
  const width = box.x1 - box.x0;
  const height = box.y1 - box.y0;
  const scale = Math.min(1.6, Math.max(1, Math.min(fill / width, (aspect * 0.78) / height)));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const inset = (1 - aspect) / 2;
  const tx = clamp(0.5 - (scale * (box.x0 + box.x1)) / 2, 1 - scale, 0);
  const ty = clamp(0.5 - (scale * (box.y0 + box.y1)) / 2, 1 - inset - scale, inset);
  return { transform: `translate(${(tx * 100).toFixed(2)}%, ${(ty * 100).toFixed(2)}%) scale(${scale.toFixed(3)})` };
}

function FramedImage({ src, alt = "", loading, fill = 0.8, aspect = CARD_ASPECT }) {
  const [frame, setFrame] = useState({ src: null, style: undefined });

  useEffect(() => {
    let active = true;
    measureProduct(src).then((box) => {
      if (active) setFrame({ src, style: getFrameStyle(box, fill, aspect) });
    });
    return () => { active = false; };
  }, [src, fill, aspect]);

  return (
    <span className="zw-framed">
      <img src={src} alt={alt} loading={loading} style={frame.src === src ? frame.style : undefined} />
    </span>
  );
}

/* ---------- Icons ---------- */

function Icon({ size = 18, children, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}
const ArrowIcon = (p) => (<Icon {...p}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></Icon>);
const ChevronIcon = (p) => (<Icon {...p}><path d="m9 6 6 6-6 6" /></Icon>);
const CartIcon = (p) => (
  <Icon {...p}>
    <circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" />
    <path d="M2.5 3.5h2.6l2.3 11.2a1.6 1.6 0 0 0 1.6 1.3h8.1a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6" />
  </Icon>
);
const PlusIcon = (p) => (<Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>);
const HeartIcon = ({ filled = false, ...p }) => (
  <Icon {...p} fill={filled ? "currentColor" : "none"}>
    <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.3 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
  </Icon>
);
const TrashIcon = (p) => (
  <Icon {...p}>
    <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6M14 11v6" />
  </Icon>
);
const InstagramIcon = (p) => (
  <Icon size={22} {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" /></Icon>
);
const TikTokIcon = (p) => (<Icon size={22} {...p}><path d="M14 3v11.2a3.6 3.6 0 1 1-3.6-3.6" /><path d="M14 3c.3 2.4 1.9 4.1 4.8 4.4" /></Icon>);
const YouTubeIcon = (p) => (
  <Icon size={24} {...p}><rect x="2.5" y="5.5" width="19" height="13" rx="4" />
    <path d="m10 9.2 5 2.8-5 2.8z" fill="currentColor" stroke="none" /></Icon>
);

function formatPrice(price) {
  return "$" + new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(price));
}

function formatSaved(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function isAvailable(product) {
  return product.status === "ACTIVE" && Number(product.stock_quantity) > 0;
}

function getSwatch(color) {
  return COLOR_SWATCHES[String(color || "").trim().toLowerCase()] || "#b07a4f";
}

/* ---------- Pieces ---------- */

function WishlistSkeleton() {
  return (
    <article className="zw-card zw-skeleton">
      <div className="zw-media zw-skeleton-line" />
      <div className="zw-card-info">
        <div className="zw-skeleton-line" />
        <div className="zw-skeleton-line zw-skeleton-line--short" />
        <div className="zw-skeleton-line zw-skeleton-line--button" />
      </div>
    </article>
  );
}

function EmptyWishlist({ isGuest }) {
  return (
    <div className="zw-empty" role="status">
      <span className="zw-empty-heart"><HeartIcon size={44} /></span>
      <h2>{isGuest ? <>Sign in to see your <em>wishlist</em></> : <>Nothing saved <em>yet</em></>}</h2>
      <p>
        {isGuest
          ? "Sign in to save pieces you love and move them to your bag whenever you are ready."
          : "Tap the heart on anything you like and it will wait for you here."}
      </p>
      <Link className="zw-pill zw-pill-dark" to={isGuest ? "/login" : "/shop"}>
        {isGuest ? "Sign in" : "Browse the shop"} <ArrowIcon size={16} />
      </Link>
    </div>
  );
}

function WishlistCard({ item, index = 0, isRemoving, onRemove, onAddToCart }) {
  const product = item.product;
  const available = isAvailable(product);
  const stock = Number(product.stock_quantity);
  const badge = !available ? STATUS_LABELS[product.status] || "Unavailable" : stock <= 5 ? `Only ${stock} left` : "";
  const saved = formatSaved(item.created_at);
  const detailsPath = "/products/" + product.product_id;
  const hasVariant = Boolean(product.size || product.color);

  return (
    <article className={`zw-card${isRemoving ? " is-removing" : ""}`} role="listitem"
      style={{ "--i": Math.min(index, 8) }}
      aria-label={product.name + ", " + formatPrice(product.price)}>
      <div className="zw-media">
        <Link to={detailsPath} className="zw-image-link" aria-label={"View " + product.name + " details"}>
          {product.image ? (
            <FramedImage src={product.image} alt={product.name} loading="lazy" />
          ) : (
            <span className="zw-image-fallback">{product.brand.slice(0, 1).toLowerCase()}</span>
          )}
        </Link>
        {badge && <span className="zw-badge">{badge}</span>}
        <button type="button" className="zw-heart" disabled={isRemoving}
          aria-label={"Remove " + product.name + " from wishlist"} onClick={() => onRemove(product.product_id)}>
          <HeartIcon filled size={22} />
        </button>
      </div>

      <div className="zw-card-info">
        <h3><Link to={detailsPath}>{product.name}</Link></h3>
        <span className="zw-price">{formatPrice(product.price)}</span>
        <p className="zw-meta">
          {hasVariant ? (
            <>
              {product.size && <span>Size: {product.size}</span>}
              {product.size && product.color && <i className="zw-sep" aria-hidden="true" />}
              {product.color && (
                <span className="zw-color">
                  Color: {product.color}
                  <b className="zw-swatch" style={{ background: getSwatch(product.color) }} aria-hidden="true" />
                </span>
              )}
            </>
          ) : (
            <span>{product.category}{saved && <> · saved {saved}</>}</span>
          )}
        </p>
        <div className="zw-buy-actions">
          <button type="button" className="zw-add" disabled={!available || isRemoving} onClick={() => onAddToCart(product)}>
            {available ? <><CartIcon size={18} /> Add to Cart</> : "Sold out"}
          </button>
          <button type="button" className="zw-trash" disabled={isRemoving}
            aria-label={"Remove " + product.name + " from wishlist"} onClick={() => onRemove(product.product_id)}>
            <TrashIcon size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Wishlist() {
  const { user } = useContext(AuthContext);
  const { addItem, openCart } = useCart();

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [isClearing, setIsClearing] = useState(false);
  const [isAddingAll, setIsAddingAll] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState("saved");

  // Fetch wishlist from backend
  useEffect(() => {
    let isActive = true;

    async function fetchWishlist() {
      if (!user?.user_id) {
        setItems([]);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(API_BASE_URL + "/api/wishlist", { credentials: "include" });
        const data = await response.json().catch(() => ({}));
        if (!isActive) return;

        if (!response.ok) throw new Error(data.message || "Could not load wishlist (" + response.status + ").");
        if (!Array.isArray(data.result)) throw new Error("Wishlist response was not in the expected format.");

        setItems(
          data.result.map((item) => ({
            product: {
              product_id: item.product_id,
              sku: item.sku || "",
              name: item.name,
              brand: item.brand || "Other",
              category: item.category || "Other",
              price: Number(item.price),
              stock_quantity: Number(item.stock_quantity),
              status: item.status || "ACTIVE",
              image: item.image_url || "",
              // optional - shown only if your API sends them
              size: item.size || "",
              color: item.color || "",
            },
            wishlist_item_id: item.wishlist_item_id,
            created_at: item.created_at,
          })),
        );
        setError("");
      } catch (err) {
        if (isActive) {
          console.error("Could not load wishlist:", err);
          setError(err.message || "Could not load your wishlist. Please try again.");
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    fetchWishlist();
    return () => { isActive = false; };
  }, [user?.user_id]);

  // Toast notice
  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(""), 2800);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  async function handleRemove(productId) {
    if (!user?.user_id) {
      setItems((current) => current.filter((item) => item.product.product_id !== productId));
      setNotice("Removed from your local wishlist");
      return;
    }

    setRemovingId(productId);
    try {
      const response = await fetch(API_BASE_URL + "/api/wishlist/" + productId, { method: "DELETE", credentials: "include" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not remove from wishlist.");

      setItems((current) => current.filter((item) => item.product.product_id !== productId));
      setNotice("Removed from your wishlist");
    } catch (err) {
      console.error("Could not remove from wishlist:", err);
      setNotice(err.message || "Could not remove item. Please try again.");
    } finally {
      setRemovingId(null);
    }
  }

  // Clear the whole wishlist (reuses the same DELETE endpoint, once per item)
  async function handleClear() {
    if (isClearing || items.length === 0) return;
    if (!window.confirm("Remove all items from your wishlist?")) return;

    if (!user?.user_id) {
      setItems([]);
      setNotice("Your wishlist has been cleared");
      return;
    }

    setIsClearing(true);
    const results = await Promise.allSettled(
      items.map(async (item) => {
        const productId = item.product.product_id;
        const response = await fetch(API_BASE_URL + "/api/wishlist/" + productId, { method: "DELETE", credentials: "include" });
        if (!response.ok) throw new Error("Could not remove item.");
        return productId;
      }),
    );

    const removed = new Set(results.filter((r) => r.status === "fulfilled").map((r) => r.value));
    setItems((current) => current.filter((item) => !removed.has(item.product.product_id)));
    setNotice(removed.size === results.length ? "Your wishlist has been cleared" : "Some items could not be removed. Please try again.");
    setIsClearing(false);
  }

  async function handleAddToCart(product) {
    if (!product || !isAvailable(product)) return;

    const result = await addItem(product, 1);
    setNotice(
      result.ok
        ? result.quantity + " " + (result.quantity === 1 ? "piece" : "pieces") + " added to your bag"
        : result.message,
    );
    if (result.ok) openCart();
  }

  const stats = useMemo(() => {
    const available = items.filter((item) => isAvailable(item.product));
    return {
      available,
      total: items.reduce((sum, item) => sum + item.product.price, 0),
    };
  }, [items]);

  const visibleItems = useMemo(() => {
    const list = availableOnly ? items.filter((item) => isAvailable(item.product)) : [...items];
    if (sortBy === "price-low") list.sort((a, b) => a.product.price - b.product.price);
    if (sortBy === "price-high") list.sort((a, b) => b.product.price - a.product.price);
    if (sortBy === "name") list.sort((a, b) => a.product.name.localeCompare(b.product.name));
    return list;
  }, [items, availableOnly, sortBy]);

  // Add every available piece currently shown to the bag, one at a time
  async function handleAddAll() {
    const targets = visibleItems.filter((item) => isAvailable(item.product));
    if (isAddingAll || targets.length === 0) return;

    setIsAddingAll(true);
    let added = 0;
    for (const item of targets) {
      const result = await addItem(item.product, 1);
      if (result.ok) added += 1;
    }
    setIsAddingAll(false);

    if (added > 0) {
      setNotice(`${added} ${added === 1 ? "piece" : "pieces"} added to your bag`);
      openCart();
    } else {
      setNotice("Could not add these pieces to your bag. Please try again.");
    }
  }

  const isGuest = !user?.user_id;
  const showHead = !isGuest && !isLoading && !error && items.length > 0;
  const addableCount = visibleItems.filter((item) => isAvailable(item.product)).length;

  let content;
  if (isGuest) {
    content = <EmptyWishlist isGuest />;
  } else if (isLoading) {
    content = (
      <div className="zw-grid" role="status" aria-label="Loading wishlist">
        <WishlistSkeleton /><WishlistSkeleton /><WishlistSkeleton /><WishlistSkeleton />
      </div>
    );
  } else if (error) {
    content = (
      <div className="zw-error-state" role="alert">
        <p>{error}</p>
        <button type="button" onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  } else if (items.length === 0) {
    content = <EmptyWishlist />;
  } else if (visibleItems.length === 0) {
    content = (
      <div className="zw-empty">
        <h2>Nothing <em>available</em> right now</h2>
        <p>Everything on your wishlist is currently out of stock.</p>
        <button type="button" className="zw-pill zw-pill-dark" onClick={() => setAvailableOnly(false)}>Show all saved pieces</button>
      </div>
    );
  } else {
    content = (
      <div className="zw-grid" role="list" aria-label="Wishlist items">
        {visibleItems.map((item, index) => (
          <WishlistCard key={item.product.product_id} item={item} index={index}
            isRemoving={removingId === item.product.product_id || isClearing}
            onRemove={handleRemove} onAddToCart={handleAddToCart} />
        ))}
      </div>
    );
  }

  return (
    <div className="zw-page" id="top">
      <header className="zw-hero">
        <div className="zw-hero-copy">
          <nav className="zw-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/home">Home</Link>
            <ChevronIcon size={14} />
            <span aria-current="page">Wishlist</span>
          </nav>
          <h1>My Wishlist</h1>
          <p className="zw-hero-sub">
            {isGuest ? "Sign in to save your favorite sneakers." : "Your favorite sneakers, saved for later."}
          </p>
          <span className="zw-hero-mark" aria-hidden="true"><i /></span>
        </div>
      </header>

      <div className="zw-body">
        <main className="zw-panel">
          {notice && <p className="zw-toast" role="status">{notice}</p>}

          {showHead && (
            <>
              <div className="zw-panel-head">
                <p className="zw-count">
                  <HeartIcon size={30} />
                  <span>{items.length} {items.length === 1 ? "Item" : "Items"}</span>
                </p>
                <button type="button" className="zw-clear" onClick={handleClear} disabled={isClearing}>
                  <TrashIcon size={15} /> {isClearing ? "Clearing..." : "Clear Wishlist"}
                </button>
              </div>

              <div className="zw-toolbar">
                <div className="zw-summary">
                  <p className="zw-total"><span>Total value</span> <strong>{formatPrice(stats.total)}</strong></p>
                  <div className="zw-segment" role="group" aria-label="Filter saved pieces">
                    <button type="button" className={!availableOnly ? "is-on" : ""} aria-pressed={!availableOnly}
                      onClick={() => setAvailableOnly(false)}>All ({items.length})</button>
                    <button type="button" className={availableOnly ? "is-on" : ""} aria-pressed={availableOnly}
                      onClick={() => setAvailableOnly(true)}>Available ({stats.available.length})</button>
                  </div>
                </div>
                <div className="zw-tools">
                  <label className="zw-sort">
                    <span>Sort by</span>
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                      <option value="saved">Recently saved</option>
                      <option value="price-low">Price: low to high</option>
                      <option value="price-high">Price: high to low</option>
                      <option value="name">Name</option>
                    </select>
                  </label>
                  <button type="button" className="zw-pill zw-pill-dark" onClick={handleAddAll}
                    disabled={isAddingAll || addableCount === 0}>
                    <PlusIcon size={15} /> {isAddingAll ? "Adding..." : `Add ${addableCount} to bag`}
                  </button>
                </div>
              </div>
            </>
          )}

          {content}

          {showHead && (
            <p className="zw-note">Prices are shown as stored; the product API does not specify a currency.</p>
          )}
        </main>
      </div>

      <footer className="zw-footer">
        <div className="zw-footer-art" aria-hidden="true" />
        <div className="zw-footer-top">
          <div className="zw-footer-brand">
            <Link to="/home" aria-label="loco_tns home">
              <img src="/images/loco-logo.png" alt="loco_tns" />
            </Link>
            <p>More than sneakers.<br />A piece of our culture.</p>
            <div className="zw-social">
              <a href="#top" aria-label="Instagram"><InstagramIcon /></a>
              <a href="#top" aria-label="TikTok"><TikTokIcon /></a>
              <a href="#top" aria-label="YouTube"><YouTubeIcon /></a>
            </div>
          </div>
          {FOOTER_COLS.map((column) => (
            <div className="zw-footer-col" key={column.title}>
              <h3>{column.title}</h3>
              {column.links.map((link) => <a href="#top" key={link}>{link}</a>)}
            </div>
          ))}
          <div className="zw-footer-news">
            <h3>Stay in the loop</h3>
            <p>Get exclusive drops and updates.</p>
            <form onSubmit={(event) => event.preventDefault()}>
              <input type="email" placeholder="Your email address" aria-label="Email address" />
              <button type="submit" aria-label="Subscribe"><ArrowIcon /></button>
            </form>
          </div>
        </div>
        <div className="zw-footer-bottom">
          <p>© {new Date().getFullYear()} loco_tns. All rights reserved.</p>
          <p><a href="#top">Privacy Policy</a> · <a href="#top">Terms of Service</a></p>
        </div>
      </footer>
    </div>
  );
}