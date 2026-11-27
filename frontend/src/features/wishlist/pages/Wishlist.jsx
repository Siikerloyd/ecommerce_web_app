import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../auth/context/AuthContext";
import { useCart } from "../../cart/hooks/useCart";
import "./wishlist.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const STATUS_LABELS = {
  ACTIVE: "In stock",
  OUT_OF_STOCK: "Out of stock",
  DISCONTINUED: "Discontinued",
};

const STATUS_CLASSES = {
  ACTIVE: "zw-available",
  OUT_OF_STOCK: "zw-unavailable",
  DISCONTINUED: "zw-unavailable",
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

function TrashIcon({ ...props }) {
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
      {...props}
    >
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function BagIcon() {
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
      <path d="M5 8h14l1 13H4L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(price));
}

function WishlistSkeleton() {
  return (
    <article className="zw-card zw-skeleton">
      <div className="zw-card-image zw-skeleton-line" />
      <div className="zw-card-info">
        <div className="zw-skeleton-line zw-skeleton-line--short" />
        <div className="zw-skeleton-line zw-skeleton-line--short" />
        <div className="zw-skeleton-line" />
        <div className="zw-card-actions">
          <div className="zw-skeleton-line zw-skeleton-line--button" />
          <div className="zw-skeleton-line zw-skeleton-line--button" />
        </div>
      </div>
    </article>
  );
}

function EmptyWishlist({ onShop }) {
  return (
    <div className="zw-empty" role="status">
      <span className="zw-empty-mark" aria-hidden="true">
        <svg
          width="56"
          height="56"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.3 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
      </span>
      <p className="zw-eyebrow">Your collection is waiting</p>
      <h2>Nothing saved yet.</h2>
      <p>Products you mark from the shop will appear here. Ready when you are.</p>
      <Link className="zw-button zw-button-primary" to="/shop" onClick={onShop}>
        Start exploring <ArrowIcon />
      </Link>
    </div>
  );
}

function WishlistCard({
  item,
  isRemoving,
  onRemove,
  onAddToCart,
}) {
  const product = item.product || item;
  const available = product.status === "ACTIVE" && Number(product.stock_quantity) > 0;
  const stockLabel = STATUS_LABELS[product.status] || product.status;
  const stockClass = STATUS_CLASSES[product.status] || "zw-unavailable";

  return (
    <article className="zw-card" aria-label={product.name + ", " + formatPrice(product.price)}>
      <div className="zw-card-image">
        <Link
          to={"/products/" + product.product_id}
          className="zw-image-link"
          aria-label={"View " + product.name + " details"}
        >
          {product.image ? (
            <img src={product.image} alt={product.name} loading="lazy" />
          ) : (
            <span className="zw-image-fallback">ZENTO &middot; {product.brand}</span>
          )}
        </Link>
        {available && (
          <button
            type="button"
            className="zw-quick-add"
            onClick={() => onAddToCart(product)}
            disabled={isRemoving}
          >
            <BagIcon /> Add to cart
          </button>
        )}
        {!available && <span className="zw-stock-overlay">Currently unavailable</span>}
      </div>

      <div className="zw-card-info">
        <div className="zw-card-brand">{product.brand}</div>
        <div className="zw-card-heading">
          <div>
            <h3>
              <Link to={"/products/" + product.product_id}>{product.name}</Link>
            </h3>
            <p className="zw-card-sku">Ref. {product.sku}</p>
          </div>
          <strong>{formatPrice(product.price)}</strong>
        </div>

        <div className="zw-card-foot">
          <span className={"zw-stock " + stockClass}>
            <i aria-hidden="true" />
            {stockLabel}
          </span>
          <span>{product.category}</span>
        </div>

        <div className="zw-card-actions">
          <button
            type="button"
            className={"zw-remove-button" + (isRemoving ? " is-removing" : "")}
            aria-label={"Remove " + product.name + " from wishlist"}
            onClick={() => onRemove(product.product_id)}
            disabled={isRemoving}
          >
            <TrashIcon />
            <span>{isRemoving ? "Removing..." : "Remove"}</span>
          </button>
          {available && (
            <button
              type="button"
              className="zw-add-button"
              onClick={() => onAddToCart(product)}
              disabled={isRemoving}
            >
              <BagIcon />
              <span>Add to cart</span>
              <ArrowIcon />
            </button>
          )}
          {!available && (
            <button
              type="button"
              className="zw-add-button is-disabled"
              disabled
              aria-disabled="true"
            >
              <BagIcon />
              <span>Unavailable</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Wishlist() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const { addItem, openCart } = useCart();

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [removingId, setRemovingId] = useState(null);

  async function handleSignOut() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Sign out failed", err);
    }
  }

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
        const response = await fetch(API_BASE_URL + "/api/wishlist", {
          credentials: "include",
        });
        const data = await response.json().catch(() => ({}));

        if (!isActive) return;

        if (!response.ok) {
          throw new Error(data.message || "Could not load wishlist (" + response.status + ").");
        }
        if (!Array.isArray(data.result)) {
          throw new Error("Wishlist response was not in the expected format.");
        }

        // Map to product-like objects for consistent display
        const mappedItems = data.result.map((item) => ({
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
          },
          wishlist_item_id: item.wishlist_item_id,
          created_at: item.created_at,
        }));

        setItems(mappedItems);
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

  // Remove from wishlist (API call)
  async function handleRemove(productId) {
    if (!user?.user_id) {
      // Fallback: local-only removal
      setItems((current) => current.filter((item) => item.product.product_id !== productId));
      setNotice("Removed from your local wishlist");
      return;
    }

    setRemovingId(productId);
    try {
      const response = await fetch(API_BASE_URL + "/api/wishlist/" + productId, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not remove from wishlist.");
      }

      setItems((current) => current.filter((item) => item.product.product_id !== productId));
      setNotice("Removed from your wishlist");
    } catch (err) {
      console.error("Could not remove from wishlist:", err);
      setNotice(err.message || "Could not remove item. Please try again.");
    } finally {
      setRemovingId(null);
    }
  }

  // Add to cart via existing cart context
  async function handleAddToCart(product) {
    if (!product || product.status !== "ACTIVE" || Number(product.stock_quantity) <= 0) {
      return;
    }

    const result = await addItem(product, 1);
    setNotice(
      result.ok
        ? result.quantity + " " + (result.quantity === 1 ? "piece" : "pieces") + " added to your bag"
        : result.message
    );
    if (result.ok) openCart();
  }

  const accountName = user
    ? (user.first_name ?? "") + " " + (user.last_name ?? "").trim() || "Account holder"
    : "Account holder";

  // Backend does not expose wishlist without auth - show empty for guests
  if (!user?.user_id) {
    return (
      <div className="zw-page">
        <div className="zw-announcement">
          <span>Your personal collection of carefully selected pieces</span>
          <i aria-hidden="true" />
          <span>Sign in to save and manage your wishlist</span>
        </div>

        <main className="zw-main">
          <div className="zw-breadcrumbs">
            <Link to="/shop">Shop</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Wishlist</span>
          </div>

          <section className="zw-intro" aria-labelledby="zw-page-title">
            <div className="zw-intro-copy">
              <p className="zw-eyebrow">Your account / Wishlist</p>
              <h1 id="zw-page-title">My <em>Wishlist.</em></h1>
              <p>
                A personal edit of pieces you&rsquo;ve saved. Sign in to see your collection
                across devices and move items to your bag when you&rsquo;re ready.
              </p>
            </div>
            <div className="zw-intro-count" aria-label="0 saved items">
              <span className="zw-count-mark" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.3 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                </svg>
              </span>
              <strong>00</strong>
              <span>saved pieces</span>
            </div>
            <div className="zw-intro-caption">
              <span>WISHLIST / 00</span>
              <span>For {accountName}</span>
            </div>
          </section>

          <div className="zw-dashboard">
            <aside className="zw-sidebar" aria-label="Account navigation">
              <p className="zw-sidebar-label">Your account</p>
              <nav className="zw-side-nav">
                <Link to="/account"><span>01</span> Profile</Link>
                <Link to="/account/orders"><span>02</span> Orders</Link>
                <Link to="/account/addresses"><span>03</span> Addresses</Link>
                <Link to="/cart"><span>04</span> Shopping bag</Link>
              </nav>
              <div className="zw-sidebar-note">
                <span className="zw-note-dot" aria-hidden="true" />
                <p>
                  <strong>Only your wishlist.</strong>
                  <span>Wishlist shown here belongs to your signed-in account.</span>
                </p>
              </div>
              <Link className="zw-back-account" to="/account">
                Back to account <ArrowIcon />
              </Link>
              <button
                className="zw-signout"
                type="button"
                onClick={handleSignOut}
              >
                Sign out <ArrowIcon />
              </button>
            </aside>

            <div className="zw-content">
              <EmptyWishlist />
            </div>
          </div>
        </main>

        <footer className="zw-footer">
          <Link className="zw-wordmark" to="/shop">ZENTO<span>.</span></Link>
          <span>LESS, BUT BETTER.</span>
          <Link to="/shop">Back to the collection <ArrowIcon /></Link>
        </footer>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="zw-page">
        <div className="zw-announcement">
          <span>Your personal collection of carefully selected pieces</span>
          <i aria-hidden="true" />
          <span>Wishlist updates as you add and remove items</span>
        </div>

        <main className="zw-main">
          <div className="zw-skeleton-list" role="status" aria-label="Loading wishlist">
            <WishlistSkeleton />
            <WishlistSkeleton />
            <WishlistSkeleton />
          </div>
        </main>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="zw-page">
        <div className="zw-announcement">
          <span>Your personal collection of carefully selected pieces</span>
          <i aria-hidden="true" />
          <span>Wishlist updates as you add and remove items</span>
        </div>

        <main className="zw-main">
          <div className="zw-error-state" role="alert">
            <p>{error}</p>
            <button type="button" onClick={() => window.location.reload()}>Try again</button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="zw-page">
      <div className="zw-announcement">
        <span>Your personal collection of carefully selected pieces</span>
        <i aria-hidden="true" />
        <span>Wishlist updates as you add and remove items</span>
      </div>

      <main className="zw-main">
        <div className="zw-breadcrumbs">
          <Link to="/shop">Shop</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Wishlist</span>
        </div>

        <section className="zw-intro" aria-labelledby="zw-page-title">
          <div className="zw-intro-copy">
            <p className="zw-eyebrow">Your account / Wishlist</p>
            <h1 id="zw-page-title">My <em>Wishlist.</em></h1>
            <p>
              A personal edit of pieces you&rsquo;ve saved. Move items to your bag when
              you&rsquo;re ready, or remove them if your mind changes.
            </p>
          </div>
          <div className="zw-intro-count" aria-label={items.length + " saved items"}>
            <span className="zw-count-mark" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.3 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
              </svg>
            </span>
            <strong>{String(items.length).padStart(2, "0")}</strong>
            <span>{items.length === 1 ? "saved piece" : "saved pieces"}</span>
          </div>
          <div className="zw-intro-caption">
            <span>WISHLIST / {String(items.length).padStart(2, "0")}</span>
            <span>For {accountName}</span>
          </div>
        </section>

        <div className="zw-dashboard">
          <aside className="zw-sidebar" aria-label="Account navigation">
            <p className="zw-sidebar-label">Your account</p>
            <nav className="zw-side-nav">
              <Link to="/account"><span>01</span> Profile</Link>
              <Link to="/account/orders"><span>02</span> Orders</Link>
              <Link to="/account/addresses"><span>03</span> Addresses</Link>
              <Link to="/cart"><span>04</span> Shopping bag</Link>
            </nav>
            <div className="zw-sidebar-note">
              <span className="zw-note-dot" aria-hidden="true" />
              <p>
                <strong>Only your wishlist.</strong>
                <span>Wishlist shown here belongs to your signed-in account.</span>
              </p>
            </div>
            <Link className="zw-back-account" to="/account">
              Back to account <ArrowIcon />
            </Link>
            <button
              className="zw-signout"
              type="button"
              onClick={handleSignOut}
            >
              Sign out <ArrowIcon />
            </button>
          </aside>

          <div className="zw-content">
            <div className="zw-section-heading">
              <div>
                <p className="zw-eyebrow">Saved pieces</p>
                <h2>Your personal edit.</h2>
              </div>
            </div>

            {notice && <p className="zw-toast" role="status">{notice}</p>}

            {items.length === 0 ? (
              <EmptyWishlist />
            ) : (
              <div className="zw-grid" role="list" aria-label="Wishlist items">
                {items.map((item) => (
                  <WishlistCard
                    key={item.product.product_id}
                    item={item}
                    isRemoving={removingId === item.product.product_id}
                    onRemove={handleRemove}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            )}

            <div className="zw-schema-note">
              <span className="zw-schema-mark" aria-hidden="true">Z.</span>
              <p>
                Wishlist items include the product name, brand, price, stock status, and
                date saved. Unavailable products cannot be added to the cart. Remove an
                item to keep your edit current.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="zw-footer">
        <Link className="zw-wordmark" to="/shop">ZENTO<span>.</span></Link>
        <span>LESS, BUT BETTER.</span>
        <Link to="/shop">Back to the collection <ArrowIcon /></Link>
      </footer>
    </div>
  );
}
