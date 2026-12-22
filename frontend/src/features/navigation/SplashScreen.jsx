import { useEffect, useRef, useState } from "react";
import "./SplashScreen.css";

const INTRO_DURATION_MS = 5200;
const EXIT_DURATION_MS = 680;
const SEEN_KEY = "loco_tns:splash_seen";

function wasSeen() {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

export default function SplashScreen() {
  const [visible, setVisible] = useState(() => !wasSeen());
  const [leaving, setLeaving] = useState(false);
  const splashRef = useRef(null);
  const enterRef = useRef(null);
  const dismissedRef = useRef(false);
  const exitTimerRef = useRef(0);
  const dismissRef = useRef(null);

  const dismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // The splash still works when storage is unavailable.
    }
    setLeaving(true);
    exitTimerRef.current = window.setTimeout(() => setVisible(false), EXIT_DURATION_MS);
  };
  dismissRef.current = dismiss;

  useEffect(() => {
    if (!visible) return undefined;

    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    enterRef.current?.focus({ preventScroll: true });
    const introTimer = window.setTimeout(() => dismissRef.current?.(), INTRO_DURATION_MS);

    return () => {
      window.clearTimeout(introTimer);
      window.clearTimeout(exitTimerRef.current);
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [visible]);

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
      return;
    }
    if (event.key !== "Tab") return;

    const controls = splashRef.current?.querySelectorAll("button");
    if (!controls?.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!visible) return null;

  return (
    <section
      ref={splashRef}
      className={`lt-splash${leaving ? " lt-splash--leaving" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lt-splash-title"
      onKeyDown={handleKeyDown}
    >
      <img className="lt-splash-photo" src="/hero-shoe.png" alt="Black and bronze leather sneaker" />
      <div className="lt-splash-veil" />
      <div className="lt-splash-rail" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className="lt-splash-frame">
        <header className="lt-splash-header">
          <img className="lt-splash-logo" src="/images/loco-logo.png" alt="loco_tns" />
          <span className="lt-splash-edition">TUNISIA / STREET CULTURE</span>
          <button className="lt-splash-skip" type="button" onClick={dismiss}>
            Skip intro
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 10h11M10 5l5 5-5 5" />
            </svg>
          </button>
        </header>

        <main className="lt-splash-copy">
          <p className="lt-splash-kicker"><span /> ROOTED IN TUNISIA</p>
          <h1 id="lt-splash-title">loco_tns</h1>
          <p className="lt-splash-description">
            Heritage in every thread.<br />
            Streetwear without borders.
          </p>
          <button ref={enterRef} className="lt-splash-enter" type="button" onClick={dismiss}>
            Enter the collection
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12h15M13 5l7 7-7 7" />
            </svg>
          </button>
        </main>

        <footer className="lt-splash-footer">
          <span>01 — MADE TO MOVE</span>
          <span className="lt-splash-progress" aria-hidden="true"><i /></span>
          <span>TUNIS / 36°48'N</span>
        </footer>
      </div>
    </section>
  );
}