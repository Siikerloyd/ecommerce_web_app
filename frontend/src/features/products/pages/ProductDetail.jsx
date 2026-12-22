import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AuthContext } from "../../auth/context/AuthContext";
import { useCart } from "../../cart/hooks/useCart";
import { useWishlist } from "../../wishlist/hooks/useWishlist";
import "./product-detail.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const BASE = import.meta.env.BASE_URL;
const medallion = `${BASE}wishlist/medallion.png`;
const pageVars = {
  "--zpd-rug-img": `url(${BASE}account/rug-border.png)`,
  "--zpd-medina-img": `url(${BASE}account/medina.jpeg)`,
};

const FOOTER_COLS = [
  { title: "Shop", links: ["All Products", "New Arrivals", "Best Sellers", "Collections"] },
  { title: "About", links: ["Our Story", "Our Heritage", "Sustainability", "Blog"] },
  { title: "Customer Care", links: ["FAQ", "Shipping Info", "Returns & Exchanges", "Contact Us"] },
];

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

function mapImages(images, productName) {
  if (!Array.isArray(images)) return [];

  return images
    .filter((image) => image.image_url)
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
    .map((image, index) => ({
      src: image.image_url,
      alt: `${productName}, image ${index + 1}`,
    }));
}

/* ---------- Product framing (finds the sneaker inside the photo) ---------- */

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
          // background colour of this row = average of its left and right edge pixels
          let r = 0;
          let g = 0;
          let b = 0;
          let n = 0;
          for (let k = 0; k < EDGE; k += 1) {
            const left = (y * SIZE + k) * 4;
            const right = (y * SIZE + (SIZE - 1 - k)) * 4;
            r += data[left] + data[right];
            g += data[left + 1] + data[right + 1];
            b += data[left + 2] + data[right + 2];
            n += 2;
          }
          r /= n;
          g /= n;
          b /= n;

          for (let x = EDGE; x < SIZE - EDGE; x += 1) {
            const i = (y * SIZE + x) * 4;
            const distance =
              Math.abs(data[i] - r) + Math.abs(data[i + 1] - g) + Math.abs(data[i + 2] - b);
            if (distance > 90) {
              rowHits[y] += 1;
              colHits[x] += 1;
            }
          }
        }

        const first = (list) => list.findIndex((count) => count >= 3);
        const last = (list) => {
          for (let i = list.length - 1; i >= 0; i -= 1) {
            if (list[i] >= 3) return i;
          }
          return -1;
        };

        const minY = first(rowHits);
        const maxY = last(rowHits);
        const minX = first(colHits);
        const maxX = last(colHits);

        if (minX < 0 || minY < 0 || maxX < 0 || maxY < 0) return resolve(null);

        const box = {
          x0: minX / SIZE,
          x1: (maxX + 1) / SIZE,
          y0: minY / SIZE,
          y1: (maxY + 1) / SIZE,
        };
        const width = box.x1 - box.x0;
        const height = box.y1 - box.y0;

        // ignore detections that are implausible (nothing found / whole image)
        if (width < 0.15 || height < 0.1 || (width > 0.97 && height > 0.97)) {
          return resolve(null);
        }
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

function getFrameStyle(box, fill, maxScale) {
  if (!box) return undefined;

  const width = box.x1 - box.x0;
  const height = box.y1 - box.y0;
  const scale = Math.min(maxScale, Math.max(1, Math.min(fill / width, 0.74 / height)));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  // keep the photo covering the frame so no empty edges appear
  const tx = clamp(0.5 - (scale * (box.x0 + box.x1)) / 2, 1 - scale, 0);
  const ty = clamp(0.5 - (scale * (box.y0 + box.y1)) / 2, 1 - scale, 0);

  return {
    transform: `translate(${(tx * 100).toFixed(2)}%, ${(ty * 100).toFixed(2)}%) scale(${scale.toFixed(3)})`,
  };
}

