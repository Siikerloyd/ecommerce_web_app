import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../cart/hooks/useCart";
import "./HomePage.css";

const BRAND = "ZENTO";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

function Icon({ size = 18, children, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

const ArrowIcon = (p) => (
  <Icon {...p}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </Icon>
);

const ChevronLeft = (p) => (
  <Icon {...p}>
    <path d="m15 18-6-6 6-6" />
  </Icon>
);

const ChevronRight = (p) => (
  <Icon {...p}>
    <path d="m9 18 6-6-6-6" />
  </Icon>
);

const StarIcon = (p) => (
  <Icon {...p} fill="currentColor" strokeWidth={0}>
    <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.2 5.8 20.9l1.6-7L2 9.2l7.1-.6L12 2z" />
  </Icon>
);

const CheckIcon = (p) => (
  <Icon {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
);

const TESTIMONIALS = [
  {
    quote:
      "Clean packaging, fast shipping, and the Studio Wireless actually deliver the sound quality they promise. Finally a store that doesn't oversell.",
    name: "Jonny Thomas",
    role: "Product designer",
    initials: "JT",
  },
  {
    quote:
      "Ordered the Pulse Watch on a Monday, it was on my wrist by Wednesday. The unboxing alone felt like a premium experience.",
    name: "Amara Chen",
    role: "Fitness coach",
    initials: "AC",
  },
  {
    quote:
      "I've bought from a dozen tech stores. ZENTO is the first one where the product photos match what actually arrives.",
    name: "Diego Ramos",
    role: "Audio engineer",
    initials: "DR",
  },
];

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed (" + response.status + ")");
  }

  return data;
}

function getPrimaryImage(images) {
  if (!Array.isArray(images)) return "";
  return images.find((image) => image.is_primary)?.image_url ?? images[0]?.image_url ?? "";
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);
}

