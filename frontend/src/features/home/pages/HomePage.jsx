import React from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";

const BRAND = "loco_tns";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

/* Put hero-1.jpg and hero-2.jpg in your Vite /public/images folder */
const HERO_IMAGES = ["/images/hero-1.jpg", "/images/hero-2.jpg", "/images/hero-1.jpg"];
const STORY_IMAGE = "/images/hero-2.jpg";

/* Next drop date: change this to your real drop */
const DROP_DATE = new Date("2027-01-15T18:00:00");

/* ───────────── icons ───────────── */
function Icon({ size = 18, children, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}
const ChevronRight = (p) => <Icon {...p}><path d="m9 6 6 6-6 6" /></Icon>;
const ChevronLeft = (p) => <Icon {...p}><path d="m15 6-6 6 6 6" /></Icon>;
const TruckIcon = (p) => <Icon {...p}><path d="M2 6h11v10H2zM13 9h4l3 3v4h-7" /><circle cx="6.5" cy="17.5" r="1.5" /><circle cx="16.5" cy="17.5" r="1.5" /></Icon>;
const StarIcon = (p) => <Icon {...p}><path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M19 5l-3.5 3.5M8.5 15.5 5 19" /></Icon>;
const DiamondIcon = (p) => <Icon {...p}><path d="M12 3 21 12 12 21 3 12z" /></Icon>;
const GemIcon = (p) => <Icon {...p}><path d="M6 4h12l4 6-10 11L2 10z" /><path d="M2 10h20M9 4l-2 6 5 11 5-11-2-6" /></Icon>;
const ShieldIcon = (p) => <Icon {...p}><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m8.5 12 2.5 2.5L16 9.5" /></Icon>;
const WeaveIcon = (p) => <Icon {...p}><path d="M4 4l16 16M4 12l8 8M12 4l8 8M20 4 4 20M12 4 4 12M20 12l-8 8" /></Icon>;
const DropIcon = (p) => <Icon {...p}><path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" /></Icon>;
const InstagramIcon = (p) => <Icon {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" /></Icon>;
const TiktokIcon = (p) => <Icon {...p}><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.4 2.4 2 4 4.5 4.2" /></Icon>;
const YoutubeIcon = (p) => <Icon {...p}><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="m10 9.5 5 2.5-5 2.5z" fill="currentColor" /></Icon>;
const TimerIcon = (p) => <Icon {...p}><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2M9 2h6" /></Icon>;

/* ───────────── static content ───────────── */
const SLIDES = [
  { eyebrow: "Tunisian heritage. Street ready.", title: BRAND, sub: ["More than sneakers.", "A piece of our culture."] },
  { eyebrow: "Limited drop. Handwoven textiles.", title: "Kilim Low", sub: ["Rug weaving meets the street.", "Made in small batches."] },
  { eyebrow: "Members early access.", title: "Join the drop", sub: ["First to know. First to wear.", "Strictly limited releases."] },
];

const FEATURES = [
  { icon: GemIcon, label: "Premium Quality" },
  { icon: StarIcon, label: "Tunisian Inspired" },
  { icon: TruckIcon, label: "Fast Delivery" },
  { icon: ShieldIcon, label: "Secure Payment" },
];

const PERKS = [
  { icon: WeaveIcon, title: "Handwoven Textiles", text: "Authentic Tunisian craftsmanship" },
  { icon: DropIcon, title: "Small-Batch Drops", text: "Limited production runs" },
  { icon: TruckIcon, title: "Cash on Delivery", text: "Free delivery across Tunisia" },
];

const FOOTER_COLS = [
  { title: "Shop", links: ["All Sneakers", "Accessories", "Gift Cards", "Size Guide"] },
  { title: "About", links: ["Our Story", "Heritage", "Artisans", "Sustainability"] },
  { title: "Help", links: ["Shipping & Delivery", "Returns", "Cash on Delivery", "FAQs"] },
  { title: "Contact", links: ["Support", "Press", "Wholesale", "Tunis Store"] },
];

/* ───────────── data helpers (unchanged) ───────────── */
async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed (" + response.status + ")");
  return data;
}

function getPrimaryImage(images) {
  if (!Array.isArray(images)) return "";
  return images.find((image) => image.is_primary)?.image_url ?? images[0]?.image_url ?? "";
}

function formatPrice(price) {
  return Math.round(Number(price) || 0) + " TND";
}

const pad = (n) => String(n).padStart(2, "0");

function useCountdown(target) {
  const calc = () => Math.max(0, target.getTime() - Date.now());
  const [ms, setMs] = React.useState(calc);
  React.useEffect(() => {
    const id = setInterval(() => setMs(calc()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
}

/* ───────────── header ───────────── */
function Logo() {
  return (
    <Link to="/" className="hp-logo" aria-label={BRAND + " home"}>
      <img className="hp-logo-img" src="/images/loco-logo.png" alt={BRAND} />
    </Link>
  );
}

/* ───────────── product card ───────────── */
function ProductCard({ product }) {
  const [imageFailed, setImageFailed] = React.useState(false);
  const soldOut = Number(product.stock_quantity) <= 0;

  return (
    <article className="hp-card">
      <Link to={"/products/" + product.product_id} className="hp-card-img">
        <span className={"hp-card-badge" + (soldOut ? " is-sold" : "")}>{soldOut ? "Sold Out" : "New"}</span>
        {!imageFailed && product.image ? (
          <img src={product.image} alt={product.name} loading="lazy" onError={() => setImageFailed(true)} />
        ) : (
          <span className="hp-card-placeholder">{BRAND}</span>
        )}
      </Link>
      <div className="hp-card-body">
        <h3><Link to={"/products/" + product.product_id}>{product.name}</Link></h3>
        <p className="hp-card-price">{formatPrice(product.price)}</p>
        {soldOut ? (
          <span className="hp-btn-outline is-disabled" aria-disabled="true">Sold out</span>
        ) : (
          <Link to={"/products/" + product.product_id} className="hp-btn-outline">Shop now</Link>
        )}
      </div>
    </article>
  );
}

export function HomePage() {
  const [slide, setSlide] = React.useState(0);
  const [products, setProducts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [d, h, m, s] = useCountdown(DROP_DATE);

  React.useEffect(() => {
    const controller = new AbortController();

    async function loadFeaturedProducts() {
      try {
        const productData = await fetchJson(API_BASE_URL + "/api/products?limit=4", controller.signal);
        if (!Array.isArray(productData.result)) {
          throw new Error("Products response was not in the expected format.");
        }

        const productsWithImages = await Promise.all(
          productData.result.slice(0, 4).map(async (product) => {
            const base = {
              ...product,
              price: Number(product.price),
              stock_quantity: Number(product.stock_quantity),
              detail: product.description,
            };
            try {
              const imageData = await fetchJson(
                API_BASE_URL + "/api/products/" + product.product_id + "/images",
                controller.signal,
              );
              return { ...base, image: getPrimaryImage(imageData.result) };
            } catch (imageError) {
              console.warn("Could not load images for product " + product.product_id + ":", imageError);
              return { ...base, image: "" };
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

  const current = SLIDES[slide];
  const prev = () => setSlide((v) => (v - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setSlide((v) => (v + 1) % SLIDES.length);

  return (
    <div className="hp">
      {/* HERO */}
      <section className="hp-hero" id="home" style={{ "--hero-img": "url(" + HERO_IMAGES[slide] + ")" }}>
        <button type="button" className="hp-arrow hp-arrow--l" aria-label="Previous slide" onClick={prev}>
          <ChevronLeft size={24} />
        </button>

        <div className="hp-hero-content" key={slide}>
          <p className="hp-eyebrow">{current.eyebrow}<span aria-hidden="true" /></p>
          <h1 className="hp-headline">{current.title}</h1>
          <p className="hp-sub">{current.sub[0]}<br />{current.sub[1]}</p>
          <Link to="/shop" className="hp-cta">Shop the drop <ChevronRight size={18} /></Link>
        </div>

        <button type="button" className="hp-arrow hp-arrow--r" aria-label="Next slide" onClick={next}>
          <ChevronRight size={24} />
        </button>

        <div className="hp-hero-count">
          <strong>{pad(slide + 1)}</strong> / {pad(SLIDES.length)}<i aria-hidden="true" />
        </div>

        <div className="hp-dots" role="tablist" aria-label="Slides">
          {SLIDES.map((_, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === slide}
              aria-label={"Slide " + (i + 1)} className={i === slide ? "is-on" : ""} onClick={() => setSlide(i)} />
          ))}
        </div>

        <div className="hp-countdown" role="timer">
          <TimerIcon size={38} />
          <div>
            <span>New drop in</span>
            <strong>{pad(d)} : {pad(h)} : {pad(m)} : {pad(s)}</strong>
          </div>
        </div>
      </section>

      {/* FEATURE STRIP */}
      <section className="hp-strip" aria-label="Why loco_tns">
        {FEATURES.map((f) => (
          <div key={f.label} className="hp-strip-item">
            <f.icon size={34} strokeWidth={1.25} />
            <span>{f.label}</span>
          </div>
        ))}
      </section>

      {/* OUR STORY */}
      <section className="hp-story" id="about">
        <div className="hp-story-img" aria-hidden="true" style={{ backgroundImage: "url(" + HERO_IMAGES[0] + ")" }} />
        <div className="hp-story-text">
          <p className="hp-label"><WeaveIcon size={28} strokeWidth={1.25} /> Our story</p>
          <h2>Rooted in Tunisia,<br />Made for the Streets.</h2>
          <p>
            {BRAND} blends traditional Tunisian weaving with modern streetwear,
            creating unique sneakers that carry our heritage forward.
          </p>
          <Link to="/shop" className="hp-btn-ghost">Discover more <ChevronRight size={16} /></Link>
        </div>
      </section>

      {/* FEATURED COLLECTION */}
      <section className="hp-featured" id="shop">
        <div className="hp-section-title">
          <span className="hp-rule" aria-hidden="true" />
          <h2><DiamondIcon size={12} /> Featured collection <DiamondIcon size={12} /></h2>
          <span className="hp-rule" aria-hidden="true" />
        </div>

        <div className="hp-products">
          {loading ? (
            <div className="hp-loading" role="status" aria-live="polite">
              <div className="hp-spinner" aria-hidden="true" />
              <p>Loading featured products…</p>
            </div>
          ) : error ? (
            <div className="hp-error" role="alert"><p>{error}</p></div>
          ) : products.length > 0 ? (
            products.map((product) => <ProductCard key={product.product_id} product={product} />)
          ) : (
            <div className="hp-empty"><p>No products to display.</p></div>
          )}
        </div>
      </section>

      {/* EVERY PAIR TELLS A STORY */}
      <section className="hp-tell">
        <div className="hp-tell-img" aria-hidden="true" style={{ backgroundImage: "url(" + STORY_IMAGE + ")" }} />
        <div className="hp-tell-text">
          <p className="hp-eyebrow hp-eyebrow--plain">Limited craftsmanship</p>
          <h2>Every Pair Tells a Story</h2>
          <p>
            Each sneaker is handcrafted in Tunisia, merging generations of traditional rug weaving
            with contemporary streetwear aesthetics. Strictly limited drops, made to stand out on the streets.
          </p>
          <Link to="/shop" className="hp-cta hp-cta--small">Explore the drop <ChevronRight size={14} /></Link>
        </div>
      </section>

      {/* PERKS */}
      <section className="hp-perks">
        {PERKS.map((p) => (
          <div key={p.title} className="hp-perk">
            <p.icon size={34} strokeWidth={1.25} />
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </div>
        ))}
      </section>

      {/* DROP LIST */}
      <section className="hp-drop">
        <DiamondIcon size={26} strokeWidth={1.25} />
        <h2>Join the drop list</h2>
        <p>Get early access to upcoming limited releases and cultural drops.</p>
        <form className="hp-news-form" onSubmit={(e) => e.preventDefault()}>
          <input type="email" placeholder="Enter your email address" aria-label="Email address" />
          <button type="submit">Subscribe</button>
        </form>
      </section>

      {/* FOOTER */}
      <footer className="hp-footer" id="contact">
        <div className="hp-footer-top">
          <div className="hp-footer-brand">
            <Logo />
            <p>More than sneakers.<br />A piece of our culture.</p>
          </div>
          {FOOTER_COLS.map((col) => (
            <div key={col.title} className="hp-footer-col">
              <h4>{col.title}</h4>
              {col.links.map((l) => <a key={l} href="#">{l}</a>)}
            </div>
          ))}
          <div className="hp-footer-follow">
            <span>Follow us</span>
            <div className="hp-social">
              <a href="#" aria-label="Instagram"><InstagramIcon size={22} /></a>
              <a href="#" aria-label="TikTok"><TiktokIcon size={22} /></a>
              <a href="#" aria-label="YouTube"><YoutubeIcon size={24} /></a>
            </div>
          </div>
        </div>
        <div className="hp-footer-bottom">
          <p>© {new Date().getFullYear()} {BRAND} • Tunisia. All rights reserved.</p>
          <p><a href="#">Privacy Policy</a> • <a href="#">Terms of Service</a></p>
        </div>
      </footer>
    </div>
  );
}