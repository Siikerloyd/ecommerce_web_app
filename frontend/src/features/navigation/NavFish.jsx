import { useEffect, useRef } from "react";

const FISH_VIEWBOX_WIDTH = 373;
const FISH_VIEWBOX_HEIGHT = 259;
const LOGO_VIEWBOX_HEIGHT = 304;
const FISH_HOME_OFFSET_X = 114;
const FISH_HOME_OFFSET_Y = 36;
const MIN_SPEED_PX_PER_SECOND = 42;
const MAX_SPEED_PX_PER_SECOND = 56;
const TAIL_WAG_DEGREES = 14;
const BODY_SWAY_DEGREES = 2;
const TAIL_WAG_PERIOD_MS = 1200;
const HOME_DURATION_MS = 1000;
const REST_MIN_MS = 2000;
const REST_MAX_MS = 3000;
const POP_DURATION_MS = 560;
const CIRCLE_MIN = 1;
const CIRCLE_MAX = 2;
const MID_TURN_DURATION_MS = 1800;
const MID_TURN_WANDER_MIN_MS = 1200;
const MID_TURN_WANDER_MAX_MS = 2200;
const RETURN_SPEED_FACTOR = 0.78;
const RETURN_SLOWDOWN_DISTANCE = 180;
const TURN_DURATION_MS = 2200;
const SPLASH_VOLUME = 0.035;
const LINK_FADE_OPACITY = 0.25;
const OPACITY_EASE_MS = 180;
const BUBBLE_INTERVAL_MIN_MS = 1500;
const BUBBLE_INTERVAL_MAX_MS = 2600;
const BUBBLE_LIFETIME_MS = 2600;
const RIPPLE_INTERVAL_MIN_MS = 3200;
const RIPPLE_INTERVAL_MAX_MS = 5200;
const RIPPLE_LIFETIME_MS = 1400;
const DROPLET_LIFETIME_MS = 760;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const FISH_PATH = "M 12 130 L 128 246 L 235 145 L 337 245 L 360 223 L 265 127 L 360 35 L 341 16 L 237 114 L 135 12 Z M 134 51 L 212 129 L 130 207 L 52 130 Z";
const FISH_EYE_RING = "M 101 129.5 a 29 28 0 1 0 58 0 a 29 28 0 1 0 -58 0 Z M 101 129 a 19 19 0 1 0 38 0 a 19 19 0 1 0 -38 0 Z";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const randomBetween = (min, max) => min + Math.random() * (max - min);
const smoothStep = (value) => value * value * (3 - 2 * value);