function ProductCard({ product, onAdd }) {
  const [imageFailed, setImageFailed] = React.useState(false);

  return (
    <article className="hp-card">
      <div className="hp-card-img" aria-hidden="true">
        {product.badge && <span className="hp-card-badge">{product.badge}</span>}
        <Link to={"/products/" + product.product_id} className="hp-card-link">
          {!imageFailed && product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span className="hp-card-placeholder">ZENTO · {product.brand}</span>
          )}
        </Link>
        <button
          type="button"
          className="hp-card-quick"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (onAdd) onAdd(product);
          }}
        >
          Add to cart
        </button>
      </div>
      <div className="hp-card-body">
        <div className="hp-card-rating">
          <StarIcon size={13} />
          <span>{product.rating || "4.5"}</span>
        </div>
        <h3><Link to={"/products/" + product.product_id}>{product.name}</Link></h3>
        <p>{product.description || product.detail}</p>
        <div className="hp-card-foot">
          <div className="hp-card-price">
            <span>{formatPrice(product.price)}</span>
          </div>
          <Link to={"/products/" + product.product_id} className="hp-card-view">
            View
            <ArrowIcon size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function HomePage() {
  const [quote, setQuote] = React.useState(0);
  const [products, setProducts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const { addItem, openCart } = useCart();

  const handleAddToCart = async (product) => {
    const res = await addItem(product, 1);
    if (res.ok) openCart();
  };

  React.useEffect(() => {
    const controller = new AbortController();

    async function loadFeaturedProducts() {
      try {
        // Fetch products (limit to 4 for homepage)
        const productData = await fetchJson(API_BASE_URL + "/api/products?limit=4", controller.signal);
        
        if (!Array.isArray(productData.result)) {
          throw new Error("Products response was not in the expected format.");
        }

        // Fetch images for each product
        const productsWithImages = await Promise.all(
          productData.result.slice(0, 4).map(async (product) => {
            try {
              const imageData = await fetchJson(
                API_BASE_URL + "/api/products/" + product.product_id + "/images",
                controller.signal,
              );
              return {
                ...product,
                price: Number(product.price),
                stock_quantity: Number(product.stock_quantity),
                image: getPrimaryImage(imageData.result),
                // Derive badge from stock/price
                badge: product.stock_quantity < 10 ? "Low stock" : product.price > 200 ? "Premium" : "New",
                rating: "4.5", // Could come from reviews API later
                detail: product.description,
              };
            } catch (imageError) {
              console.warn("Could not load images for product " + product.product_id + ":", imageError);
              return {
                ...product,
                price: Number(product.price),
                stock_quantity: Number(product.stock_quantity),
                image: "",
                badge: product.stock_quantity < 10 ? "Low stock" : "New",
                rating: "4.5",
                detail: product.description,
              };
            }
          }),
        );

        setProducts(productsWithImages);
        setError("");
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Failed to load featured products:", err);
          setError("Could not load featured products.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadFeaturedProducts();
    return () => controller.abort();
  }, []);

  return (
    <div className="hp">
      {/* HERO */}
      <section className="hp-hero" id="home">
        <div className="hp-hero-content">
          <p className="hp-eyebrow">
            <span className="hp-eyebrow-line" />
            Premium electronics
          </p>
          <h1 className="hp-headline">
            Tech that earns
            <br />
            its place <em>on your desk.</em>
          </h1>
          <p className="hp-sub">
            From studio-grade headphones to everyday essentials — {BRAND} curates
            electronics that last, priced without the markup theater.
          </p>

          <div className="hp-hero-actions">
            <Link to="/shop" className="hp-cta">
              Shop the collection
              <ArrowIcon size={18} />
            </Link>
            <a href="#about" className="hp-cta-ghost">
              Our story
            </a>
          </div>

          <div className="hp-hero-stats">
            <div>
              <strong>120+</strong>
              <span>Curated products</span>
            </div>
            <div>
              <strong>38k</strong>
              <span>Happy customers</span>
            </div>
            <div>
              <strong>4.9</strong>
              <span>Average rating</span>
            </div>
          </div>
        </div>

        {/* Decorative product area — replace with real image later */}
        <div className="hp-hero-visual" aria-hidden="true">
          <div className="hp-hero-card hp-hero-card--price">
            <span>Studio Wireless</span>
            <strong>$249</strong>
          </div>
          <div className="hp-hero-card hp-hero-card--rating">
            <StarIcon size={14} />
            <strong>4.9</strong>
            <span>2,140 reviews</span>
          </div>
        </div>
      </section>

      {/* MARQUEE STRIP */}
      <div className="hp-marquee" aria-hidden="true">
        <div className="hp-marquee-track">
          {Array.from({ length: 2 }).map((_, i) => (
            <div className="hp-marquee-group" key={i}>
              {[

                "Free shipping over $75",
                "2-year warranty",
                "30-day returns",
                "24/7 human support",
                "Carbon-neutral delivery",
                "Price-match promise",
              ].map((t) => (
                <span key={t}>
                  <StarIcon size={11} />
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* DISCOVER / PRODUCTS */}
      <section className="hp-discover" id="shop">
        <div className="hp-section-head">
          <p className="hp-section-eyebrow">The collection</p>
          <h2>Discover the best gear</h2>
          <p>
            Curated tech that actually lasts. No fluff — just the products we
            stand behind.
          </p>
        </div>

        <div className="hp-category-row">
          {["All", "Audio", "Wearables", "Smart home", "Accessories"].map((c, i) => (
            <button key={c} type="button" className={i === 0 ? "is-active" : ""}>
              {c}
            </button>
          ))}
        </div>

        <div className="hp-products">
          {loading ? (
            <div className="hp-loading" role="status" aria-live="polite">
              <div className="hp-spinner" aria-hidden="true" />
              <p>Loading featured products…</p>
            </div>
          ) : error ? (
            <div className="hp-error" role="alert">
              <p>{error}</p>
            </div>
          ) : products.length > 0 ? (
            products.map((product) => (
              <ProductCard
                key={product.product_id}
                product={product}
                onAdd={handleAddToCart}
              />
            ))
          ) : (
            <div className="hp-empty">
              <p>No products to display.</p>
            </div>
          )}
        </div>
      </section>

      {/* PROMO BANNER */}
      <section className="hp-promo" id="about">
        <div className="hp-promo-text">
          <p className="hp-section-eyebrow hp-section-eyebrow--light">
            Members only
          </p>
          <h2>
            Get a chance to
            <br />
            <em>own the best</em>
          </h2>
          <p>
            Limited drops, early access, and exclusive bundles — only for members
            of {BRAND}.
          </p>
          <ul className="hp-promo-list">
            <li>
              <CheckIcon size={16} />
              Early access to limited drops
            </li>
            <li>
              <CheckIcon size={16} />
              Members-only pricing
            </li>
            <li>
              <CheckIcon size={16} />
              Free returns, always
            </li>
          </ul>
          <a href="/register" className="hp-cta hp-cta-light">
            Join now
            <ArrowIcon size={18} />
          </a>
        </div>
        <div className="hp-promo-visual" aria-hidden="true">
          <div className="hp-promo-tag">
            <span>Member drop</span>
            <strong>-25%</strong>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="hp-feedback">
        <div className="hp-section-head">
          <p className="hp-section-eyebrow">Word of mouth</p>
          <h2>What people are saying</h2>
          <p>Real feedback from people who shop with us.</p>
        </div>

        <div className="hp-quote-wrap">
          <button
            type="button"
            className="hp-quote-nav"
            aria-label="Previous"
            onClick={() => setQuote((q) => (q - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
          >
            <ChevronLeft size={18} />
          </button>

          <blockquote className="hp-quote">
            <span className="hp-quote-mark">"</span>
            <p>{TESTIMONIALS[quote].quote}</p>
            <footer>
              <span className="hp-quote-avatar">
                {TESTIMONIALS[quote].initials}
              </span>
              <div>
                <strong>{TESTIMONIALS[quote].name}</strong>
                <span>{TESTIMONIALS[quote].role}</span>
              </div>
            </footer>
          </blockquote>

          <button
            type="button"
            className="hp-quote-nav"
            aria-label="Next"
            onClick={() => setQuote((q) => (q + 1) % TESTIMONIALS.length)}
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="hp-quote-dots">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={"Testimonial " + (i + 1)}
              className={i === quote ? "is-active" : ""}
              onClick={() => setQuote(i)}
            />
          ))}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="hp-news">
        <div className="hp-news-inner">
          <p className="hp-section-eyebrow hp-section-eyebrow--light">
            The ZENTO dispatch
          </p>
          <h2>Stay in the loop</h2>
          <p>
            New drops, exclusive deals, and the occasional tech tip — no spam.
          </p>
          <form className="hp-news-form" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Enter your email"
              aria-label="Email address"
            />
            <button type="submit">
              Subscribe
              <ArrowIcon size={15} />
            </button>
          </form>
          <small>One email a week. Unsubscribe anytime.</small>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="hp-footer" id="contact">
        <div className="hp-footer-grid">
          <div className="hp-footer-brand">
            <p className="hp-logo hp-logo--footer">
              {BRAND}
              <span className="hp-logo-dot" />
            </p>
            <p>
              Premium electronics, thoughtfully chosen. Built for people who
              care about what they buy.
            </p>
            <div className="hp-social">
              <a href="#" aria-label="Twitter">
                X
              </a>
              <a href="#" aria-label="Instagram">
                IG
              </a>
              <a href="#" aria-label="YouTube">
                YT
              </a>
            </div>
          </div>

          <div>
            <h4>Shop</h4>
            <a href="#">Headphones</a>
            <a href="#">Wearables</a>
            <a href="#">Audio</a>
            <a href="#">Lighting</a>
          </div>

          <div>
            <h4>Company</h4>
            <a href="#about">About</a>
            <a href="#">Careers</a>
            <a href="#">Press</a>
            <a href="#">Sustainability</a>
          </div>

          <div>
            <h4>Support</h4>
            <a href="#">Help center</a>
            <a href="#">Shipping</a>
            <a href="#">Returns</a>
            <a href="#contact">Contact</a>
          </div>
        </div>

        <div className="hp-footer-bottom">
          <p>
            © {new Date().getFullYear()} {BRAND}. All rights reserved.
          </p>
          <div className="hp-footer-legal">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
