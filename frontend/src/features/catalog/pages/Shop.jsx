import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AuthContext } from "../../auth/context/AuthContext";
import { useCart } from "../../cart/hooks/useCart";
import { useWishlist } from "../../wishlist/hooks/useWishlist";
import "./shop.css";

const BRAND = "loco_tns";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const ALL_CATEGORIES = "all";

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

function getPrimaryImage(images) {
  if (!Array.isArray(images)) return "";
  return images.find((image) => image.is_primary)?.image_url ?? images[0]?.image_url ?? "";
}

function isAvailable(product) {
  return product.status === "ACTIVE" && Number(product.stock_quantity) > 0;
}

function formatPrice(price) {
  return Math.round(Number(price) || 0) + " TND";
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
const SearchIcon = (p) => (
  <Icon {...p}>
    <circle cx="10.8" cy="10.8" r="6.8" />
    <path d="m16 16 4.5 4.5" />
  </Icon>
);
const ArrowIcon = (p) => (
  <Icon {...p}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </Icon>
);
const CloseIcon = (p) => (
  <Icon {...p}>
    <path d="m18 6-12 12M6 6l12 12" />
  </Icon>
);
const SlidersIcon = (p) => (
  <Icon {...p}>
    <path d="M4 7h16M7 12h10m-7 5h4" />
  </Icon>
);
const ChevronIcon = (p) => (
  <Icon {...p}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
);
const HeartIcon = ({ filled, ...p }) => (
  <Icon {...p} fill={filled ? "currentColor" : "none"}>
    <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.3 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
  </Icon>
);
const BagIcon = (p) => (
  <Icon {...p}>
    <path d="M5.5 8h13l1 12.5h-15z" />
    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
  </Icon>
);
const GridIcon = (p) => (
  <Icon {...p}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
  </Icon>
);
const ListIcon = (p) => (
  <Icon {...p}>
    <path d="M9 6h12M9 12h12M9 18h12" />
    <path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" strokeWidth="2.4" />
  </Icon>
);
const RefreshIcon = (p) => (
  <Icon {...p}>
    <path d="M20 11a8 8 0 0 0-14.7-3.2M4 5v4h4" />
    <path d="M4 13a8 8 0 0 0 14.7 3.2M20 19v-4h-4" />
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

/* ───────────── static shell data ───────────── */
const FOOTER_COLS = [
  { title: "Shop", links: ["All Products", "New Arrivals", "Best Sellers", "Collections"] },
  { title: "About", links: ["Our Story", "Our Heritage", "Sustainability", "Blog"] },
  {
    title: "Customer Care",
    links: ["FAQ", "Shipping Info", "Returns & Exchanges", "Contact Us"],
  },
];

function Logo() {
  return (
    <Link to="/home" className="sp-logo" aria-label={`${BRAND} home`}>
      <img className="sp-logo-img" src="/images/loco-logo.png" alt={BRAND} />
    </Link>
  );
}

function ProductCard({ product, isSaved, wishlistLoading, onToggleSave, onAdd }) {
  const [imageFailed, setImageFailed] = useState(false);
  const available = isAvailable(product);
  const detailsPath = `/products/${product.product_id}`;
  const stock = Number(product.stock_quantity);
  const badge = !available ? "Sold Out" : stock <= 5 ? "Limited" : "New";

  return (
    <article className="sp-card">
      <div className="sp-media">
        <Link className="sp-media-link" to={detailsPath} aria-label={`View ${product.name} details`}>
          <div className="sp-media-matte">
            {product.image && !imageFailed ? (
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <span className="sp-fallback">{product.brand.slice(0, 1).toLowerCase()}</span>
            )}
          </div>
        </Link>
        <span className={`sp-badge${!available ? " is-sold" : ""}`}>{badge}</span>
        <button
          className={`sp-save${isSaved ? " is-saved" : ""}`}
          type="button"
          disabled={wishlistLoading}
          aria-label={`${isSaved ? "Remove" : "Save"} ${product.name} ${isSaved ? "from" : "to"} wishlist`}
          aria-pressed={isSaved}
          onClick={() => onToggleSave(product.product_id)}
        >
          <HeartIcon size={20} filled={isSaved} />
        </button>
      </div>

      <div className="sp-body">
        <h3>
          <Link to={detailsPath}>{product.name}</Link>
        </h3>
        <div className="sp-price-row">
          <span className="sp-price">{formatPrice(product.price)}</span>
          {available && stock <= 5 && <span className="sp-stock-note">Only {stock} left</span>}
        </div>
        {available ? (
          <button className="sp-add-btn" type="button" onClick={() => onAdd(product)}>
            <BagIcon size={16} /> Add to Cart
          </button>
        ) : (
          <button className="sp-add-btn is-sold" type="button" disabled>
            <BagIcon size={16} /> Sold Out
          </button>
        )}
      </div>
    </article>
  );
}

function FilterGroup({ title, children }) {
  return (
    <details className="sp-group" open>
      <summary>
        <span>{title}</span>
        <ChevronIcon size={16} />
      </summary>
      <div className="sp-group-body">{children}</div>
    </details>
  );
}

function FilterOptions({
  category,
  setCategory,
  categories,
  selectedBrands,
  toggleBrand,
  brands,
  inStockOnly,
  setInStockOnly,
  maxPrice,
  setMaxPrice,
  priceCeiling,
  priceStep,
  groupName,
}) {
  const fill = priceCeiling > 0 ? Math.min(100, (maxPrice / priceCeiling) * 100) : 100;

  return (
    <>
      <FilterGroup title="Category">
        <div className="sp-opt-list">
          {[{ category_id: ALL_CATEGORIES, category_name: "All Products" }, ...categories].map(
            (item) => (
              <label className="sp-check" key={item.category_id}>
                <input
                  type="radio"
                  name={groupName}
                  checked={category === item.category_id}
                  onChange={() => setCategory(item.category_id)}
                />
                <span>{item.category_name}</span>
              </label>
            ),
          )}
        </div>
      </FilterGroup>

      {brands.length > 0 && (
        <FilterGroup title="Brand">
          <div className="sp-opt-list">
            {brands.map((brand) => (
              <label className="sp-check" key={brand.brand_id}>
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand.brand_id)}
                  onChange={() => toggleBrand(brand.brand_id)}
                />
                <span>{brand.brand_name}</span>
              </label>
            ))}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title="Availability">
        <label className="sp-check">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
          />
          <span>In stock only</span>
        </label>
      </FilterGroup>

      <FilterGroup title="Price Range">
        <input
          className="sp-range"
          type="range"
          min="0"
          max={priceCeiling}
          step={priceStep}
          value={maxPrice}
          aria-label="Maximum price"
          style={{ "--fill": `${fill}%` }}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
        />
        <p className="sp-range-value">
          {formatPrice(0)} – {formatPrice(maxPrice)}
        </p>
      </FilterGroup>
    </>
  );
}

export default function Shop() {
  const [searchParams] = useSearchParams();
  const { addItem, openCart } = useCart();
  const { user } = useContext(AuthContext);
  const { savedProductIds, loading: wishlistLoading, toggleProduct } = useWishlist(user?.user_id);
  const categoryParam = searchParams.get("category");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(null);
  const [sortBy, setSortBy] = useState("featured");
  const [viewMode, setViewMode] = useState("grid");
  const [filterOpen, setFilterOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const priceCeiling = Math.max(
    100,
    Math.ceil(Math.max(0, ...products.map((product) => product.price)) / 100) * 100,
  );
  const priceStep = Math.max(1, Math.ceil(priceCeiling / 40));
  const activeFilterCount =
    (category !== ALL_CATEGORIES ? 1 : 0) +
    selectedBrands.length +
    (inStockOnly ? 1 : 0) +
    (maxPrice !== null && maxPrice < priceCeiling ? 1 : 0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCatalog() {
      try {
        const [productData, categoryData, brandData] = await Promise.all([
          fetchJson(`${API_BASE_URL}/api/products?limit=200`, controller.signal),
          fetchJson(`${API_BASE_URL}/api/categories`, controller.signal),
          fetchJson(`${API_BASE_URL}/api/brands`, controller.signal),
        ]);

        if (
          !Array.isArray(productData.result) ||
          !Array.isArray(categoryData.list) ||
          !Array.isArray(brandData.brands)
        ) {
          throw new Error("The catalog response from the server was not in the expected format.");
        }

        const categoryById = new Map(categoryData.list.map((i) => [i.category_id, i.category_name]));
        if (categoryParam) {
          const match = categoryData.list.find(
            (i) =>
              String(i.category_id) === categoryParam ||
              i.category_name.toLowerCase() === categoryParam.toLowerCase(),
          );
          setCategory(match?.category_id ?? ALL_CATEGORIES);
        }
        const brandById = new Map(brandData.brands.map((i) => [i.brand_id, i.brand_name]));

        const imageEntries = await Promise.all(
          productData.result.map(async (product) => {
            try {
              const imageData = await fetchJson(
                `${API_BASE_URL}/api/products/${product.product_id}/images`,
                controller.signal,
              );
              return [product.product_id, getPrimaryImage(imageData.result)];
            } catch (error) {
              if (error.name === "AbortError") throw error;
              console.warn(`Could not load images for product ${product.product_id}:`, error);
              return [product.product_id, ""];
            }
          }),
        );
        const imageByProductId = new Map(imageEntries);

        setProducts(
          productData.result.map((product) => ({
            ...product,
            price: Number(product.price),
            stock_quantity: Number(product.stock_quantity),
            category: categoryById.get(product.category_id) ?? "Other",
            brand: brandById.get(product.brand_id) ?? "Other",
            image: imageByProductId.get(product.product_id) ?? "",
          })),
        );
        setCategories(categoryData.list);
        setBrands(brandData.brands);
        setLoadError("");
      } catch (error) {
        if (error.name !== "AbortError") {
          setLoadError(error.message || "Could not load the shop catalog.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadCatalog();
    return () => controller.abort();
  }, [categoryParam, reloadKey]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesSearch =
        !query ||
        `${product.name} ${product.brand} ${product.category} ${product.sku}`.toLowerCase().includes(query);
      const matchesCategory = category === ALL_CATEGORIES || product.category_id === category;
      const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.brand_id);
      const matchesAvailability = !inStockOnly || isAvailable(product);
      return (
        matchesSearch &&
        matchesCategory &&
        matchesBrand &&
        matchesAvailability &&
        (maxPrice === null || product.price <= maxPrice)
      );
    });

    if (sortBy === "price-low") filtered.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") filtered.sort((a, b) => b.price - a.price);
    if (sortBy === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));
    return filtered;
  }, [category, inStockOnly, maxPrice, products, search, selectedBrands, sortBy]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!filterOpen) return undefined;
    const closeOnEscape = (event) => event.key === "Escape" && setFilterOpen(false);
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [filterOpen]);

  const toggleBrand = (brand) =>
    setSelectedBrands((current) =>
      current.includes(brand) ? current.filter((i) => i !== brand) : [...current, brand],
    );

  const clearFilters = () => {
    setCategory(ALL_CATEGORIES);
    setSelectedBrands([]);
    setInStockOnly(false);
    setMaxPrice(null);
    setSearch("");
  };

  const toggleSaved = async (productId) => {
    const result = await toggleProduct(productId);
    setNotice(
      result.ok
        ? result.isSaved
          ? "Saved to your wishlist"
          : "Removed from your wishlist"
        : result.message,
    );
  };

  const addToBag = async (product) => {
    const result = await addItem(product);
    setNotice(result.ok ? `${product.name} added to your bag` : result.message);
    if (result.ok) openCart();
  };

  const total = visibleProducts.length;

  const filterProps = {
    category,
    setCategory,
    categories,
    selectedBrands,
    toggleBrand,
    brands,
    inStockOnly,
    setInStockOnly,
    maxPrice: maxPrice ?? priceCeiling,
    setMaxPrice,
    priceCeiling,
    priceStep,
  };

  return (
    <div className="sp" id="top">
      {/* PAGE HEADER */}
      <section className="sp-hero" aria-label="Collection header">
        <div className="sp-hero-inner">
          <p className="sp-eyebrow">
            Our collection
            <span aria-hidden="true" />
          </p>
          <h1>Shop</h1>
          <p className="sp-hero-sub">Wear the heritage. Live the style.</p>
        </div>
      </section>

      {/* MAIN CATALOG */}
      <main className="sp-main" id="catalog">
        <div className="sp-layout">
          {/* LEFT FILTER SIDEBAR (Desktop) */}
          <aside className="sp-sidebar" aria-label="Catalog filters">
            <div className="sp-sidebar-head">
              <OrnamentIcon size={24} strokeWidth={1.4} />
              <h2>Filter Products</h2>
            </div>
            <FilterOptions {...filterProps} groupName="shop-category-sidebar" />
            <button className="sp-reset" type="button" onClick={clearFilters}>
              <RefreshIcon size={17} /> Reset Filters
            </button>
          </aside>

          {/* RIGHT CATALOG COLUMN */}
          <section className="sp-catalog" aria-label="Product catalog">
            {/* COUNT + SEARCH + SORT + VIEW */}
            <div className="sp-toolbar">
              <p className="sp-count">
                {!loading && !loadError && (
                  <>
                    Showing {total ? `1–${total}` : 0} of {total} {total === 1 ? "product" : "products"}
                  </>
                )}
              </p>

              <label className="sp-search">
                <SearchIcon size={16} />
                <input
                  id="sp-search-input"
                  type="search"
                  placeholder="Search name, brand or SKU"
                  value={search}
                  aria-label="Search products"
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" })
                  }
                />
                {search && (
                  <button type="button" aria-label="Clear search" onClick={() => setSearch("")}>
                    <CloseIcon size={14} />
                  </button>
                )}
              </label>

              <button
                className="sp-filter-trigger"
                type="button"
                aria-expanded={filterOpen}
                onClick={() => setFilterOpen(true)}
              >
                <SlidersIcon size={17} /> Filters
                {activeFilterCount > 0 && <b>{activeFilterCount}</b>}
              </button>

              <div className="sp-sort">
                <label htmlFor="sp-sort-select">Sort by:</label>
                <div className="sp-select">
                  <select
                    id="sp-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="featured">Newest First</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="name">Name</option>
                  </select>
                  <ChevronIcon size={15} />
                </div>
              </div>

              <div className="sp-view" role="group" aria-label="Layout">
                <button
                  type="button"
                  className={viewMode === "grid" ? "is-on" : ""}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  onClick={() => setViewMode("grid")}
                >
                  <GridIcon size={28} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  className={viewMode === "list" ? "is-on" : ""}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  onClick={() => setViewMode("list")}
                >
                  <ListIcon size={28} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* ACTIVE FILTER CHIPS */}
            <div className="sp-chips" aria-live="polite">
              {category !== ALL_CATEGORIES && (
                <button type="button" onClick={() => setCategory(ALL_CATEGORIES)}>
                  {categories.find((i) => i.category_id === category)?.category_name}
                  <CloseIcon size={12} />
                </button>
              )}
              {selectedBrands.map((brandId) => (
                <button type="button" key={brandId} onClick={() => toggleBrand(brandId)}>
                  {brands.find((i) => i.brand_id === brandId)?.brand_name}
                  <CloseIcon size={12} />
                </button>
              ))}
              {inStockOnly && (
                <button type="button" onClick={() => setInStockOnly(false)}>
                  In stock
                  <CloseIcon size={12} />
                </button>
              )}
              {maxPrice !== null && maxPrice < priceCeiling && (
                <button type="button" onClick={() => setMaxPrice(null)}>
                  Under {formatPrice(maxPrice)}
                  <CloseIcon size={12} />
                </button>
              )}
            </div>

            {/* STATES & GRID */}
            {loading ? (
              <div className="sp-state" role="status" aria-live="polite">
                <span className="sp-spinner" aria-hidden="true" />
                <h3>Loading the collection</h3>
                <p>Preparing available drops and images…</p>
              </div>
            ) : loadError ? (
              <div className="sp-state is-error" role="alert">
                <h3>Could not load the collection</h3>
                <p>{loadError}</p>
                <button
                  className="sp-btn-primary"
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    setReloadKey((k) => k + 1);
                  }}
                >
                  Try again
                </button>
              </div>
            ) : total > 0 ? (
              <div className={`sp-grid${viewMode === "list" ? " is-list" : ""}`}>
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.product_id}
                    product={product}
                    isSaved={savedProductIds.includes(String(product.product_id))}
                    wishlistLoading={wishlistLoading}
                    onToggleSave={toggleSaved}
                    onAdd={addToBag}
                  />
                ))}
              </div>
            ) : (
              <div className="sp-state">
                <h3>{products.length ? "Nothing matches that" : "No products yet"}</h3>
                <p>
                  {products.length
                    ? "Try a different search or remove a filter."
                    : "Products added to the catalog will show up here."}
                </p>
                {products.length > 0 && (
                  <button className="sp-btn-primary" type="button" onClick={clearFilters}>
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="sp-footer">
        <div className="sp-footer-top">
          <div className="sp-footer-brand">
            <Logo />
            <p>
              More than sneakers.
              <br />A piece of our culture.
            </p>
            <div className="sp-social">
              <a href="#top" aria-label="Instagram">
                <InstagramIcon size={24} />
              </a>
              <a href="#top" aria-label="TikTok">
                <TiktokIcon size={24} />
              </a>
              <a href="#top" aria-label="YouTube">
                <YoutubeIcon size={26} />
              </a>
            </div>
          </div>

          {FOOTER_COLS.map((col) => (
            <div key={col.title} className="sp-footer-col">
              <h4>{col.title}</h4>
              {col.links.map((l) => (
                <a key={l} href="#top">
                  {l}
                </a>
              ))}
            </div>
          ))}

          <div className="sp-footer-news">
            <h4>Stay in the loop</h4>
            <p>Get exclusive drops and updates.</p>
            <form className="sp-news-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Your email address" aria-label="Email address" />
              <button type="submit" aria-label="Subscribe">
                <ArrowIcon size={17} />
              </button>
            </form>
          </div>
        </div>
        <div className="sp-footer-bottom">
          <p>
            © {new Date().getFullYear()} {BRAND}. All rights reserved.
          </p>
        </div>
      </footer>

      {/* MOBILE FILTER DRAWER */}
      {filterOpen && (
        <div className="sp-layer">
          <button
            className="sp-scrim"
            type="button"
            aria-label="Close filters"
            onClick={() => setFilterOpen(false)}
          />
          <section
            className="sp-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sp-drawer-title"
          >
            <div className="sp-drawer-inner">
              <div className="sp-sidebar-head">
                <OrnamentIcon size={24} strokeWidth={1.4} />
                <h2 id="sp-drawer-title">Filter Products</h2>
                <button
                  type="button"
                  className="sp-icon-circle"
                  aria-label="Close filters"
                  onClick={() => setFilterOpen(false)}
                >
                  <CloseIcon size={18} />
                </button>
              </div>
              <FilterOptions {...filterProps} groupName="shop-category-drawer" />
              <div className="sp-drawer-actions">
                <button type="button" className="sp-reset" onClick={clearFilters}>
                  <RefreshIcon size={17} /> Reset
                </button>
                <button
                  type="button"
                  className="sp-btn-primary"
                  onClick={() => setFilterOpen(false)}
                >
                  Show {total} {total === 1 ? "product" : "products"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TOAST */}
      <div className={`sp-toast${notice ? " is-visible" : ""}`} role="status" aria-live="polite">
        <OrnamentIcon size={14} />
        <span>{notice}</span>
      </div>
    </div>
  );
}