function FramedImage({ src, alt = "", loading, onError, fill = 0.84, maxScale = 1.6 }) {
  const [frame, setFrame] = useState({ src: null, style: undefined });

  useEffect(() => {
    let active = true;
    measureProduct(src).then((box) => {
      if (active) setFrame({ src, style: getFrameStyle(box, fill, maxScale) });
    });
    return () => {
      active = false;
    };
  }, [src, fill, maxScale]);

  return (
    <span className="zpd-framed">
      <img
        src={src}
        alt={alt}
        loading={loading}
        onError={onError}
        style={frame.src === src ? frame.style : undefined}
      />
    </span>
  );
}

/* ---------- Icons ---------- */

function Icon({ size = 18, children, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

const ArrowIcon = (props) => (
  <Icon {...props}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </Icon>
);

const HeartIcon = ({ filled, ...props }) => (
  <Icon {...props} fill={filled ? "currentColor" : "none"}>
    <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.3 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
  </Icon>
);

const CloseIcon = (props) => (
  <Icon {...props}>
    <path d="m18 6-12 12M6 6l12 12" />
  </Icon>
);

const ChevronIcon = ({ direction = "right", ...props }) => (
  <Icon {...props}>
    <path d={direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
  </Icon>
);

const ZoomIcon = (props) => (
  <Icon {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3M11 8v6M8 11h6" />
  </Icon>
);

const TruckIcon = (props) => (
  <Icon {...props}>
    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="18" r="1.6" />
    <circle cx="17" cy="18" r="1.6" />
  </Icon>
);

const SparkIcon = (props) => (
  <Icon {...props}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
  </Icon>
);

const DiamondIcon = (props) => (
  <Icon {...props}>
    <path d="M12 3 21 12 12 21 3 12Z" />
    <path d="M12 8 16 12 12 16 8 12Z" />
  </Icon>
);

function Ornament({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M60 3 117 60 60 117 3 60Z" />
      <path d="M60 19 101 60 60 101 19 60Z" />
      <path d="M60 35 85 60 60 85 35 60Z" />
      <path d="M60 3v32M60 85v32M3 60h32M85 60h32" />
      <path d="M60 47 73 60 60 73 47 60Z" fill="currentColor" />
      <path d="M31 31l9 9M89 31l-9 9M31 89l9-9M89 89l-9-9" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3v11.2a3.6 3.6 0 1 1-3.6-3.6" />
      <path d="M14 3c.3 2.4 1.9 4.1 4.8 4.4" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10 9.2 5 2.8-5 2.8z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(price));
}

function ProductTile({ product }) {
  return (
    <Link className="zpd-related-card" to={`/products/${product.product_id}`}>
      <div className="zpd-related-image">
        {product.images[0] ? (
          <FramedImage src={product.images[0].src} loading="lazy" fill={0.86} maxScale={1.5} />
        ) : (
          <span className="zpd-related-placeholder">{product.brand}</span>
        )}
        <span className="zpd-related-cta">Explore piece <ArrowIcon size={14} /></span>
      </div>
      <div className="zpd-related-body">
        <div className="zpd-related-meta">
          <span>{product.brand}</span>
        </div>
        <h3>{product.name}</h3>
        <p className="zpd-related-price">${formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  return <ProductDetailContent key={id} id={id} />;
}

function ProductDetailContent({ id }) {
  const [loadState, setLoadState] = useState({ status: "loading" });
  const [retryKey, setRetryKey] = useState(0);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState("");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const { addItem, openCart, isAuthenticated } = useCart();
  const { user } = useContext(AuthContext);
  const { savedProductIds, loading: wishlistLoading, toggleProduct } = useWishlist(user?.user_id);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProduct() {
      try {
        const productData = await fetchJson(`${API_BASE_URL}/api/products/${id}`, controller.signal);
        const product = productData.result;
        if (!product || product.product_id === undefined) {
          throw new Error("The product response was not in the expected format.");
        }

        const [imagesData, categoryData, brandData] = await Promise.all([
          fetchJson(`${API_BASE_URL}/api/products/${id}/images`, controller.signal),
          product.category_id
            ? fetchJson(`${API_BASE_URL}/api/category/${product.category_id}`, controller.signal)
            : Promise.resolve(null),
          product.brand_id
            ? fetchJson(`${API_BASE_URL}/api/brands/${product.brand_id}`, controller.signal)
            : Promise.resolve(null),
        ]);

        let relatedProducts = [];
        let relatedError = "";
        if (product.category_id) {
          try {
            const [relatedData, brandsData] = await Promise.all([
              fetchJson(
                `${API_BASE_URL}/api/products?category_id=${product.category_id}&limit=6`,
                controller.signal,
              ),
              fetchJson(`${API_BASE_URL}/api/brands`, controller.signal),
            ]);

            if (!Array.isArray(relatedData.result) || !Array.isArray(brandsData.brands)) {
              throw new Error("The related product response was not in the expected format.");
            }

            const brandsById = new Map(
              brandsData.brands.map((brand) => [brand.brand_id, brand.brand_name]),
            );
            relatedProducts = await Promise.all(
              relatedData.result
                .filter((item) => item.product_id !== product.product_id)
                .map(async (item) => {
                  let images = [];
                  try {
                    const imageData = await fetchJson(
                      `${API_BASE_URL}/api/products/${item.product_id}/images`,
                      controller.signal,
                    );
                    images = mapImages(imageData.result, item.name);
                  } catch (error) {
                    if (error.name === "AbortError") throw error;
                    console.warn(`Could not load images for related product ${item.product_id}:`, error);
                  }
                  return {
                    ...item,
                    price: Number(item.price),
                    brand: brandsById.get(item.brand_id) ?? "Other",
                    images,
                  };
                }),
            );
          } catch (error) {
            if (error.name === "AbortError") throw error;
            console.error("Could not load related products:", error);
            relatedError = "Related pieces could not be loaded right now.";
          }
        }

        if (!Array.isArray(imagesData.result)) {
          throw new Error("The product images response was not in the expected format.");
        }

        setLoadState({
          status: "success",
          product: {
            ...product,
            price: Number(product.price),
            stock_quantity: Number(product.stock_quantity),
            category: categoryData?.["category id"]?.category_name ?? "Other",
            brand: brandData?.result?.brand_name ?? "Other",
            images: mapImages(imagesData.result, product.name),
          },
          relatedProducts,
          relatedError,
        });
      } catch (error) {
        if (error.name === "AbortError") return;
        setLoadState({
          status: error.status === 404 ? "not-found" : "error",
          error: error.message || "Could not load this product.",
        });
      }
    }

    loadProduct();
    return () => controller.abort();
  }, [id, retryKey]);

  const product = loadState.status === "success" ? loadState.product : null;
  const isSaved = Boolean(product && savedProductIds.includes(String(product.product_id)));
  const relatedProducts = loadState.status === "success" ? loadState.relatedProducts : [];
  const available = Boolean(product && product.status === "ACTIVE" && product.stock_quantity > 0);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!lightboxOpen || !product) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setLightboxOpen(false);
      if (event.key === "ArrowRight") {
        setActiveImage((current) => (current + 1) % product.images.length);
      }
      if (event.key === "ArrowLeft") {
        setActiveImage((current) => (current - 1 + product.images.length) % product.images.length);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [lightboxOpen, product]);

  if (loadState.status === "loading") {
    return (
      <div className="zpd-page" style={pageVars}>
        <main className="zpd-not-found" role="status">
          <span className="zpd-not-found-mark" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </span>
          <p className="zpd-eyebrow">One moment</p>
          <h1>Finding your piece.</h1>
          <p>We’re bringing the product details together.</p>
        </main>
      </div>
    );
  }

  if (loadState.status === "not-found") {
    return (
      <div className="zpd-page" style={pageVars}>
        <main className="zpd-not-found">
          <span className="zpd-not-found-mark" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>
          <p className="zpd-eyebrow">A quiet shelf</p>
          <h1>This piece isn’t in our edit.</h1>
          <p>That product link may have changed. Return to the collection to find another.</p>
          <Link className="zpd-button zpd-button-dark" to="/shop">Explore the collection <ArrowIcon size={16} /></Link>
        </main>
      </div>
    );
  }

  if (loadState.status === "error") {
    return (
      <div className="zpd-page" style={pageVars}>
        <main className="zpd-not-found" role="alert">
          <span className="zpd-not-found-mark" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </span>
          <p className="zpd-eyebrow">A connection issue</p>
          <h1>We couldn’t load this piece.</h1>
          <p>{loadState.error}</p>
          <button
            className="zpd-button zpd-button-dark"
            type="button"
            onClick={() => {
              setLoadState({ status: "loading" });
              setRetryKey((current) => current + 1);
            }}
          >
            Try again <ArrowIcon size={16} />
          </button>
        </main>
      </div>
    );
  }

  const currentImage = product.images[activeImage];

  const moveGallery = (step) => {
    setActiveImage((current) => (current + step + product.images.length) % product.images.length);
    setImageFailed(false);
  };

  const addToBag = async () => {
    if (!available) return;
    const result = await addItem(product, quantity);
    setNotice(
      result.ok
        ? `${result.quantity} ${result.quantity === 1 ? "piece" : "pieces"} added to your bag`
        : result.message,
    );
    if (result.ok) openCart();
  };

  return (
    <div className="zpd-page" style={pageVars}>
      <div className="zpd-rug" aria-hidden="true" />

      <main>
        <div className="zpd-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/shop">Shop</Link>
          <span>/</span>
          <Link to={`/shop?category=${product.category_id}`}>{product.category}</Link>
          <span>/</span>
          <span aria-current="page">{product.name}</span>
        </div>

        <section className="zpd-product-layout">
          <div className="zpd-gallery">
            <div className={`zpd-main-image${imageFailed || !currentImage ? " is-fallback" : ""}`}>
              {!imageFailed && currentImage ? (
                <button
                  type="button"
                  className="zpd-image-expand"
                  aria-label="Enlarge product image"
                  disabled={!currentImage}
                  onClick={() => setLightboxOpen(true)}
                >
                  <FramedImage
                    src={currentImage.src}
                    alt={currentImage.alt}
                    onError={() => setImageFailed(true)}
                    fill={0.8}
                    maxScale={1.55}
                  />
                </button>
              ) : (
                <div className="zpd-image-placeholder">loco_tns <span>— {product.brand}</span></div>
              )}
              <span className="zpd-chip">{product.category}</span>
              {!imageFailed && currentImage && (
                <span className="zpd-zoom-hint" aria-hidden="true"><ZoomIcon size={16} /></span>
              )}
              {product.images.length > 1 && (
                <>
                  <button
                    type="button"
                    className="zpd-gallery-arrow zpd-gallery-arrow-left"
                    aria-label="Previous product image"
                    onClick={() => moveGallery(-1)}
                  >
                    <ChevronIcon direction="left" />
                  </button>
                  <button
                    type="button"
                    className="zpd-gallery-arrow zpd-gallery-arrow-right"
                    aria-label="Next product image"
                    onClick={() => moveGallery(1)}
                  >
                    <ChevronIcon />
                  </button>
                </>
              )}
              <span className="zpd-image-count">
                {product.images.length
                  ? `${String(activeImage + 1).padStart(2, "0")} / ${String(product.images.length).padStart(2, "0")}`
                  : "No images"}
              </span>
            </div>
            <div className="zpd-thumbnails" aria-label="Product images">
              {product.images.map((image, index) => (
                <button
                  type="button"
                  key={image.src}
                  className={index === activeImage ? "is-active" : ""}
                  aria-label={`Show image ${index + 1}: ${image.alt}`}
                  aria-pressed={index === activeImage}
                  onClick={() => {
                    setActiveImage(index);
                    setImageFailed(false);
                  }}
                >
                  <FramedImage src={image.src} loading="lazy" fill={0.9} maxScale={1.4} />
                </button>
              ))}
            </div>
            <p className="zpd-gallery-caption">A closer look / {product.brand}</p>
          </div>

          <section className="zpd-buy-panel" aria-labelledby="product-title">
            <Ornament className="zpd-card-orn" />
            <p className="zpd-eyebrow"><span /> {product.brand} / {product.category}</p>
            <h1 id="product-title">{product.name}</h1>
            <p className="zpd-sku">Object no. {product.sku}</p>
            <p className="zpd-description">
              {product.description || "No description has been added to the catalog yet."}
            </p>

            <div className="zpd-price-row">
              <strong>{formatPrice(product.price)}</strong>
            </div>
            <p className="zpd-currency-note">Currency is not specified in the product catalog</p>

            <div className={`zpd-stock ${available ? "is-available" : "is-unavailable"}`}>
              <i aria-hidden="true" />
              <strong>{available ? "Available now" : "Currently unavailable"}</strong>
              <span>{available ? `${product.stock_quantity} in stock` : "Please check back later"}</span>
            </div>

            <div className="zpd-purchase-row">
              <div className="zpd-quantity" aria-label="Quantity">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                >
                  −
                </button>
                <output aria-live="polite">{quantity}</output>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!available || quantity >= product.stock_quantity}
                  onClick={() => setQuantity((value) => Math.min(product.stock_quantity, value + 1))}
                >
                  +
                </button>
              </div>
              <button
                className="zpd-button zpd-button-dark zpd-add-button"
                type="button"
                disabled={!available}
                onClick={addToBag}
              >
                Add to bag <ArrowIcon size={17} />
              </button>
              <button
                className={`zpd-wishlist-button${isSaved ? " is-saved" : ""}`}
                type="button"
                aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={isSaved}
                disabled={!product || wishlistLoading}
                onClick={async () => {
                  const result = await toggleProduct(product.product_id);
                  setNotice(result.ok
                    ? result.isSaved ? "Saved to your wishlist" : "Removed from your wishlist"
                    : result.message);
                }}
              >
                <HeartIcon filled={isSaved} />
              </button>
            </div>
            {available && (
              <p className="zpd-quantity-note">
                Up to {product.stock_quantity} available. Quantity is limited to current stock.
              </p>
            )}

            <ul className="zpd-perks">
              <li><TruckIcon size={20} /><span>Free delivery across Tunisia</span></li>
              <li><SparkIcon size={20} /><span>Limited drops</span></li>
              <li><DiamondIcon size={20} /><span>A piece of our culture</span></li>
            </ul>

            <div className="zpd-purchase-note">
              <span>01</span>
              <p>
                Product information comes from the catalog.{" "}
                {isAuthenticated
                  ? "Your cart is saved to your account."
                  : "Your cart is saved on this device until you sign in."}
              </p>
            </div>

            <div className="zpd-meta-list">
              <div><span>Maker</span><strong>{product.brand}</strong></div>
              <div><span>Collection</span><strong>{product.category}</strong></div>
              <div><span>Reference</span><strong>{product.sku}</strong></div>
            </div>
          </section>
        </section>

        <section className="zpd-details" id="product-details">
          <img className="zpd-details-medallion" src={medallion} alt="" aria-hidden="true" />
          <div className="zpd-details-intro">
            <p className="zpd-eyebrow">The finer points</p>
            <h2>Made for the<br /><em>everyday.</em></h2>
            <p>{product.description || "No description has been added to the catalog yet."}</p>
          </div>
          <div className="zpd-spec-panel">
            <div className="zpd-spec-heading">
              <div>
                <p className="zpd-eyebrow">At a glance</p>
                <h3>Product notes</h3>
              </div>
              <span>CATALOG</span>
            </div>
            {[
              ["Brand", product.brand],
              ["Category", product.category],
              ["Availability", product.status],
              ["SKU", product.sku],
            ].map(([label, value], index) => (
              <div className="zpd-spec-row" key={label}>
                <span><i>{String(index + 1).padStart(2, "0")}</i>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
            <p className="zpd-spec-disclaimer">
              Details shown here are the fields currently available in the product catalog.
            </p>
          </div>
        </section>

        {(relatedProducts.length > 0 || loadState.relatedError) && (
          <section className="zpd-related">
            <div className="zpd-related-heading">
              <div>
                <p className="zpd-eyebrow">A similar point of view</p>
                <h2>More from <em>{product.category.toLowerCase()}.</em></h2>
              </div>
              <Link to="/shop">View the collection <ArrowIcon size={15} /></Link>
            </div>
            {relatedProducts.length > 0 && (
              <div className="zpd-related-grid">
                {relatedProducts.map((item) => <ProductTile key={item.product_id} product={item} />)}
              </div>
            )}
            {loadState.relatedError && (
              <p className="zpd-related-error" role="status">{loadState.relatedError}</p>
            )}
          </section>
        )}
      </main>

      <footer className="zpd-footer">
        <div className="zpd-footer-top">
          <div className="zpd-footer-brand">
            <Link to="/home" aria-label="loco_tns home">
              <img src="/images/loco-logo.png" alt="loco_tns" />
            </Link>
            <p>More than sneakers.<br />A piece of our culture.</p>
            <div className="zpd-social">
              <a href="#top" aria-label="Instagram"><InstagramIcon /></a>
              <a href="#top" aria-label="TikTok"><TikTokIcon /></a>
              <a href="#top" aria-label="YouTube"><YouTubeIcon /></a>
            </div>
          </div>
          {FOOTER_COLS.map((column) => (
            <div className="zpd-footer-col" key={column.title}>
              <h3>{column.title}</h3>
              {column.links.map((link) => <a href="#top" key={link}>{link}</a>)}
            </div>
          ))}
          <div className="zpd-footer-news">
            <h3>Stay in the loop</h3>
            <p>Get exclusive drops and updates.</p>
            <form onSubmit={(event) => event.preventDefault()}>
              <input type="email" placeholder="Your email address" aria-label="Email address" />
              <button type="submit" aria-label="Subscribe"><ArrowIcon size={16} /></button>
            </form>
          </div>
        </div>
        <div className="zpd-footer-bottom">
          <p>© {new Date().getFullYear()} loco_tns. All rights reserved.</p>
          <p><a href="#top">Privacy Policy</a> · <a href="#top">Terms of Service</a></p>
        </div>
      </footer>

      {lightboxOpen && (
        <div
          className="zpd-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Image ${activeImage + 1} of ${product.name}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLightboxOpen(false);
          }}
        >
          <button
            type="button"
            className="zpd-lightbox-close"
            aria-label="Close enlarged image"
            onClick={() => setLightboxOpen(false)}
          >
            <CloseIcon />
          </button>
          {product.images.length > 1 && (
            <button type="button" className="zpd-lightbox-arrow is-left" aria-label="Previous image" onClick={() => moveGallery(-1)}>
              <ChevronIcon direction="left" />
            </button>
          )}
          <img src={currentImage.src} alt={currentImage.alt} />
          {product.images.length > 1 && (
            <button type="button" className="zpd-lightbox-arrow is-right" aria-label="Next image" onClick={() => moveGallery(1)}>
              <ChevronIcon />
            </button>
          )}
          <p>{currentImage.alt} · {activeImage + 1} of {product.images.length}</p>
        </div>
      )}

      <div className={`zpd-toast${notice ? " is-visible" : ""}`} role="status" aria-live="polite">
        {notice}
      </div>
    </div>
  );
}