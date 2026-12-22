import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../auth/context/AuthContext";
import "./addresses.css";

const BRAND = "loco_tns";
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const EMPTY_ADDRESS = {
  title: "",
  street: "",
  city: "",
  postal_code: "",
  country: "",
  phone_number: "",
  is_default: false,
};

const REQUIRED_ADDRESS_FIELDS = [
  ["title", 50],
  ["street", 150],
  ["city", 50],
  ["postal_code", 20],
  ["country", 50],
];

const FOOTER_COLS = [
  { title: "Shop", links: ["All Products", "New Arrivals", "Best Sellers", "Collections"] },
  { title: "About", links: ["Our Story", "Our Heritage", "Sustainability", "Blog"] },
  { title: "Customer Care", links: ["FAQ", "Shipping Info", "Returns & Exchanges", "Contact Us"] },
];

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
const UserIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
  </Icon>
);
const PackageIcon = (p) => (
  <Icon {...p}>
    <path d="M12 3 4 7v10l8 4 8-4V7z" />
    <path d="m4 7 8 4 8-4M12 11v10" />
  </Icon>
);
const PinIcon = (p) => (
  <Icon {...p}>
    <path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z" />
    <circle cx="12" cy="9" r="2.5" />
  </Icon>
);
const HeartIcon = (p) => (
  <Icon {...p}>
    <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.3 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
  </Icon>
);
const GearIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="3.2" />
    <circle cx="12" cy="12" r="7" />
    <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
  </Icon>
);
const LogoutIcon = (p) => (
  <Icon {...p}>
    <path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9" />
  </Icon>
);
const PlusIcon = (p) => (
  <Icon {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
const PencilIcon = (p) => (
  <Icon {...p}>
    <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" />
    <path d="m13.5 6.5 4 4" />
  </Icon>
);
const TrashIcon = (p) => (
  <Icon {...p}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
  </Icon>
);
const CheckIcon = (p) => (
  <Icon {...p}>
    <path d="m5 12 5 5 9-10" />
  </Icon>
);
const CheckCircleIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12 3 3 5-6" />
  </Icon>
);
const HomeIcon = (p) => (
  <Icon {...p}>
    <path d="M3 11 12 3l9 8" />
    <path d="M5 10v10h14V10" />
    <path d="M10 20v-6h4v6" />
  </Icon>
);
const StoreIcon = (p) => (
  <Icon {...p}>
    <path d="m4 9 1.5-5h13L20 9" />
    <path d="M4 9v11h16V9" />
    <path d="M4 9c0 1.7 1.3 3 2.7 3S9.3 10.7 9.3 9c0 1.7 1.3 3 2.7 3s2.7-1.3 2.7-3c0 1.7 1.3 3 2.7 3S20 10.7 20 9" />
    <path d="M9 20v-5h6v5" />
  </Icon>
);
const InfoIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" strokeWidth="2" />
  </Icon>
);
const ArrowIcon = (p) => (
  <Icon {...p}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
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

/* account menu (routes for Wishlist / Settings: adjust to your router) */
const NAV_ITEMS = [
  { key: "profile", label: "My Profile", to: "/account", icon: UserIcon },
  { key: "orders", label: "My Orders", to: "/account/orders", icon: PackageIcon },
  { key: "addresses", label: "My Addresses", to: "/account/addresses", icon: PinIcon },
  { key: "wishlist", label: "My Wishlist", to: "/wishlist", icon: HeartIcon },
  { key: "settings", label: "Settings", to: "/account/settings", icon: GearIcon },
];
const ACTIVE_NAV = "addresses";

function Logo() {
  return (
    <Link to="/home" className="zab-logo" aria-label={`${BRAND} home`}>
      <OrnamentIcon size={38} strokeWidth={1.2} />
      <span>{BRAND}</span>
    </Link>
  );
}

function AddressGlyph({ title }) {
  const text = (title || "").toLowerCase();
  if (/home|house|maison|parent/.test(text)) return <HomeIcon size={34} strokeWidth={1.4} />;
  if (/work|office|bureau|shop|store/.test(text)) return <StoreIcon size={34} strokeWidth={1.4} />;
  return <PinIcon size={34} strokeWidth={1.4} />;
}

function validateAddress(values) {
  const errors = {};

  REQUIRED_ADDRESS_FIELDS.forEach(([field, maxLength]) => {
    const value = values[field].trim();
    if (!value) errors[field] = "This field is required.";
    else if (value.length > maxLength) {
      errors[field] = `Use ${maxLength} characters or fewer.`;
    }
  });

  const phone = values.phone_number.trim();
  const normalizedPhone = phone.replace(/[\s()+-]/g, "");
  if (!phone) errors.phone_number = "A phone number is required.";
  else if (!/^[0-9\s()+-]+$/.test(phone)) {
    errors.phone_number = "Use digits, spaces, +, parentheses, or hyphens.";
  } else if (normalizedPhone.length < 8 || normalizedPhone.length > 20) {
    errors.phone_number = "Enter between 8 and 20 digits.";
  }

  return errors;
}

function getAccountName(user) {
  return [user?.first_name, user?.last_name].filter(Boolean).join(" ") || "Account holder";
}

function AddressCard({
  address,
  isConfirmingDelete,
  onEdit,
  onDelete,
  onCancelDelete,
  onConfirmDelete,
  onSetDefault,
}) {
  return (
    <article className={`zab-card${address.is_default ? " is-default" : ""}`}>
      <input
        className="zab-radio"
        type="radio"
        name="zab-default-address"
        checked={Boolean(address.is_default)}
        aria-label={`Use ${address.title} as default address`}
        onChange={() => {
          if (!address.is_default) onSetDefault();
        }}
      />

      <div className="zab-card-icon">
        {address.is_default && <span className="zab-default-badge">Default</span>}
        <AddressGlyph title={address.title} />
      </div>

      <div className="zab-card-info">
        <h3>{address.title}</h3>
        <div className="zab-card-line">
          <PinIcon size={16} />
          <address>
            <span>{address.street}</span>
            <span>
              {address.city}, {address.postal_code}, {address.country}
            </span>
            <span className="zab-card-phone">{address.phone_number}</span>
          </address>
        </div>
      </div>

      {isConfirmingDelete ? (
        <div className="zab-delete-confirm" role="alert">
          <p>
            Remove <strong>{address.title}</strong> from your addresses?
          </p>
          <div>
            <button type="button" className="zab-action" onClick={onCancelDelete}>
              Keep address
            </button>
            <button type="button" className="zab-action is-danger" onClick={onConfirmDelete}>
              <TrashIcon size={17} /> Remove
            </button>
          </div>
        </div>
      ) : (
        <div className="zab-actions">
          <button type="button" className="zab-action" onClick={onEdit}>
            <PencilIcon size={18} /> Edit
          </button>
          <button type="button" className="zab-action zab-delete-button" onClick={onDelete}>
            <TrashIcon size={18} /> Delete
          </button>
          {address.is_default ? (
            <button type="button" className="zab-action is-on" disabled aria-pressed="true">
              <CheckIcon size={18} /> Set as Default
            </button>
          ) : (
            <button type="button" className="zab-action" onClick={onSetDefault}>
              <CheckCircleIcon size={18} /> Set as Default
            </button>
          )}
        </div>
      )}
    </article>
  );
}

function AddressField({
  name,
  label,
  value,
  error,
  autoComplete,
  maxLength,
  type = "text",
  wide = false,
  onChange,
}) {
  const errorId = `zab-error-${name}`;
  return (
    <label className={`zab-field${wide ? " is-wide" : ""}`}>
      <span>{label}</span>
      <input
        name={name}
        type={type}
        value={value}
        autoComplete={autoComplete}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={onChange}
      />
      {error && <small id={errorId}>{error}</small>}
    </label>
  );
}

export default function Addresses() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const ownerId = user?.user_id ?? null;

  async function handleSignOut() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Sign out failed", err);
    }
  }
  const [addresses, setAddresses] = useState([]);
  const [formMode, setFormMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formValues, setFormValues] = useState(EMPTY_ADDRESS);
  const [formErrors, setFormErrors] = useState({});
  const [formMessage, setFormMessage] = useState("");
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
      async function fetchAddresses() {
        if (ownerId === null) {
          setAddresses([]);
          return;
        }
        try {
          const response = await fetch(`${API_BASE_URL}/api/addresses`, { credentials: "include" });
          const data = await response.json();
          if (response.ok) setAddresses(data.result);
        } catch (error) {
          console.error("Fetch error:", error);
        }
      }
      fetchAddresses();
    }, [ownerId]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!formMode && confirmingDeleteId === null) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setFormMode(null);
        setEditingId(null);
        setFormErrors({});
        setFormMessage("");
        setConfirmingDeleteId(null);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [confirmingDeleteId, formMode]);

  const ownedAddresses = addresses.filter((address) => address.user_id === ownerId);
  const accountName = getAccountName(user);

  function closeForm() {
    setFormMode(null);
    setEditingId(null);
    setFormValues(EMPTY_ADDRESS);
    setFormErrors({});
    setFormMessage("");
  }

  function openCreateForm() {
    setFormMode("create");
    setEditingId(null);
    setFormValues({ ...EMPTY_ADDRESS, is_default: ownedAddresses.length === 0 });
    setFormErrors({});
    setFormMessage("");
    setConfirmingDeleteId(null);
  }

  function openEditForm(address) {
    if (address.user_id !== ownerId) return;
    setFormMode("edit");
    setEditingId(address.address_id);
    setFormValues({
      title: address.title,
      street: address.street,
      city: address.city,
      postal_code: address.postal_code,
      country: address.country,
      phone_number: address.phone_number,
      is_default: address.is_default,
    });
    setFormErrors({});
    setFormMessage("");
    setConfirmingDeleteId(null);
  }

  function updateField(event) {
    const { name, value, checked, type } = event.target;
    setFormValues((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setFormErrors((current) => ({ ...current, [name]: "" }));
  }

  function saveAddress(event) {
      event.preventDefault();
      if (ownerId === null) {
        setFormMessage("Your account could not be identified.");
        return;
      }

      const nextErrors = validateAddress(formValues);
      setFormErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) return;

      const isEditing = formMode === "edit";
      const url = isEditing ? `${API_BASE_URL}/api/addresses/${editingId}` : `${API_BASE_URL}/api/addresses`;
      const method = isEditing ? "PATCH" : "POST";

      fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formValues),
      })
        .then((res) => res.json())
        .then((data) => {
          if (isEditing) {
            setAddresses((current) => current.map((addr) => (addr.address_id === editingId ? data.result : addr)));
          } else {
            setAddresses((current) => [...current, data.result]);
          }
          setNotice(`Address ${isEditing ? "updated" : "added"} successfully.`);
          closeForm();
        })
        .catch(() => setFormMessage("Failed to save address."));
    }

  function setDefaultAddress(address) {
      fetch(`${API_BASE_URL}/api/addresses/${address.address_id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_default: true }),
      })
        .then((res) => res.json())
        .then(() => {
          setAddresses((current) => current.map((item) => ({
            ...item,
            is_default: item.address_id === address.address_id
          })));
          setNotice(`${address.title} set as default.`);
        });
    }

  function removeAddress(address) {
      fetch(`${API_BASE_URL}/api/addresses/${address.address_id}`, {
        method: "DELETE",
        credentials: "include",
      })
        .then((res) => {
          if (res.ok) {
            setAddresses((current) => current.filter((a) => a.address_id !== address.address_id));
            setNotice(`${address.title} removed.`);
          }
        });
    }

  return (
    <div className="zab" id="top">
      {/* PAGE HEADER */}
      <section className="zab-hero" aria-label="Addresses header">
        <div className="zab-hero-inner">
          <p className="zab-hero-eyebrow">
            Your account
            <span aria-hidden="true" />
          </p>
          <h1>Addresses</h1>
          <p className="zab-hero-sub">Manage your delivery addresses</p>
        </div>
      </section>

      <div className="zab-body">
        {/* ACCOUNT SIDEBAR */}
        <aside className="zab-side">
          <div className="zab-profile">
            <div className="zab-avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor">
                <circle cx="12" cy="9" r="4.2" />
                <path d="M3.8 21c0-4.4 3.7-7 8.2-7s8.2 2.6 8.2 7z" />
              </svg>
            </div>
            <h2>{accountName}</h2>
            {user?.email && <p>{user.email}</p>}
          </div>

          <nav className="zab-nav" aria-label="Account">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                className={`zab-nav-item${item.key === ACTIVE_NAV ? " is-active" : ""}`}
                aria-current={item.key === ACTIVE_NAV ? "page" : undefined}
              >
                <item.icon size={22} strokeWidth={1.5} /> {item.label}
              </Link>
            ))}
            <button type="button" className="zab-nav-item zab-nav-out" onClick={handleSignOut}>
              <LogoutIcon size={22} strokeWidth={1.5} /> Logout
            </button>
          </nav>
        </aside>

        {/* MAIN PANEL */}
        <main className="zab-panel">
          <header className="zab-panel-head">
            <span className="zab-panel-pin" aria-hidden="true">
              <PinIcon size={44} strokeWidth={1.3} />
            </span>
            <div>
              <h2>Your Addresses</h2>
              <p>Add, edit or remove your delivery addresses</p>
            </div>
            {!formMode && (
              <button
                className="zab-add-button"
                type="button"
                onClick={openCreateForm}
                disabled={ownerId === null}
              >
                <PlusIcon size={20} /> Add New Address
              </button>
            )}
          </header>

          {notice && <p className="zab-toast" role="status">{notice}</p>}

          {ownerId === null ? (
            <div className="zab-empty-state" role="alert">
              <span className="zab-empty-mark" aria-hidden="true"><PinIcon size={28} /></span>
              <p className="zab-eyebrow">Your account</p>
              <h3>We couldn&rsquo;t identify your address book.</h3>
              <p>Please return to your account and sign in again.</p>
              <Link className="zab-primary-button" to="/account">Back to account <ArrowIcon size={16} /></Link>
            </div>
          ) : formMode ? (
            <section className="zab-form-panel" aria-labelledby="zab-form-title">
              <div className="zab-form-heading">
                <div>
                  <p className="zab-eyebrow">{formMode === "edit" ? "Edit destination" : "New destination"}</p>
                  <h3 id="zab-form-title">
                    {formMode === "edit" ? "Refine this address." : "Add a place to your book."}
                  </h3>
                  <p>Recipient name and email come from your account.</p>
                </div>
                <button className="zab-action" type="button" onClick={closeForm}>
                  Cancel
                </button>
              </div>

              {formMessage && <p className="zab-form-message" role="alert">{formMessage}</p>}
              {Object.keys(formErrors).length > 0 && (
                <p className="zab-form-message" role="alert">
                  Please correct the highlighted fields before continuing.
                </p>
              )}

              <form className="zab-form" onSubmit={saveAddress} noValidate>
                <AddressField
                  name="title"
                  label="Address label"
                  value={formValues.title}
                  error={formErrors.title}
                  maxLength={50}
                  autoComplete="off"
                  onChange={updateField}
                />
                <AddressField
                  name="phone_number"
                  label="Delivery phone"
                  value={formValues.phone_number}
                  error={formErrors.phone_number}
                  type="tel"
                  autoComplete="tel"
                  onChange={updateField}
                />
                <AddressField
                  name="street"
                  label="Street address"
                  value={formValues.street}
                  error={formErrors.street}
                  maxLength={150}
                  autoComplete="street-address"
                  wide
                  onChange={updateField}
                />
                <AddressField
                  name="city"
                  label="City"
                  value={formValues.city}
                  error={formErrors.city}
                  maxLength={50}
                  autoComplete="address-level2"
                  onChange={updateField}
                />
                <AddressField
                  name="postal_code"
                  label="Postal code"
                  value={formValues.postal_code}
                  error={formErrors.postal_code}
                  maxLength={20}
                  autoComplete="postal-code"
                  onChange={updateField}
                />
                <AddressField
                  name="country"
                  label="Country"
                  value={formValues.country}
                  error={formErrors.country}
                  maxLength={50}
                  autoComplete="country-name"
                  wide
                  onChange={updateField}
                />
                <label className="zab-default-check">
                  <input
                    name="is_default"
                    type="checkbox"
                    checked={formValues.is_default}
                    onChange={updateField}
                  />
                  <span>Use as my default address</span>
                </label>
                <div className="zab-form-actions">
                  <button className="zab-primary-button" type="submit">
                    {formMode === "edit" ? "Update address" : "Save address"} <ArrowIcon size={16} />
                  </button>
                  <button className="zab-cancel-button" type="button" onClick={closeForm}>
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          ) : ownedAddresses.length === 0 ? (
            <div className="zab-empty-state">
              <span className="zab-empty-mark" aria-hidden="true"><PinIcon size={28} /></span>
              <p className="zab-eyebrow">Empty address book</p>
              <h3>No saved destinations yet.</h3>
              <p>Add a delivery address so checkout stays effortless.</p>
              <button className="zab-primary-button" type="button" onClick={openCreateForm}>
                Add your first address <ArrowIcon size={16} />
              </button>
            </div>
          ) : (
            <>
              <div className="zab-list">
                {ownedAddresses.map((address) => (
                  <AddressCard
                    key={address.address_id}
                    address={address}
                    isConfirmingDelete={confirmingDeleteId === address.address_id}
                    onEdit={() => openEditForm(address)}
                    onDelete={() => {
                      setConfirmingDeleteId(address.address_id);
                      setFormMode(null);
                      setEditingId(null);
                    }}
                    onCancelDelete={() => setConfirmingDeleteId(null)}
                    onConfirmDelete={() => removeAddress(address)}
                    onSetDefault={() => setDefaultAddress(address)}
                  />
                ))}
              </div>

              <div className="zab-tips">
                <InfoIcon size={36} strokeWidth={1.4} />
                <div>
                  <h4>Tips</h4>
                  <p>Make sure your default address is correct to ensure a smooth delivery experience.</p>
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      {/* FOOTER */}
      <footer className="zab-footer">
        <div className="zab-footer-top">
          <div className="zab-footer-brand">
            <Logo />
            <p>
              More than sneakers.
              <br />A piece of our culture.
            </p>
            <div className="zab-social">
              <a href="#top" aria-label="Instagram"><InstagramIcon size={24} /></a>
              <a href="#top" aria-label="TikTok"><TiktokIcon size={24} /></a>
              <a href="#top" aria-label="YouTube"><YoutubeIcon size={26} /></a>
            </div>
          </div>

          {FOOTER_COLS.map((col) => (
            <div key={col.title} className="zab-footer-col">
              <h4>{col.title}</h4>
              {col.links.map((l) => (
                <a key={l} href="#top">{l}</a>
              ))}
            </div>
          ))}

          <div className="zab-footer-news">
            <h4>Stay in the loop</h4>
            <p>Get exclusive drops and updates.</p>
            <form className="zab-news-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Your email address" aria-label="Email address" />
              <button type="submit" aria-label="Subscribe"><ArrowIcon size={17} /></button>
            </form>
          </div>
        </div>
        <div className="zab-footer-bottom">
          <p>© {new Date().getFullYear()} {BRAND}. All rights reserved.</p>
          <p>
            <a href="#top">Privacy Policy</a> • <a href="#top">Terms of Service</a>
          </p>
        </div>
      </footer>
    </div>
  );
}