export default function NavFish({ navRef, logoRef, toolsRef }) {
  const layerRef = useRef(null);
  const fishRef = useRef(null);
  const bodyRef = useRef(null);
  const tailRef = useRef(null);
  const wakeRef = useRef(null);
  const bubblesRef = useRef(null);
  const ripplesRef = useRef(null);
  const dropletsRef = useRef(null);

  useEffect(() => {
    const layer = layerRef.current;
    const fish = fishRef.current;
    const body = bodyRef.current;
    const tail = tailRef.current;
    const wake = wakeRef.current;
    const nav = navRef.current;
    const logo = logoRef.current;
    const motionPreference = window.matchMedia(REDUCED_MOTION_QUERY);
    let dimensions;
    let occlusionRects = [];
    let x = 0;
    let y = 0;
    let targetY = 0;
    let direction = -1;
    let speed = randomBetween(MIN_SPEED_PX_PER_SECOND, MAX_SPEED_PX_PER_SECOND);
    let yaw = 0;
    let fishOpacity = 1;
    let turning = false;
    let turnStartedAt = 0;
    let turnPurpose = "";
    let nextTurnAt = 0;
    let nextYChangeAt = 0;
    let nextBubbleAt = 0;
    let nextRippleAt = 0;
    let popStartedAt = 0;
    let previousFrameAt = 0;
    let animationFrame = 0;
    let startTimer = 0;
    let startTimerDeadline = 0;
    let pausedTimerRemaining = null;
    let hiddenAt = 0;
    let phase = "home";
    let circlesRemaining = 0;
    let midTurnAt = 0;
    let midTurnBackAt = 0;
    let midTurnState = 0;
    let playedInitialSound = false;
    let running = false;
    let audioContext;
    let resizeObserver;
    const bubbles = [];
    const ripples = [];
    const droplets = [];

    if (!layer || !fish || !nav || !logo) return undefined;

    const clearParticles = () => {
      [...bubbles, ...ripples, ...droplets].forEach(({ node }) => node.remove());
      bubbles.length = 0;
      ripples.length = 0;
      droplets.length = 0;
    };

    const measure = () => {
      const navRect = nav.getBoundingClientRect();
      const logoRect = logo.getBoundingClientRect();
      const previousDimensions = dimensions;
      const oldMinX = dimensions?.minX ?? 0;
      const oldMaxX = dimensions?.maxX ?? navRect.width;
      const scale = logoRect.height / LOGO_VIEWBOX_HEIGHT;
      const height = FISH_VIEWBOX_HEIGHT * scale;
      const width = FISH_VIEWBOX_WIDTH * scale;
      const minX = -width;
      const maxX = navRect.width;
      const minY = 0;
      const maxY = Math.max(minY, navRect.height - height);

      dimensions = {
        width,
        height,
        minX,
        maxX,
        minY,
        maxY,
        homeX: logoRect.left - navRect.left + FISH_HOME_OFFSET_X * scale,
        homeY: logoRect.top - navRect.top + FISH_HOME_OFFSET_Y * scale,
      };
      fish.style.width = `${width}px`;
      fish.style.height = `${height}px`;
      occlusionRects = Array.from(nav.querySelectorAll(".lt-links a, .lt-nav-tools .lt-icon-btn"), (element) => {
        const rect = element.getBoundingClientRect();
        return {
          left: rect.left - navRect.left,
          right: rect.right - navRect.left,
          top: rect.top - navRect.top,
          bottom: rect.bottom - navRect.top,
        };
      });

      if (phase !== "home" && previousDimensions) {
        if (x < oldMinX) x = minX;
        else if (x > oldMaxX) x = maxX;
        else x = minX + ((x - oldMinX) / (oldMaxX - oldMinX)) * (maxX - minX);
        y = clamp(y, minY, maxY);
        targetY = clamp(targetY, minY, maxY);
      } else {
        x = dimensions.homeX;
        y = clamp(dimensions.homeY, minY, maxY);
        targetY = y;
      }
    };

    const makeParticle = (container, className) => {
      const node = document.createElement("span");
      node.className = className;
      container?.appendChild(node);
      return node;
    };

    const spawnRipple = (centerX, centerY, large = false) => {
      if (!ripplesRef.current) return;
      const node = makeParticle(ripplesRef.current, "lt-nav-fish-ripple");
      ripples.push({
        node,
        x: centerX,
        y: centerY,
        startedAt: performance.now(),
        duration: large ? 980 : RIPPLE_LIFETIME_MS,
        size: large ? dimensions.width * 1.15 : dimensions.width * 0.62,
      });
    };

    const spawnDroplets = (centerX, centerY) => {
      if (!dropletsRef.current) return;
      for (let index = 0; index < 6; index += 1) {
        droplets.push({
          node: makeParticle(dropletsRef.current, "lt-nav-fish-droplet"),
          x: centerX + randomBetween(-8, 8),
          y: centerY + randomBetween(-3, 4),
          velocityX: randomBetween(-34, 34),
          velocityY: randomBetween(-86, -34),
          startedAt: performance.now(),
        });
      }
    };

    const playBloop = () => {
      try {
        const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextConstructor) return;
        audioContext ??= new AudioContextConstructor();
        const play = () => {
          if (!audioContext || audioContext.state !== "running") return;
          const oscillator = audioContext.createOscillator();
          const gain = audioContext.createGain();
          const now = audioContext.currentTime;
          oscillator.type = "sine";
          oscillator.frequency.setValueAtTime(430, now);
          oscillator.frequency.exponentialRampToValueAtTime(245, now + 0.14);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(SPLASH_VOLUME, now + 0.018);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
          oscillator.connect(gain);
          gain.connect(audioContext.destination);
          oscillator.start(now);
          oscillator.stop(now + 0.19);
          oscillator.onended = () => {
            oscillator.disconnect();
            gain.disconnect();
          };
        };
        const resume = audioContext.state === "suspended" ? audioContext.resume() : Promise.resolve();
        resume.then(play).catch(() => {});
      } catch {
        // Audio is optional; blocked or unavailable audio must not affect the animation.
      }
    };

    const splash = () => {
      if (motionPreference.matches || !dimensions) return;
      const centerX = dimensions.homeX + dimensions.width / 2;
      const centerY = dimensions.homeY + dimensions.height / 2;
      popStartedAt = performance.now();
      spawnRipple(centerX, centerY, true);
      spawnDroplets(centerX, centerY);
    };

    const updateParticles = (now, deltaSeconds) => {
      for (let index = bubbles.length - 1; index >= 0; index -= 1) {
        const bubble = bubbles[index];
        const age = now - bubble.startedAt;
        const progress = age / BUBBLE_LIFETIME_MS;
        if (progress >= 1) {
          bubble.node.remove();
          bubbles.splice(index, 1);
          continue;
        }
        bubble.node.style.transform = `translate3d(${bubble.x + bubble.drift * progress}px, ${bubble.y - progress * 24}px, 0) scale(${0.7 + progress * 0.55})`;
        bubble.node.style.opacity = `${Math.sin(progress * Math.PI) * 0.72}`;
      }

      for (let index = ripples.length - 1; index >= 0; index -= 1) {
        const ripple = ripples[index];
        const progress = (now - ripple.startedAt) / ripple.duration;
        if (progress >= 1) {
          ripple.node.remove();
          ripples.splice(index, 1);
          continue;
        }
        const scale = 0.28 + progress * 1.2;
        ripple.node.style.width = `${ripple.size}px`;
        ripple.node.style.height = `${ripple.size * 0.42}px`;
        ripple.node.style.transform = `translate3d(${ripple.x - ripple.size / 2}px, ${ripple.y - ripple.size * 0.21}px, 0) scale(${scale})`;
        ripple.node.style.opacity = `${Math.sin(progress * Math.PI) * (ripple.size > dimensions.width ? 0.62 : 0.32)}`;
      }

      for (let index = droplets.length - 1; index >= 0; index -= 1) {
        const droplet = droplets[index];
        const age = now - droplet.startedAt;
        const progress = age / DROPLET_LIFETIME_MS;
        if (progress >= 1) {
          droplet.node.remove();
          droplets.splice(index, 1);
          continue;
        }
        const seconds = age / 1000;
        droplet.node.style.transform = `translate3d(${droplet.x + droplet.velocityX * seconds}px, ${droplet.y + droplet.velocityY * seconds + 88 * seconds * seconds}px, 0) scale(${1 - progress * 0.45})`;
        droplet.node.style.opacity = `${1 - progress}`;
      }

      if (phase !== "home" && now >= nextBubbleAt) {
        const tailFraction = direction > 0 ? 0.36 : 0.64;
        const tailX = x + dimensions.width * tailFraction;
        const offset = direction > 0 ? -8 : 8;
        bubbles.push({
          node: makeParticle(bubblesRef.current, "lt-nav-fish-bubble"),
          x: tailX + offset,
          y: y + dimensions.height * 0.52,
          drift: randomBetween(-8, 8),
          startedAt: now,
        });
        nextBubbleAt = now + randomBetween(BUBBLE_INTERVAL_MIN_MS, BUBBLE_INTERVAL_MAX_MS);
      }

      if (phase !== "home" && now >= nextRippleAt) {
        spawnRipple(x + dimensions.width * 0.5, y + dimensions.height * 0.52);
        nextRippleAt = now + randomBetween(RIPPLE_INTERVAL_MIN_MS, RIPPLE_INTERVAL_MAX_MS);
      }

      const tailFraction = direction > 0 ? 0.36 : 0.64;
      const tailX = x + dimensions.width * tailFraction;
      const wakeX = direction > 0 ? tailX - 37 : tailX + 4;
      const wakePulse = phase === "home" ? 0 : 0.14 + Math.sin(now / 720) * 0.025;
      wake.style.transform = `translate3d(${wakeX}px, ${y + dimensions.height * 0.56}px, 0) rotate(${direction > 0 ? 1 : -1}deg) scaleX(${direction > 0 ? 1 : -1})`;
      wake.style.opacity = `${wakePulse}`;
    };

    const paintFish = (now, deltaSeconds) => {
      const returning = phase === "gather-right" || phase === "return-home";
      const homeDistance = Math.abs(x - (dimensions?.homeX ?? x));
      const wagFactor = phase === "home" ? 0 : returning ? clamp(homeDistance / RETURN_SLOWDOWN_DISTANCE, 0, 1) : 1;
      const wag = Math.sin((now / TAIL_WAG_PERIOD_MS) * Math.PI * 2) * TAIL_WAG_DEGREES * wagFactor;
      tail.setAttribute("transform", `rotate(${wag} 236 130)`);
      body.setAttribute("transform", `rotate(${-Math.sin((now / TAIL_WAG_PERIOD_MS) * Math.PI * 2) * BODY_SWAY_DEGREES * wagFactor} 236 130)`);

      let scale = 1;
      if (popStartedAt) {
        const progress = clamp((now - popStartedAt) / POP_DURATION_MS, 0, 1);
        if (progress < 1) {
          scale = progress < 0.42
            ? 0.62 + smoothStep(progress / 0.42) * 0.58
            : 1.2 - smoothStep((progress - 0.42) / 0.58) * 0.2;
        }
      }
      const facing = direction > 0 ? -1 : 1;
      const tilt = Math.sin(now / 2100) * 1.4 * wagFactor;
      const fishRight = x + dimensions.width;
      const fishBottom = y + dimensions.height;
      const overlapsContent = occlusionRects.some((rect) =>
        x < rect.right && fishRight > rect.left && y < rect.bottom && fishBottom > rect.top,
      );
      const opacityTarget = overlapsContent ? LINK_FADE_OPACITY : 1;
      const opacityEase = 1 - Math.exp(-((deltaSeconds * 1000) / OPACITY_EASE_MS));
      fishOpacity += (opacityTarget - fishOpacity) * opacityEase;
      fish.style.opacity = `${fishOpacity}`;
      fish.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${tilt}deg) rotateY(${yaw}deg) scaleX(${facing}) scale(${scale})`;
    };

    const beginTurn = (now, purpose) => {
      turning = true;
      turnStartedAt = now;
      turnPurpose = purpose;
      yaw = 0;
    };

    const advanceTurn = (now, deltaSeconds) => {
      const duration = turnPurpose.startsWith("mid-") ? MID_TURN_DURATION_MS : TURN_DURATION_MS;
      const progress = clamp((now - turnStartedAt) / duration, 0, 1);
      yaw = smoothStep(progress) * 180;
      x += direction * speed * 0.45 * deltaSeconds;
      if (progress < 1) return;

      turning = false;
      direction *= -1;
      yaw = 0;
      if (turnPurpose === "mid-out") {
        midTurnState = 2;
        midTurnBackAt = now + randomBetween(MID_TURN_WANDER_MIN_MS, MID_TURN_WANDER_MAX_MS);
      } else if (turnPurpose === "mid-back") {
        midTurnState = 3;
      }
      turnPurpose = "";
    };

    const scheduleCycle = (delay) => {
      window.clearTimeout(startTimer);
      if (motionPreference.matches) return;
      startTimerDeadline = performance.now() + delay;
      startTimer = window.setTimeout(() => {
        startTimer = 0;
        if (document.hidden) {
          pausedTimerRemaining = 0;
          return;
        }
        startCycle(false);
      }, delay);
    };

    const planExtraCircleTurn = () => {
      midTurnState = Math.random() < 0.5 ? 1 : 0;
      if (midTurnState === 1) {
        midTurnAt = randomBetween(dimensions.maxX * 0.35, dimensions.maxX * 0.65);
      }
    };

    const enterNextCircle = (now) => {
      circlesRemaining -= 1;
      direction = -1;
      turning = false;
      yaw = 0;
      if (circlesRemaining > 0) {
        phase = "swim";
        planExtraCircleTurn();
      } else {
        phase = "gather-right";
        targetY = dimensions.homeY;
      }
      nextBubbleAt = now + 450;
    };

    const stopLoop = () => {
      running = false;
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      previousFrameAt = 0;
    };

    const showStaticHome = () => {
      window.clearTimeout(startTimer);
      startTimer = 0;
      pausedTimerRemaining = null;
      stopLoop();
      clearParticles();
      phase = "home";
      popStartedAt = 0;
      direction = -1;
      turning = false;
      turnPurpose = "";
      yaw = 0;
      fishOpacity = 1;
      x = dimensions.homeX;
      y = dimensions.homeY;
      targetY = y;
      wake.style.opacity = "0";
      paintFish(performance.now(), 1 / 60);
    };

    const startCycle = (fromClick) => {
      if (phase !== "home" || motionPreference.matches || document.hidden) return;
      window.clearTimeout(startTimer);
      startTimer = 0;
      pausedTimerRemaining = null;
      phase = "pop";
      circlesRemaining = CIRCLE_MIN + Math.floor(Math.random() * (CIRCLE_MAX - CIRCLE_MIN + 1));
      midTurnState = 0;
      direction = -1;
      speed = randomBetween(MIN_SPEED_PX_PER_SECOND, MAX_SPEED_PX_PER_SECOND);
      turning = false;
      turnPurpose = "";
      yaw = 0;
      x = dimensions.homeX;
      y = dimensions.homeY;
      targetY = y;
      fishOpacity = 1;
      const now = performance.now();
      nextYChangeAt = now + randomBetween(3200, 5600);
      nextBubbleAt = now + 650;
      nextRippleAt = now + randomBetween(2800, 4200);
      splash();
      if (fromClick || !playedInitialSound) {
        playBloop();
        playedInitialSound = true;
      }
      if (!running) {
        running = true;
        previousFrameAt = 0;
        animationFrame = window.requestAnimationFrame(tick);
      }
    };

    const settleHome = (now) => {
      phase = "home";
      x = dimensions.homeX;
      y = dimensions.homeY;
      targetY = y;
      direction = -1;
      yaw = 0;
      turning = false;
      turnPurpose = "";
      popStartedAt = 0;
      fishOpacity = 1;
      wake.style.opacity = "0";
      [...bubbles, ...droplets].forEach(({ node }) => node.remove());
      bubbles.length = 0;
      droplets.length = 0;
      spawnRipple(x + dimensions.width / 2, y + dimensions.height / 2);
      scheduleCycle(randomBetween(REST_MIN_MS, REST_MAX_MS));
    };

    const tick = (now) => {
      if (!running || document.hidden) return;
      if (motionPreference.matches) {
        showStaticHome();
        return;
      }
      const deltaSeconds = previousFrameAt ? Math.min((now - previousFrameAt) / 1000, 0.05) : 0;
      previousFrameAt = now;

      if (phase === "swim" || phase === "pop" || phase === "pop-entry" || phase === "swim-entry") {
        if (now >= nextYChangeAt) {
          targetY = randomBetween(dimensions.minY, dimensions.maxY);
          nextYChangeAt = now + randomBetween(3200, 5600);
        }
        y += (targetY - y) * (1 - Math.exp(-deltaSeconds / 2.8));
      } else if (phase === "gather-right" || phase === "return-home") {
        y += (dimensions.homeY - y) * (1 - Math.exp(-deltaSeconds / 2.4));
      }

      if (phase === "pop") {
        x -= speed * deltaSeconds;
        if (x + dimensions.width <= 0) {
          x = dimensions.maxX;
          phase = "pop-entry";
        }
      } else if (phase === "pop-entry" || phase === "swim-entry") {
        x -= speed * deltaSeconds;
        if (x < dimensions.maxX) enterNextCircle(now);
      } else if (phase === "swim") {
        if (midTurnState === 1 && direction < 0 && x <= midTurnAt && !turning) {
          beginTurn(now, "mid-out");
        } else if (midTurnState === 2 && now >= midTurnBackAt && !turning) {
          beginTurn(now, "mid-back");
        }
        if (turning) advanceTurn(now, deltaSeconds);
        else x += direction * speed * deltaSeconds;

        if (direction < 0 && x + dimensions.width <= 0) {
          x = dimensions.maxX;
          direction = -1;
          turning = false;
          yaw = 0;
          phase = "swim-entry";
        }
      } else if (phase === "gather-right") {
        const approachX = clamp(
          dimensions.homeX + dimensions.width * 1.65,
          dimensions.homeX,
          dimensions.maxX,
        );
        const desiredDirection = x > approachX ? -1 : 1;
        if (!turning && direction !== desiredDirection) beginTurn(now, "approach");
        if (turning) advanceTurn(now, deltaSeconds);
        else x += direction * speed * RETURN_SPEED_FACTOR * deltaSeconds;
        if (!turning && direction < 0 && x <= approachX) {
          x = approachX;
          phase = "return-home";
        }
      } else if (phase === "return-home") {
        if (direction !== -1 && !turning) beginTurn(now, "home");
        if (turning) {
          advanceTurn(now, deltaSeconds);
        } else {
          const distance = Math.max(0, x - dimensions.homeX);
          const slowdown = 0.24 + 0.76 * smoothStep(clamp(distance / RETURN_SLOWDOWN_DISTANCE, 0, 1));
          x -= speed * RETURN_SPEED_FACTOR * slowdown * deltaSeconds;
          if (x <= dimensions.homeX) settleHome(now);
        }
      }

      paintFish(now, deltaSeconds);
      updateParticles(now, deltaSeconds);
      if (phase === "home" && bubbles.length === 0 && ripples.length === 0 && droplets.length === 0) {
        stopLoop();
        return;
      }
      animationFrame = window.requestAnimationFrame(tick);
    };

    const onLogoClick = () => {
      if (phase === "home") startCycle(true);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        hiddenAt = performance.now();
        if (startTimer) {
          pausedTimerRemaining = Math.max(0, startTimerDeadline - hiddenAt);
          window.clearTimeout(startTimer);
          startTimer = 0;
        }
        stopLoop();
        return;
      }

      const pausedFor = hiddenAt ? performance.now() - hiddenAt : 0;
      hiddenAt = 0;
      if (pausedFor) {
        if (turnStartedAt) turnStartedAt += pausedFor;
        if (nextYChangeAt) nextYChangeAt += pausedFor;
        if (nextBubbleAt) nextBubbleAt += pausedFor;
        if (nextRippleAt) nextRippleAt += pausedFor;
        if (midTurnBackAt) midTurnBackAt += pausedFor;
        if (popStartedAt) popStartedAt += pausedFor;
        [...bubbles, ...ripples, ...droplets].forEach((particle) => {
          particle.startedAt += pausedFor;
        });
      }
      if (motionPreference.matches) return;
      if (phase === "home") {
        if (pausedTimerRemaining !== null) {
          const remaining = pausedTimerRemaining;
          pausedTimerRemaining = null;
          scheduleCycle(remaining);
        }
      } else if (!running) {
        running = true;
        previousFrameAt = 0;
        animationFrame = window.requestAnimationFrame(tick);
      }
    };

    const onMotionChange = (event) => {
      if (event.matches) {
        showStaticHome();
      } else if (phase === "home") {
        scheduleCycle(HOME_DURATION_MS);
      }
    };

    measure();
    paintFish(performance.now(), 1 / 60);
    logo.addEventListener("click", onLogoClick);
    window.addEventListener("resize", measure);
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(nav);
      resizeObserver.observe(logo);
      if (toolsRef.current) resizeObserver.observe(toolsRef.current);
    }
    motionPreference.addEventListener("change", onMotionChange);
    if (!motionPreference.matches) scheduleCycle(HOME_DURATION_MS);

    return () => {
      window.clearTimeout(startTimer);
      stopLoop();
      logo.removeEventListener("click", onLogoClick);
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionPreference.removeEventListener("change", onMotionChange);
      resizeObserver?.disconnect();
      clearParticles();
      audioContext?.close().catch(() => {});
    };
  }, [navRef, logoRef, toolsRef]);

  return (
    <div className="lt-nav-fish-layer" ref={layerRef} aria-hidden="true">
      <span className="lt-nav-fish-wake" ref={wakeRef} />
      <div className="lt-nav-fish-ripples" ref={ripplesRef} />
      <div className="lt-nav-fish-bubbles" ref={bubblesRef} />
      <div className="lt-nav-fish-droplets" ref={dropletsRef} />
      <svg ref={fishRef} className="lt-nav-fish" viewBox="0 0 373 259" fill="currentColor" role="presentation">
        <defs>
          <clipPath id="lt-nav-fish-body-clip">
            <rect x="0" y="0" width="236" height="259" />
          </clipPath>
          <clipPath id="lt-nav-fish-tail-clip">
            <rect x="236" y="0" width="137" height="259" />
          </clipPath>
          <filter id="lt-fish-water-wobble" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence baseFrequency="0.025" numOctaves="1" seed="4" type="fractalNoise" result="water" />
            <feDisplacementMap in="SourceGraphic" in2="water" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter="url(#lt-fish-water-wobble)">
          <g clipPath="url(#lt-nav-fish-body-clip)">
            <g ref={bodyRef}>
              <path d={FISH_PATH} fillRule="evenodd" />
              <path d={FISH_EYE_RING} fillRule="evenodd" />
              <circle cx="114" cy="123" r="5.5" />
            </g>
          </g>
          <g clipPath="url(#lt-nav-fish-tail-clip)">
            <g ref={tailRef}>
              <path d={FISH_PATH} fillRule="evenodd" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}