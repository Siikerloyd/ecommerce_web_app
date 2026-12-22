import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import {
  ArrowIcon,
  EyeIcon,
  EyeOffIcon,
  GoogleIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from "../components/AuthIcons";
import "./AuthPage.css";

const BRAND = "loco_tns";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const AUTH_HERO_IMAGE = "/images/auth-hero.jpg";
const SWAP_DURATION_MS = 750;

/* ───────────── shared existing validators ───────────── */
function verifyEmail(email) {
  if (typeof email !== "string") return false;
  const value = email.trim();
  if (!value) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function verifyLoginPassword(password) {
  if (typeof password !== "string") return false;
  return password.length >= 8;
}

function validateFirstName(value) {
  const trimmed = value.trim();
  if (trimmed.length < 2) return "First name must be at least 2 characters";
  if (trimmed.length > 50) return "First name cannot exceed 50 characters";
  return null;
}

function validateLastName(value) {
  const trimmed = value.trim();
  if (trimmed.length < 2) return "Last name must be at least 2 characters";
  if (trimmed.length > 50) return "Last name cannot exceed 50 characters";
  return null;
}

function validateEmail(value) {
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return "Email is required";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) return "Invalid email address format";
  return null;
}

function validatePhone(value) {
  const trimmed = value.trim();
  if (trimmed.length < 8) return "Phone number is too short";
  if (trimmed.length > 20) return "Phone number is too long";
  if (!/^[0-9\s()+-]+$/.test(trimmed)) {
    return "Phone number contains invalid characters";
  }
  return null;
}

function validateRegisterPassword(value) {
  if (value.length < 8) return "Password must be at least 8 characters long";
  if (value.length > 255) return "Password cannot exceed 255 characters";
  if (!/[A-Z]/.test(value)) return "Password must contain at least one uppercase letter";
  if (!/[a-z]/.test(value)) return "Password must contain at least one lowercase letter";
  if (!/[0-9]/.test(value)) return "Password must contain at least one number";
  if (!/[^a-zA-Z0-9]/.test(value)) {
    return "Password must contain at least one special character (e.g., !, @, #, $)";
  }
  return null;
}

function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return "Please confirm your password";
  if (password !== confirmPassword) return "Passwords do not match";
  return null;
}

