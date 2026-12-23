import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import "../components/cart.css";
import "../components/cart-page.css";

const CURRENCY = "$";

function formatPrice(price) {
  return CURRENCY + new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

const ICONS = {
  truck: "M2 6h12v10H2zM14 10h4l3 3v3h-7M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  drop: "m12 3 2 4 4-1-1 4 4 2-4 2 1 4-4-1-2 4-2-4-4 1 1-4-4-2 4-2-1-4 4 1z",
  heart: "M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6",
  tag: "M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01",
  lock: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3",
  shield: "M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6zM8.5 12l2.5 2.5 4.5-5",
  support: "M4 14v-2a8 8 0 0 1 16 0v2M4 13h3v6H4zM17 13h3v6h-3zM20 19c0 2-3 2-6 2",
  bag: "M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2",
  home: "M3 11 12 3l9 8v10h-6v-6H9v6H3z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6",
  instagram: "M4 4h16v16H4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M17 7h.01",
  tiktok: "M14 3v12a4 4 0 1 1-4-4M14 3c0 3 2 5 5 5",
  youtube: "M3 6h18v12H3zM10 9l5 3-5 3z",
};

const Icon = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

const Socials = () => (
  <span className="lc-socials">
    {["instagram", "tiktok", "youtube"].map((s) => (
      <a key={s} href={`https://${s}.com`} target="_blank" rel="noreferrer" aria-label={s}><Icon name={s} size={17} /></a>
    ))}
  </span>
);

function CartItem({ item, updateQuantity, removeItem }) {
  const product = `/products/${item.product_id}`;
  const inStock = item.stock_quantity > 0;
  return (
    <article className="lc-card lc-item">
      <div className="lc-thumb">
        <Link to={product}>{item.image && <img src={item.image} alt="" />}</Link>
        <Link className="lc-heart" to="/wishlist" aria-label="Go to wishlist"><Icon name="heart" size={17} /></Link>
      </div>
      <div className="lc-info">
        <Link className="lc-name" to={product}>{item.name}</Link>
        <p>{[item.size && `Size: ${item.size}`, item.color && `Color: ${item.color}`].filter(Boolean).join(" • ") || item.brand}</p>
        <span className={`lc-stock${inStock ? "" : " is-out"}`}>{inStock ? "In Stock" : "Out of Stock"}</span>
      </div>
      <strong className="lc-price">{formatPrice(item.price)}</strong>
      <div className="lc-stepper">
        <button type="button" aria-label={`Decrease ${item.name} quantity`} disabled={item.quantity <= 1} onClick={() => updateQuantity(item.product_id, item.quantity - 1)}>−</button>
        <output>{item.quantity}</output>
        <button type="button" aria-label={`Increase ${item.name} quantity`} disabled={item.quantity >= item.stock_quantity} onClick={() => updateQuantity(item.product_id, item.quantity + 1)}>+</button>
      </div>
      <button className="lc-trash" type="button" aria-label={`Remove ${item.name}`} onClick={() => removeItem(item.product_id)}><Icon name="trash" size={22} /></button>
    </article>
  );
}

const FOOTER = [
  ["Shop", ["All Products", "New Arrivals", "Best Sellers", "Collections"], "/shop"],
  ["About", ["Our Story", "Our Heritage", "Sustainability", "Blog"], "/about"],
  ["Customer Care", ["FAQ", "Shipping Info", "Returns & Exchanges", "Contact Us"], "/contact"],
];

export default function Cart() {
  const { items, itemCount, subtotal, updateQuantity, removeItem, clearCart, isAuthenticated, isCartLoading, cartError, cartWarning, retryCartSync } = useCart();
  const [promoNote, setPromoNote] = useState("");
  const [newsNote, setNewsNote] = useState("");
  const clearItems = () => {
    if (window.confirm("Clear all items from your shopping cart?")) clearCart();
  };

  return (
    <div className="lc-page">
      <header className="lc-hero">
        <span className="lc-hero-bag"><Icon name="bag" size={32} /></span>
        <div>
          <h1>Shopping <em>Cart</em></h1>
          <p>Your style, one step closer.</p>
        </div>
      </header>

      <main className="lc-main">
        {cartError && (
          <p className="lc-message" role="alert">{cartError} <button type="button" onClick={retryCartSync}>Retry sync</button></p>
        )}
        {!isAuthenticated && !isCartLoading && (
          <p className="lc-message" role={cartWarning ? "alert" : undefined}>
            {cartWarning || "Your bag is saved on this device."} <Link to="/login">Sign in</Link> to save it to your account.
          </p>
        )}
        {isCartLoading && <p className="lc-message" role="status">Loading your saved cart...</p>}

        {items.length === 0 ? (
          <section className="lc-card lc-empty">
            <h2>Your bag is ready for a good find.</h2>
            <Link className="lc-button" to="/shop">Continue shopping →</Link>
          </section>
        ) : (
          <div className="lc-layout">
            <section aria-label="Cart items">
              {items.map((item) => (
                <CartItem key={item.product_id} item={item} updateQuantity={updateQuantity} removeItem={removeItem} />
              ))}
              <form className="lc-card lc-promo" onSubmit={(e) => { e.preventDefault(); setPromoNote("Promo codes aren’t available yet."); }}>
                <Icon name="tag" size={28} />
                <label>
                  Have a promo code?
                  <input placeholder="Enter code here" />
                </label>
                <button className="lc-button">Apply</button>
                {promoNote && <small role="status">{promoNote}</small>}
              </form>
              <div className="lc-under">
                <Link to="/shop">← Continue Shopping</Link>
                <button type="button" onClick={clearItems}>Clear cart</button>
              </div>
            </section>

            <aside className="lc-card lc-summary">
              <h2><i>✦</i> Order Summary</h2>
              <div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
              <div><span>Shipping</span><em>Free</em></div>
              <div className="lc-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
              <Link className="lc-button lc-checkout" to="/checkout"><Icon name="lock" /> Proceed to Checkout →</Link>
              <ul>
                <li><Icon name="shield" size={34} /><p><b>Secure Checkout</b>Your information is safe with us.</p></li>
                <li><Icon name="truck" size={34} /><p><b>Free Shipping</b>On all orders.</p></li>
                <li><Icon name="support" size={34} /><p><b>24/7 Support</b>We’re here to help.</p></li>
              </ul>
            </aside>
          </div>
        )}
      </main>

      <footer className="lc-footer">
        <div className="lc-columns">
          <div>
            <Link to="/shop"><img src="/images/loco-logo.png" alt="loco_tns" /></Link>
            <p>More than sneakers.<br />A piece of our culture.</p>
            <Socials />
          </div>
          {FOOTER.map(([title, links, to]) => (
            <nav key={title} aria-label={title}>
              <h3>{title}</h3>
              {links.map((l) => <Link key={l} to={to}>{l}</Link>)}
            </nav>
          ))}
          <form onSubmit={(e) => { e.preventDefault(); setNewsNote("Sign-up isn’t open yet."); }}>
            <h3>Stay in the loop</h3>
            <p>Get exclusive drops and updates.</p>
            <span className="lc-news">
              <input type="email" required placeholder="Your email address" aria-label="Your email address" />
              <button className="lc-button" aria-label="Subscribe">→</button>
            </span>
            {newsNote && <p role="status">{newsNote}</p>}
          </form>
        </div>
        <div className="lc-legal">© 2026 loco_tns. All rights reserved.</div>
      </footer>

      <nav className="lc-tabs" aria-label="Quick navigation">
        {[["/", "home"], ["/shop", "bag"], ["/wishlist", "heart"], ["/account", "user"], ["/cart", "bag"]].map(([to, icon]) => (
          <Link key={to} to={to} aria-label={to === "/" ? "home" : to.slice(1)}>
            <Icon name={icon} size={24} />
            {to === "/cart" && itemCount > 0 && <b>{itemCount}</b>}
          </Link>
        ))}
      </nav>
    </div>
  );
}