/* ───────────── small icons matching HomePage ───────────── */
function SmallIcon({ size = 16, children, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

const TruckIcon = (p) => (
  <SmallIcon {...p}>
    <path d="M2 6h11v10H2zM13 9h4l3 3v4h-7" />
    <circle cx="6.5" cy="17.5" r="1.5" />
    <circle cx="16.5" cy="17.5" r="1.5" />
  </SmallIcon>
);
const StarIcon = (p) => (
  <SmallIcon {...p}>
    <path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M19 5l-3.5 3.5M8.5 15.5 5 19" />
  </SmallIcon>
);
const InstagramIcon = (p) => (
  <SmallIcon {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
  </SmallIcon>
);
const TiktokIcon = (p) => (
  <SmallIcon {...p}>
    <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
    <path d="M14 3c.4 2.4 2 4 4.5 4.2" />
  </SmallIcon>
);
const YoutubeIcon = (p) => (
  <SmallIcon {...p}>
    <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
    <path d="m10 9.5 5 2.5-5 2.5z" fill="currentColor" />
  </SmallIcon>
);
const ArrowLeftIcon = (p) => (
  <SmallIcon {...p}>
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </SmallIcon>
);
const DiamondWeave = (p) => (
  <SmallIcon {...p}>
    <path d="M12 3 21 12 12 21 3 12Z" />
    <path d="M12 7.5 16.5 12 12 16.5 7.5 12Z" />
  </SmallIcon>
);

function TunisiaFlag() {
  return (
    <svg
      className="au-flag"
      width="20"
      height="14"
      viewBox="0 0 24 16"
      aria-hidden="true"
    >
      <rect width="24" height="16" rx="2" fill="#c8102e" />
      <circle cx="12" cy="8" r="4.6" fill="#efe4d2" />
      <circle cx="12.5" cy="8" r="3.2" fill="#c8102e" />
      <circle cx="13.4" cy="8" r="2.6" fill="#efe4d2" />
      <polygon
        points="13.6,6.1 14.0,7.4 15.4,7.4 14.3,8.2 14.7,9.5 13.6,8.7 12.5,9.5 12.9,8.2 11.8,7.4 13.2,7.4"
        fill="#c8102e"
      />
    </svg>
  );
}

const getModeFromPath = (pathname) => (pathname === "/register" ? "register" : "login");

export function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setUser } = useContext(AuthContext);

  const returnTo = location.state?.from?.pathname || "/home";
  const mode = getModeFromPath(location.pathname);
  const [isAnimating, setIsAnimating] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [googleNotice, setGoogleNotice] = useState("");

  /* Independent Login state */
  const [loginForm, setLoginForm] = useState({ email: "", password: "", remember: false });
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginFieldErrors, setLoginFieldErrors] = useState({});
  const [loginServerError, setLoginServerError] = useState("");
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  /* Independent Register state */
  const [registerForm, setRegisterForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone_number: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);
  const [regErrors, setRegErrors] = useState({});
  const [regServerError, setRegServerError] = useState("");
  const [regSuccessNotice, setRegSuccessNotice] = useState("");
  const [regSubmitting, setRegSubmitting] = useState(false);

  const loginEmailRef = useRef(null);
  const regFirstNameRef = useRef(null);
  const animTimerRef = useRef(null);
  const resetTimerRef = useRef(null);
  const prevModeRef = useRef(mode);

  const isRegister = mode === "register";

  const clearErrors = () => {
    setLoginFieldErrors({});
    setLoginServerError("");
    setRegErrors({});
    setRegServerError("");
    setGoogleNotice("");
  };

  /* Handle post-swap side effects for both button toggles and browser Back/Forward */
  useEffect(() => {
    if (prevModeRef.current === mode) return undefined;
    prevModeRef.current = mode;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const isMobile =
      typeof window !== "undefined" && window.matchMedia?.("(max-width: 800px)").matches;
    const delay = prefersReduced ? 400 : isMobile ? 380 : SWAP_DURATION_MS;

    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => {
      setLoginFieldErrors({});
      setLoginServerError("");
      setRegErrors({});
      setRegServerError("");
      setGoogleNotice("");
      setIsAnimating(true);
      setAnnouncement(
        mode === "register" ? "Switched to create account form" : "Switched to sign in form",
      );
    }, 0);

    if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    animTimerRef.current = window.setTimeout(() => {
      setIsAnimating(false);
      const targetRef = mode === "register" ? regFirstNameRef : loginEmailRef;
      targetRef.current?.focus({ preventScroll: true });
    }, delay);

    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    };
  }, [mode]);

  const switchMode = (nextMode) => {
    if (nextMode === mode || isAnimating) return;
    clearErrors();
    setIsAnimating(true);
    setAnnouncement(
      nextMode === "register" ? "Switched to create account form" : "Switched to sign in form",
    );
    if (nextMode !== "login") setRegSuccessNotice("");
    navigate(nextMode === "register" ? "/register" : "/login", {
      replace: false,
      state: location.state,
    });
  };

  /* ───────────── LOGIN LOGIC (preserved from LoginForm.jsx) ───────────── */
  function handleLoginChange(e) {
    const { name, value, type, checked } = e.target;
    setLoginForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setLoginFieldErrors((prev) => ({ ...prev, [name]: "" }));
    setLoginServerError("");
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    const email = loginForm.email.trim().toLowerCase();
    const password = loginForm.password;
    setLoginServerError("");

    const errors = {};
    if (!verifyEmail(email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!verifyLoginPassword(password)) {
      errors.password = "Password must be at least 8 characters.";
    }
    if (Object.keys(errors).length > 0) {
      setLoginFieldErrors(errors);
      return;
    }

    setLoginFieldErrors({});
    setLoginSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        console.error("Login error:", data);
        setLoginServerError(
          data.message || `Login failed (${response.status}). Please try again.`,
        );
        return;
      }

      if (!data.user) {
        setLoginServerError("Invalid response from server. Please try again.");
        return;
      }

      setUser(data.user);
      navigate(returnTo, { replace: true });
    } catch (error) {
      console.error("Login request failed:", error);
      setLoginServerError("Unable to contact the server. Please try again.");
    } finally {
      setLoginSubmitting(false);
    }
  }

  /* ───────────── REGISTER LOGIC (preserved from RegisterForm.jsx) ───────────── */
  function handleRegisterChange(e) {
    const { name, value, type, checked } = e.target;
    setRegisterForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setRegErrors((prev) => ({ ...prev, [name]: null }));
    setRegServerError("");
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    setRegServerError("");
    setRegSuccessNotice("");

    const data = {
      firstName: registerForm.firstName.trim(),
      lastName: registerForm.lastName.trim(),
      phoneNumber: registerForm.phone_number.trim(),
      email: registerForm.email.trim().toLowerCase(),
      password: registerForm.password,
      confirmPassword: registerForm.confirmPassword,
      terms: registerForm.terms,
    };

    const errors = {
      firstName: validateFirstName(data.firstName),
      lastName: validateLastName(data.lastName),
      phone_number: validatePhone(data.phoneNumber),
      email: validateEmail(data.email),
      password: validateRegisterPassword(data.password),
      confirmPassword: validateConfirmPassword(data.password, data.confirmPassword),
      terms: data.terms ? null : "Please accept the Terms & Privacy Policy.",
    };

    const isValid = Object.values(errors).every((error) => error === null);
    if (!isValid) {
      setRegErrors(errors);
      return;
    }

    const formattedPhone = data.phoneNumber.startsWith("+")
      ? data.phoneNumber
      : `+216 ${data.phoneNumber}`;

    setRegSubmitting(true);
    setRegErrors({});

    try {
      const request = await fetch(`${API_BASE_URL}/api/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          first_name: data.firstName,
          last_name: data.lastName,
          email: data.email,
          phone_number: formattedPhone,
          password: data.password,
          role: "CUSTOMER",
        }),
      });

      const response = await request.json();

      if (!request.ok) {
        console.error("Backend error:", response);
        setRegServerError(
          response.message || "Something went wrong. Please try again.",
        );
        return;
      }

      setLoginForm((prev) => ({ ...prev, email: data.email }));
      setRegSuccessNotice("Account created! Sign in with your new credentials.");
      navigate("/login", { replace: false, state: location.state });
    } catch (err) {
      console.error("Request failed:", err);
      setRegServerError("Unable to contact the server. Please try again.");
    } finally {
      setRegSubmitting(false);
    }
  }

  const handleGooglePlaceholder = () => {
    setGoogleNotice("Google sign-in is not connected yet. Please use email and password.");
  };

  return (
    <div className="au" data-mode={mode}>
      <div className="au-sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* SIMPLIFIED AUTH HEADER */}
      <header className="au-header">
        <div className="au-topbar">
          <div className="au-topbar-left">
            <p>
              <TruckIcon size={16} /> Free delivery across Tunisia
            </p>
            <span className="au-sep" aria-hidden="true" />
            <p>
              <StarIcon size={14} /> Limited drops
            </p>
          </div>
          <div className="au-topbar-right">
            <span>Follow us:</span>
            <a href="#top" aria-label="Instagram">
              <InstagramIcon size={15} />
            </a>
            <a href="#top" aria-label="TikTok">
              <TiktokIcon size={15} />
            </a>
            <a href="#top" aria-label="YouTube">
              <YoutubeIcon size={15} />
            </a>
          </div>
        </div>

        <div className="au-nav">
          <Link to="/home" className="au-logo" aria-label={`${BRAND} home`}>
            <img className="au-logo-img" src="/images/loco-logo.png" alt={BRAND} />
          </Link>
          <Link to="/shop" className="au-back">
            <ArrowLeftIcon size={16} />
            <span>Back to shop</span>
          </Link>
        </div>
      </header>

      {/* TWO-COLUMN SWAPPING STAGE */}
      <main className="au-split" id="top">
        {/* IMAGE PANEL */}
        <section
          className="au-media"
          style={{ backgroundImage: `url(${AUTH_HERO_IMAGE})` }}
          aria-label="Brand story"
        >
          <div className="au-media-scrim" aria-hidden="true" />
          <div className="au-media-stack">
            <div
              className={`au-media-copy${isRegister ? " is-active" : ""}`}
              aria-hidden={!isRegister}
            >
              <p className="au-media-eyebrow">
                <DiamondWeave size={15} />
                <span>Limited drops only.</span>
              </p>
              <h2>Join the Culture.</h2>
              <p className="au-media-text">
                Unlock exclusive access to heritage-inspired drops, community rewards, and
                limited-edition Tunisian streetwear.
              </p>
            </div>

            <div
              className={`au-media-copy${!isRegister ? " is-active" : ""}`}
              aria-hidden={isRegister}
            >
              <p className="au-media-eyebrow">
                <DiamondWeave size={15} />
                <span>Welcome back.</span>
              </p>
              <h2>Back to the Culture.</h2>
              <p className="au-media-text">
                Sign in to track your orders, save your favorites and get first access to the next
                drop.
              </p>
            </div>
          </div>
        </section>

        {/* FORM PANEL */}
        <section className="au-form-panel" aria-label={isRegister ? "Register" : "Sign in"}>
          <div className="au-form-stack">
            {/* REGISTER FORM */}
            <div
              className={`au-form-slot${isRegister ? " is-active" : ""}`}
              aria-hidden={!isRegister}
              inert={!isRegister}
            >
              <form className="au-form" onSubmit={handleRegisterSubmit} noValidate>
                <p className="au-eyebrow">
                  <DiamondWeave size={14} />
                  <span>Create account</span>
                </p>
                {isRegister ? (
                  <h1 className="au-title">Register</h1>
                ) : (
                  <h2 className="au-title" aria-hidden="true">Register</h2>
                )}
                <p className="au-sub">Get early access to new drops and track your orders.</p>

                <div className="au-row-2">
                  <div className="au-field">
                    <label htmlFor="au-reg-first">First name</label>
                    <div className={`au-input${regErrors.firstName ? " has-error" : ""}`}>
                      <UserIcon className="au-lead" size={16} />
                      <input
                        ref={regFirstNameRef}
                        id="au-reg-first"
                        name="firstName"
                        type="text"
                        placeholder="Sara"
                        autoComplete="given-name"
                        value={registerForm.firstName}
                        onChange={handleRegisterChange}
                        aria-invalid={Boolean(regErrors.firstName)}
                        aria-describedby={regErrors.firstName ? "au-reg-first-err" : undefined}
                        required
                      />
                    </div>
                    {regErrors.firstName && (
                      <p className="au-error" id="au-reg-first-err" role="alert">
                        {regErrors.firstName}
                      </p>
                    )}
                  </div>

                  <div className="au-field">
                    <label htmlFor="au-reg-last">Last name</label>
                    <div className={`au-input${regErrors.lastName ? " has-error" : ""}`}>
                      <input
                        id="au-reg-last"
                        name="lastName"
                        type="text"
                        placeholder="Ben Ali"
                        autoComplete="family-name"
                        value={registerForm.lastName}
                        onChange={handleRegisterChange}
                        aria-invalid={Boolean(regErrors.lastName)}
                        aria-describedby={regErrors.lastName ? "au-reg-last-err" : undefined}
                        required
                      />
                    </div>
                    {regErrors.lastName && (
                      <p className="au-error" id="au-reg-last-err" role="alert">
                        {regErrors.lastName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="au-field">
                  <label htmlFor="au-reg-email">Email address</label>
                  <div className={`au-input${regErrors.email ? " has-error" : ""}`}>
                    <MailIcon className="au-lead" size={16} />
                    <input
                      id="au-reg-email"
                      name="email"
                      type="email"
                      placeholder="name@example.com"
                      autoComplete="email"
                      value={registerForm.email}
                      onChange={handleRegisterChange}
                      aria-invalid={Boolean(regErrors.email)}
                      aria-describedby={regErrors.email ? "au-reg-email-err" : undefined}
                      required
                    />
                  </div>
                  {regErrors.email && (
                    <p className="au-error" id="au-reg-email-err" role="alert">
                      {regErrors.email}
                    </p>
                  )}
                </div>

                <div className="au-field">
                  <label htmlFor="au-reg-phone">Phone number (+216)</label>
                  <div className={`au-input au-input--phone${regErrors.phone_number ? " has-error" : ""}`}>
                    <span className="au-phone-prefix" aria-hidden="true">
                      <TunisiaFlag />
                      <span>+216</span>
                    </span>
                    <input
                      id="au-reg-phone"
                      name="phone_number"
                      type="tel"
                      placeholder="Phone number"
                      autoComplete="tel"
                      value={registerForm.phone_number}
                      onChange={handleRegisterChange}
                      aria-invalid={Boolean(regErrors.phone_number)}
                      aria-describedby={regErrors.phone_number ? "au-reg-phone-err" : undefined}
                      required
                    />
                  </div>
                  {regErrors.phone_number && (
                    <p className="au-error" id="au-reg-phone-err" role="alert">
                      {regErrors.phone_number}
                    </p>
                  )}
                </div>

                <div className="au-row-2">
                  <div className="au-field">
                    <label htmlFor="au-reg-password">Password</label>
                    <div className={`au-input${regErrors.password ? " has-error" : ""}`}>
                      <LockIcon className="au-lead" size={16} />
                      <input
                        id="au-reg-password"
                        name="password"
                        type={showRegPassword ? "text" : "password"}
                        placeholder="Password"
                        autoComplete="new-password"
                        value={registerForm.password}
                        onChange={handleRegisterChange}
                        aria-invalid={Boolean(regErrors.password)}
                        aria-describedby={regErrors.password ? "au-reg-password-err" : "au-reg-password-hint"}
                        required
                      />
                      <button
                        type="button"
                        className="au-eye"
                        onClick={() => setShowRegPassword((prev) => !prev)}
                        aria-label={showRegPassword ? "Hide password" : "Show password"}
                        aria-pressed={showRegPassword}
                      >
                        {showRegPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="au-field">
                    <label htmlFor="au-reg-confirm">Confirm password</label>
                    <div className={`au-input${regErrors.confirmPassword ? " has-error" : ""}`}>
                      <input
                        id="au-reg-confirm"
                        name="confirmPassword"
                        type={showRegConfirm ? "text" : "password"}
                        placeholder="Confirm"
                        autoComplete="new-password"
                        value={registerForm.confirmPassword}
                        onChange={handleRegisterChange}
                        aria-invalid={Boolean(regErrors.confirmPassword)}
                        aria-describedby={regErrors.confirmPassword ? "au-reg-confirm-err" : undefined}
                        required
                      />
                      <button
                        type="button"
                        className="au-eye"
                        onClick={() => setShowRegConfirm((prev) => !prev)}
                        aria-label={showRegConfirm ? "Hide confirm password" : "Show confirm password"}
                        aria-pressed={showRegConfirm}
                      >
                        {showRegConfirm ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                      </button>
                    </div>
                  </div>
                </div>
                {regErrors.password ? (
                  <p className="au-error au-error--tight" id="au-reg-password-err" role="alert">
                    {regErrors.password}
                  </p>
                ) : (
                  <p className="au-hint" id="au-reg-password-hint">
                    8+ chars with upper, lower, number &amp; symbol.
                  </p>
                )}
                {regErrors.confirmPassword && (
                  <p className="au-error au-error--tight" id="au-reg-confirm-err" role="alert">
                    {regErrors.confirmPassword}
                  </p>
                )}

                <div className="au-terms-wrap">
                  <label className="au-check" htmlFor="au-reg-terms">
                    <input
                      id="au-reg-terms"
                      name="terms"
                      type="checkbox"
                      checked={registerForm.terms}
                      onChange={handleRegisterChange}
                      aria-invalid={Boolean(regErrors.terms)}
                      aria-describedby={regErrors.terms ? "au-reg-terms-err" : undefined}
                      required
                    />
                    <span>
                      I agree to the <a href="/terms">Terms</a> &amp;{" "}
                      <a href="/privacy">Privacy Policy</a>
                    </span>
                  </label>
                  {regErrors.terms && (
                    <p className="au-error" id="au-reg-terms-err" role="alert">
                      {regErrors.terms}
                    </p>
                  )}
                </div>

                {regServerError && (
                  <p className="au-error au-error--box" role="alert">
                    {regServerError}
                  </p>
                )}

                <button className="au-submit" type="submit" disabled={regSubmitting}>
                  <span>{regSubmitting ? "Creating account..." : "Create account"}</span>
                  {regSubmitting ? <span className="au-spinner" aria-hidden="true" /> : <ArrowIcon size={16} />}
                </button>

                <div className="au-divider" aria-hidden="true">
                  <span />
                  <em>or</em>
                  <span />
                </div>

                <button type="button" className="au-google" onClick={handleGooglePlaceholder}>
                  <GoogleIcon />
                  <span>Sign up with Google</span>
                </button>

                {googleNotice && isRegister && (
                  <p className="au-info" role="status">
                    {googleNotice}
                  </p>
                )}

                <p className="au-switch">
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="au-switch-btn"
                    onClick={() => switchMode("login")}
                    disabled={isAnimating}
                  >
                    Sign in
                  </button>
                </p>
              </form>
            </div>

            {/* LOGIN FORM */}
            <div
              className={`au-form-slot${!isRegister ? " is-active" : ""}`}
              aria-hidden={isRegister}
              inert={isRegister}
            >
              <form className="au-form" onSubmit={handleLoginSubmit} noValidate>
                <p className="au-eyebrow">
                  <DiamondWeave size={14} />
                  <span>Welcome back</span>
                </p>
                {!isRegister ? (
                  <h1 className="au-title">Sign in</h1>
                ) : (
                  <h2 className="au-title" aria-hidden="true">Sign in</h2>
                )}
                <p className="au-sub">Enter your details to access your account.</p>

                {regSuccessNotice && (
                  <p className="au-success" role="status">
                    {regSuccessNotice}
                  </p>
                )}

                <div className="au-field">
                  <label htmlFor="au-login-email">Email address</label>
                  <div className={`au-input${loginFieldErrors.email ? " has-error" : ""}`}>
                    <MailIcon className="au-lead" size={16} />
                    <input
                      ref={loginEmailRef}
                      id="au-login-email"
                      name="email"
                      type="email"
                      placeholder="name@example.com"
                      autoComplete="email"
                      value={loginForm.email}
                      onChange={handleLoginChange}
                      aria-invalid={Boolean(loginFieldErrors.email)}
                      aria-describedby={loginFieldErrors.email ? "au-login-email-err" : undefined}
                      required
                    />
                  </div>
                  {loginFieldErrors.email && (
                    <p className="au-error" id="au-login-email-err" role="alert">
                      {loginFieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="au-field">
                  <label htmlFor="au-login-password">Password</label>
                  <div className={`au-input${loginFieldErrors.password ? " has-error" : ""}`}>
                    <LockIcon className="au-lead" size={16} />
                    <input
                      id="au-login-password"
                      name="password"
                      type={showLoginPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      value={loginForm.password}
                      onChange={handleLoginChange}
                      aria-invalid={Boolean(loginFieldErrors.password)}
                      aria-describedby={loginFieldErrors.password ? "au-login-password-err" : undefined}
                      required
                    />
                    <button
                      type="button"
                      className="au-eye"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={showLoginPassword ? "Hide password" : "Show password"}
                      aria-pressed={showLoginPassword}
                    >
                      {showLoginPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                    </button>
                  </div>
                  {loginFieldErrors.password && (
                    <p className="au-error" id="au-login-password-err" role="alert">
                      {loginFieldErrors.password}
                    </p>
                  )}
                </div>

                <div className="au-row-between">
                  <label className="au-check" htmlFor="au-login-remember">
                    <input
                      id="au-login-remember"
                      name="remember"
                      type="checkbox"
                      checked={loginForm.remember}
                      onChange={handleLoginChange}
                    />
                    <span>Remember me</span>
                  </label>
                  <a className="au-forgot" href="/forgot-password">
                    Forgot password?
                  </a>
                </div>

                {loginServerError && (
                  <p className="au-error au-error--box" role="alert">
                    {loginServerError}
                  </p>
                )}

                <button className="au-submit" type="submit" disabled={loginSubmitting}>
                  <span>{loginSubmitting ? "Signing you in..." : "Sign in"}</span>
                  {loginSubmitting ? <span className="au-spinner" aria-hidden="true" /> : <ArrowIcon size={16} />}
                </button>

                <div className="au-divider" aria-hidden="true">
                  <span />
                  <em>or</em>
                  <span />
                </div>

                <button type="button" className="au-google" onClick={handleGooglePlaceholder}>
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </button>

                {googleNotice && !isRegister && (
                  <p className="au-info" role="status">
                    {googleNotice}
                  </p>
                )}

                <p className="au-switch">
                  New here?{" "}
                  <button
                    type="button"
                    className="au-switch-btn"
                    onClick={() => switchMode("register")}
                    disabled={isAnimating}
                  >
                    Create account
                  </button>
                </p>
              </form>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
