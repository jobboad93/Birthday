import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { EASE, DUR, SPRING } from "../lib/motion";
import { useBackgroundMusic } from "../lib/BackgroundMusicContext";
import FloatingHearts from "../components/FloatingHearts";
import HeartMark from "../components/HeartMark";

const INTRO_LINE =
  "Some people make normal days feel a little brighter just by being a part of them. " +
  "You're one of them. I'm really happy I know you — Happy Birthday Madam Garu.";

const NAME = "Sahithi";

// Direct image URL from Google Drive (same as Timeline)
const HER_PHOTO = 
  "https://lh3.googleusercontent.com/d/1wdNSOavc6dpwPUP5ZhSKEHp1g_JXP0Rr";

const UNLOCK_KEY = "bday_unlocked";
const SITE_PASSCODE = (import.meta.env.VITE_SITE_PASSCODE ?? "").trim();

export default function Landing({
  onLightsChange,
  onArrowTransition,
  unlocked: unlockedProp,
  onUnlock,
}) {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const { startThemeMusic } = useBackgroundMusic() || {};
  const [beat, setBeat] = useState("dark");
  const [splitting, setSplitting] = useState(false);
  const [unfolding, setUnfolding] = useState(false);
  const [lighting, setLighting] = useState(false);
  const [localUnlocked, setLocalUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(UNLOCK_KEY) === "true";
    } catch {
      return false;
    }
  });

  const isUnlocked = unlockedProp ?? localUnlocked;
  const lightsOn = beat === "reveal";

  useEffect(() => {
    onLightsChange?.(lightsOn);
  }, [lightsOn, onLightsChange]);

  useEffect(() => {
    if (!splitting) return;
    const t = setTimeout(() => setSplitting(false), 1700);
    return () => clearTimeout(t);
  }, [splitting]);

  useEffect(() => {
    if (!unfolding) return;
    const t = setTimeout(() => setUnfolding(false), 1400);
    return () => clearTimeout(t);
  }, [unfolding]);

  useEffect(() => {
    if (!lighting) return;
    const t = setTimeout(() => setLighting(false), 1250);
    return () => clearTimeout(t);
  }, [lighting]);

  /* ---- Unwrap (Beat 1 → 2): verify passcode, unlock site, split screen ---- */
  const handleUnwrap = useCallback(
    (enteredPassword = "") => {
      if (beat !== "dark") return { ok: true };

      if (!isUnlocked) {
        if (!SITE_PASSCODE) {
          return {
            ok: false,
            error: "Passcode not set in .env (restart dev server).",
          };
        }

        const cleaned = enteredPassword.trim();
        if (!cleaned) {
          return { ok: false, error: "Enter the passcode first." };
        }

        if (cleaned.toLowerCase() !== SITE_PASSCODE.toLowerCase()) {
          return { ok: false, error: "Wrong passcode — try again." };
        }

        try {
          sessionStorage.setItem(UNLOCK_KEY, "true");
        } catch {
          // Ignore storage errors in restricted browsing modes
        }
        setLocalUnlocked(true);
        onUnlock?.();
      }

      if (reduce) {
        setBeat("letter");
        return { ok: true };
      }
      setSplitting(true);
      setBeat("letter");
      return { ok: true };
    },
    [beat, isUnlocked, onUnlock, reduce]
  );

  /* ---- Open letter (Beat 2 → 3): light-unfold screen burst ---- */
  const handleLetterOpen = useCallback(() => {
    if (beat !== "letter") return;
    if (reduce) {
      setBeat("spotlight");
      return;
    }
    setUnfolding(true);
    setBeat("spotlight");
  }, [beat, reduce]);

  /* ---- Turn on lights (Beat 3 → 4): golden illumination flood ---- */
  const handleLightsOn = useCallback(() => {
    if (beat !== "spotlight") return;
    startThemeMusic?.();
    if (reduce) {
      setBeat("reveal");
      return;
    }
    setLighting(true);
    setBeat("reveal");
  }, [beat, reduce, startThemeMusic]);

  /* ---- Arrow click (Beat 4 → /timeline): golden forward sweep ---- */
  const handleArrowContinue = useCallback(() => {
    onArrowTransition?.();
    navigate("/timeline");
  }, [onArrowTransition, navigate]);

  return (
    <div className="care-glow relative flex min-h-[calc(100dvh-4rem)] w-full flex-col overflow-x-hidden px-5 py-6 sm:px-6">
      <AnimatePresence mode="wait">
        {beat === "dark" && (
          <DarkRoom
            key="dark"
            reduce={reduce}
            unlocked={isUnlocked}
            onBegin={handleUnwrap}
          />
        )}
        {beat === "letter" && (
          <Letter key="letter" onOpen={handleLetterOpen} />
        )}
        {beat === "spotlight" && (
          <Spotlight
            key="spotlight"
            reduce={reduce}
            onLights={handleLightsOn}
          />
        )}
        {beat === "reveal" && (
          <Reveal
            key="reveal"
            onContinue={handleArrowContinue}
            reduce={reduce}
          />
        )}
      </AnimatePresence>

      {/* Full-screen gift-wrap split overlay (Beat 1 → 2) */}
      {splitting && !reduce && <ScreenSplit />}

      {/* Full-screen light-unfold overlay (Beat 2 → 3) */}
      {unfolding && !reduce && <LetterUnfold />}

      {/* Full-screen golden illumination overlay (Beat 3 → 4) */}
      {lighting && !reduce && <LightsIgnite />}
    </div>
  );
}

/* ---------------- Beat 1: Dark room ---------------- */

const TITLE_WORDS = ["A", "Little", "Something", "For", "You", "Sahiluuu..."];

function DarkRoom({ onBegin, reduce, unlocked }) {
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const shakeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const triggerShake = () => {
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    setShake(false);
    requestAnimationFrame(() => {
      setShake(true);
      shakeTimerRef.current = setTimeout(() => setShake(false), 450);
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = onBegin(password);
    if (res && !res.ok) {
      setError(res.error);
      triggerShake();
    } else {
      setError("");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.18, ease: EASE } }}
      transition={{ duration: DUR.slow, ease: EASE }}
      className="relative z-10 m-auto flex w-full max-w-xl flex-col items-center text-center space-y-7 px-2 sm:space-y-9 sm:px-4"
    >
      {/* Soft halo behind title */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.8, ease: EASE }}
          className="absolute left-1/2 top-[14vh] h-56 w-56 -translate-x-1/2 rounded-full blur-3xl md:h-72 md:w-72"
          style={{
            background:
              "radial-gradient(circle, rgba(245,185,74,0.09) 0%, rgba(244,166,184,0.06) 45%, transparent 75%)",
          }}
        />
      </div>

      {/* Heart badge */}
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.15, duration: DUR.med, ease: EASE }}
        className="relative"
      >
        <motion.div
          animate={reduce ? {} : { y: [0, -5, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          className="grid h-12 w-12 place-items-center rounded-full border border-blush/40 bg-blush/10 shadow-[0_0_30px_rgba(244,166,184,0.35)] backdrop-blur-sm"
        >
          <HeartMark size={20} className="text-blush" />
        </motion.div>
        {!reduce && (
          <motion.span
            aria-hidden
            animate={{ scale: [1, 1.55], opacity: [0.45, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 rounded-full border border-blush/50"
          />
        )}
      </motion.div>

      {/* Word-by-word animated title */}
      <div className="relative space-y-3">
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light tracking-tight leading-tight">
          <span className="sr-only">A Little Something For You Sahiluuu...</span>
          <span
            aria-hidden
            className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1"
          >
            {TITLE_WORDS.map((word, i) => {
              const isName = word === "Sahiluuu...";
              return (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    delay: 0.45 + i * 0.12,
                    duration: 0.75,
                    ease: EASE,
                  }}
                  className={
                    isName
                      ? "inline-block animate-shimmer font-normal"
                      : "inline-block text-cream/90"
                  }
                >
                  {word}
                </motion.span>
              );
            })}
          </span>
        </h1>

        <motion.div
          aria-hidden
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 1.25, duration: 1.0, ease: EASE }}
          className="mx-auto h-px w-40 sm:w-56 origin-center"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(245,185,74,0.55), rgba(244,166,184,0.55), transparent)",
          }}
        />
      </div>

      {/* Password bar + Gift-wrapped "Unwrap it ✦" button */}
      <form
        onSubmit={handleSubmit}
        className="relative flex w-full flex-col items-center gap-4 pt-1"
      >
        {!unlocked && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              x: shake && !reduce ? [0, -8, 8, -6, 6, -3, 3, 0] : 0,
            }}
            transition={{
              opacity: { delay: 1.32, duration: DUR.med, ease: EASE },
              y: { delay: 1.32, duration: DUR.med, ease: EASE },
              x: { duration: 0.42 },
            }}
            className="w-full max-w-[17.5rem] sm:max-w-[19rem] space-y-2"
          >
            <div className="relative">
              <span
                aria-hidden
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gold-soft/70"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="4" y="11" width="16" height="10" rx="2.5" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
              </span>

              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Enter passcode"
                aria-label="Passcode"
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-full border border-gold/40 bg-black/25 py-3 pl-11 pr-14 text-center text-sm tracking-[0.2em] text-cream placeholder:tracking-normal placeholder:text-cream/40 backdrop-blur-sm outline-none transition focus:border-gold/75 focus:ring-2 focus:ring-gold/25"
              />

              <button
                type="button"
                onClick={() => setShowPass((prev) => !prev)}
                aria-label={showPass ? "Hide passcode" : "Show passcode"}
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[11px] font-medium uppercase tracking-wider text-gold-soft/75 transition hover:text-gold-soft"
              >
                {showPass ? "Hide" : "Show"}
              </button>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.p
                  key={error}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="text-xs font-medium text-[#FFB4C4]"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        <div className="relative flex items-center justify-center pt-1">
          <motion.button
            type="submit"
            aria-label="Unwrap it"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.45, duration: DUR.med, ease: EASE }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            className="group relative inline-flex cursor-pointer select-none items-center justify-center rounded-full text-sm tracking-wide text-gold-soft"
          >
            {/* Left half of pill */}
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 w-1/2 rounded-l-full border border-r-0 border-gold/45 bg-gold/10 backdrop-blur-sm transition-colors duration-200 group-hover:border-gold/70 group-hover:bg-gold/20"
            />
            {/* Right half of pill */}
            <span
              aria-hidden
              className="absolute inset-y-0 right-0 w-1/2 rounded-r-full border border-l-0 border-gold/45 bg-gold/10 backdrop-blur-sm transition-colors duration-200 group-hover:border-gold/70 group-hover:bg-gold/20"
            />

            {/* Vertical ribbon strand */}
            <span
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
              style={{ width: 2, height: "calc(100% + 12px)" }}
            >
              <span
                className="block h-full w-full rounded-full"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(252,217,140,0) 0%, rgba(252,217,140,0.95) 22%, rgba(245,185,74,0.95) 78%, rgba(252,217,140,0) 100%)",
                }}
              />
            </span>

            {/* Diamond ribbon knot */}
            <span
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
            >
              <span className="block h-2.5 w-2.5 rotate-45 rounded-[2px] bg-gold-soft shadow-[0_0_10px_rgba(245,185,74,0.85)] ring-1 ring-[#FFF6DC]/70" />
            </span>

            {/* Inner glow + shimmer sweep */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
            >
              {!reduce && (
                <motion.span
                  animate={{ opacity: [0.15, 0.5, 0.15] }}
                  transition={{
                    duration: 2.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute inset-0 rounded-full shadow-[0_0_24px_rgba(245,185,74,0.4)]"
                />
              )}
              {!reduce && (
                <motion.span
                  initial={{ x: "-120%" }}
                  animate={{ x: "140%" }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    repeatDelay: 1.6,
                    ease: "easeInOut",
                  }}
                  className="absolute inset-y-0 w-1/2 skew-x-[-20deg]"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, rgba(252,217,140,0.25), transparent)",
                  }}
                />
              )}
            </span>

            {/* Label */}
            <span className="relative z-10 inline-flex items-center gap-2 px-8 py-3.5">
              Unwrap it
              <motion.span
                animate={
                  reduce ? {} : { rotate: [0, 16, 0], scale: [1, 1.12, 1] }
                }
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="text-gold"
              >
                ✦
              </motion.span>
            </span>
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}

/* ---------------- Full-screen gift-wrap split (Beat 1 → 2) ---------------- */

const SPLIT_SPARKS = [
  { x: "-30vw", y: "-22vh", s: 16, r: -40, c: "#FCD98C", d: 0 },
  { x: "-42vw", y: "-8vh", s: 20, r: -70, c: "#F5B94A", d: 0.05 },
  { x: "-34vw", y: "12vh", s: 14, r: -30, c: "#F4A6B8", d: 0.02 },
  { x: "-22vw", y: "26vh", s: 12, r: -50, c: "#F7F1E3", d: 0.08 },
  { x: "-48vw", y: "2vh", s: 22, r: -90, c: "#FCD98C", d: 0.1 },
  { x: "-16vw", y: "-30vh", s: 13, r: -20, c: "#F5B94A", d: 0.04 },
  { x: "30vw", y: "-22vh", s: 16, r: 40, c: "#FCD98C", d: 0 },
  { x: "42vw", y: "-8vh", s: 20, r: 70, c: "#F5B94A", d: 0.05 },
  { x: "34vw", y: "12vh", s: 14, r: 30, c: "#F4A6B8", d: 0.02 },
  { x: "22vw", y: "26vh", s: 12, r: 50, c: "#F7F1E3", d: 0.08 },
  { x: "48vw", y: "2vh", s: 22, r: 90, c: "#FCD98C", d: 0.1 },
  { x: "16vw", y: "-30vh", s: 13, r: 20, c: "#F5B94A", d: 0.04 },
];

function ScreenSplit() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
      style={{ perspective: "2200px" }}
    >
      {/* Warm bloom behind the seam */}
      <motion.div
        className="absolute left-1/2 top-1/2 z-10"
        initial={{ opacity: 0.95, scale: 0.3 }}
        animate={{ opacity: 0, scale: 2.4 }}
        transition={{ duration: 1.0, ease: EASE, delay: 0.05 }}
        style={{
          width: 340,
          height: 520,
          marginLeft: -170,
          marginTop: -260,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,246,220,0.95) 0%, rgba(252,217,140,0.55) 42%, transparent 74%)",
          filter: "blur(18px)",
        }}
      />

      {/* LEFT WRAP PANEL */}
      <motion.div
        className="absolute inset-y-0 left-0 z-20 w-1/2"
        style={{ transformStyle: "preserve-3d", transformOrigin: "left center" }}
        initial={{ rotateY: 0, x: "0%", opacity: 1 }}
        animate={{ rotateY: -102, x: "-12%", opacity: [1, 1, 0] }}
        transition={{
          rotateY: { duration: 0.95, ease: EASE, delay: 0.14 },
          x: { duration: 0.95, ease: EASE, delay: 0.14 },
          opacity: { duration: 0.95, delay: 0.14, times: [0, 0.72, 1], ease: EASE },
        }}
      >
        <WrapPanel side="left" />
      </motion.div>

      {/* RIGHT WRAP PANEL */}
      <motion.div
        className="absolute inset-y-0 right-0 z-20 w-1/2"
        style={{ transformStyle: "preserve-3d", transformOrigin: "right center" }}
        initial={{ rotateY: 0, x: "0%", opacity: 1 }}
        animate={{ rotateY: 102, x: "12%", opacity: [1, 1, 0] }}
        transition={{
          rotateY: { duration: 0.95, ease: EASE, delay: 0.14 },
          x: { duration: 0.95, ease: EASE, delay: 0.14 },
          opacity: { duration: 0.95, delay: 0.14, times: [0, 0.72, 1], ease: EASE },
        }}
      >
        <WrapPanel side="right" />
      </motion.div>

      {/* Tearing seam of light down the center */}
      <motion.div
        className="absolute left-1/2 top-0 z-40 w-[4px] -translate-x-1/2 rounded-full"
        initial={{ scaleY: 0, opacity: 1 }}
        animate={{ scaleY: 1, opacity: [1, 1, 0] }}
        transition={{ duration: 0.8, times: [0, 0.4, 1], ease: EASE }}
        style={{
          height: "100%",
          transformOrigin: "center top",
          background: "linear-gradient(180deg, #FFFDF5, #FCD98C 45%, #F5B94A)",
          boxShadow:
            "0 0 26px 6px rgba(252,217,140,0.9), 0 0 90px 26px rgba(245,185,74,0.45)",
        }}
      />

      {/* Shockwave rings */}
      {[0, 0.09].map((d, i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2 z-30 rounded-full border"
          initial={{ scale: 0.15, opacity: 0.65 }}
          animate={{ scale: 2.4 + i * 0.6, opacity: 0 }}
          transition={{ duration: 0.95, ease: EASE, delay: 0.1 + d }}
          style={{
            width: 240,
            height: 380,
            marginLeft: -120,
            marginTop: -190,
            borderColor: "rgba(252,217,140,0.5)",
          }}
        />
      ))}

      {/* Sparkle shards flying out from the seam */}
      {SPLIT_SPARKS.map((p, i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2 z-40"
          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, scale: 1, opacity: 0, rotate: p.r }}
          transition={{ duration: 0.8 + p.d, ease: EASE, delay: 0.08 + p.d * 0.6 }}
        >
          <svg
            width={p.s}
            height={p.s}
            viewBox="0 0 24 24"
            style={{ marginLeft: -p.s / 2, marginTop: -p.s / 2, display: "block" }}
          >
            <path
              d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z"
              fill={p.c}
            />
          </svg>
        </motion.div>
      ))}

      {/* Full-screen warm flash on the tear */}
      <motion.div
        className="absolute inset-0 z-50"
        initial={{ opacity: 0.9 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.55, ease: EASE }}
        style={{
          background:
            "radial-gradient(60% 80% at 50% 50%, rgba(255,247,225,0.95) 0%, rgba(252,217,140,0.6) 38%, rgba(245,185,74,0.2) 62%, transparent 82%)",
        }}
      />
    </div>
  );
}

function WrapPanel({ side }) {
  const isLeft = side === "left";
  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #2c1623 0%, #472136 28%, #5e2b45 52%, #7a3f5a 76%, #8f4d6c 100%)",
        boxShadow: isLeft
          ? "inset -14px 0 44px rgba(0,0,0,0.5), inset 0 0 90px rgba(0,0,0,0.28)"
          : "inset 14px 0 44px rgba(0,0,0,0.5), inset 0 0 90px rgba(0,0,0,0.28)",
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: isLeft
            ? "linear-gradient(115deg, rgba(252,217,140,0.22) 0%, rgba(252,217,140,0.05) 28%, transparent 55%)"
            : "linear-gradient(245deg, rgba(252,217,140,0.22) 0%, rgba(252,217,140,0.05) 28%, transparent 55%)",
        }}
      />

      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, #FCD98C 0px, #FCD98C 1px, transparent 1px, transparent 24px)",
        }}
      />

      <div
        className={`absolute top-4 bottom-4 ${
          isLeft ? "left-4 right-14" : "right-4 left-14"
        } rounded-sm border border-gold/30`}
      />

      <div
        className={`absolute inset-y-0 ${isLeft ? "right-0" : "left-0"} w-14`}
        style={{
          background:
            "linear-gradient(90deg, rgba(245,185,74,0) 0%, rgba(245,185,74,0.55) 25%, rgba(252,217,140,0.95) 50%, rgba(245,185,74,0.55) 75%, rgba(245,185,74,0) 100%)",
        }}
      />

      <div
        className={`absolute inset-y-0 ${isLeft ? "right-0" : "left-0"} w-[3px]`}
        style={{
          background: "linear-gradient(180deg, #FFF6DC, #FCD98C 50%, #F5B94A)",
          boxShadow: "0 0 16px 2px rgba(252,217,140,0.9)",
        }}
      />

      <div
        className="absolute top-1/2 h-10 w-10 rounded-[4px]"
        style={{
          [isLeft ? "right" : "left"]: -20,
          transform: "translateY(-50%) rotate(45deg)",
          background:
            "linear-gradient(135deg, #FFF0C4 0%, #FCD98C 45%, #E5AE44 100%)",
          boxShadow:
            "0 0 26px rgba(245,185,74,0.85), inset 0 0 8px rgba(255,246,220,0.9)",
          border: "1px solid rgba(255,246,220,0.8)",
        }}
      />
    </div>
  );
}

/* ---------------- Full-screen light unfold (Beat 2 → 3) ---------------- */

const LETTER_SPARKS = [
  { x: "-24vw", y: "-26vh", s: 15, r: -40, c: "#FCD98C", d: 0 },
  { x: "24vw", y: "-26vh", s: 15, r: 40, c: "#FCD98C", d: 0 },
  { x: "-42vw", y: "-12vh", s: 18, r: -70, c: "#F5B94A", d: 0.05 },
  { x: "42vw", y: "-12vh", s: 18, r: 70, c: "#F5B94A", d: 0.05 },
  { x: "-46vw", y: "6vh", s: 20, r: -90, c: "#FCD98C", d: 0.1 },
  { x: "46vw", y: "6vh", s: 20, r: 90, c: "#FCD98C", d: 0.1 },
  { x: "-32vw", y: "22vh", s: 14, r: -30, c: "#F4A6B8", d: 0.02 },
  { x: "32vw", y: "22vh", s: 14, r: 30, c: "#F4A6B8", d: 0.02 },
  { x: "-14vw", y: "-30vh", s: 12, r: -20, c: "#F7F1E3", d: 0.04 },
  { x: "14vw", y: "-30vh", s: 12, r: 20, c: "#F7F1E3", d: 0.04 },
  { x: "-18vw", y: "28vh", s: 13, r: -50, c: "#FCD98C", d: 0.08 },
  { x: "18vw", y: "28vh", s: 13, r: 50, c: "#FCD98C", d: 0.08 },
  { x: "0vw", y: "-34vh", s: 16, r: 0, c: "#FCD98C", d: 0.06 },
  { x: "0vw", y: "30vh", s: 14, r: 0, c: "#F4A6B8", d: 0.09 },
];

function LetterUnfold() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
      style={{ perspective: "2000px" }}
    >
      {/* Rising golden flood */}
      <motion.div
        className="absolute inset-0 z-10"
        initial={{ opacity: 0.95, scale: 0.25 }}
        animate={{ opacity: 0, scale: 2.8 }}
        transition={{ duration: 1.15, ease: EASE }}
        style={{
          background:
            "radial-gradient(60% 80% at 50% 50%, rgba(255,247,225,0.95) 0%, rgba(252,217,140,0.55) 40%, rgba(244,166,184,0.25) 62%, transparent 82%)",
        }}
      />

      {/* Radial light rays */}
      {Array.from({ length: 16 }).map((_, i) => {
        const angle = (i / 16) * 360;
        return (
          <div
            key={i}
            className="absolute left-1/2 top-1/2 z-20"
            style={{
              transform: `rotate(${angle}deg)`,
              transformOrigin: "0 0",
            }}
          >
            <motion.div
              className="absolute left-0 top-0 h-[3px] w-[46vw]"
              style={{
                marginTop: -1.5,
                transformOrigin: "0 50%",
                background:
                  "linear-gradient(90deg, rgba(255,246,220,0.95) 0%, rgba(252,217,140,0.6) 40%, transparent 90%)",
                boxShadow: "0 0 12px rgba(252,217,140,0.8)",
              }}
              initial={{ scaleX: 0, opacity: 0.9 }}
              animate={{ scaleX: 1, opacity: 0 }}
              transition={{
                duration: 1.0 + (i % 3) * 0.1,
                ease: EASE,
                delay: 0.05 + (i % 4) * 0.03,
              }}
            />
          </div>
        );
      })}

      {/* Paper pages fanning open */}
      <motion.div
        className="absolute left-1/2 top-1/2 z-30 w-[16rem] h-[12rem] -translate-x-1/2 -translate-y-1/2"
        style={{ transformStyle: "preserve-3d", perspective: "1400px" }}
      >
        <motion.div
          className="absolute inset-y-0 left-0 w-1/2 origin-right rounded-l-lg"
          style={{
            background:
              "linear-gradient(135deg, #FFFDF6 0%, #F8EDD3 60%, #EADCB9 100%)",
            boxShadow:
              "inset -6px 0 18px rgba(0,0,0,0.18), 4px 0 24px rgba(0,0,0,0.35)",
            border: "1px solid rgba(245,185,74,0.35)",
          }}
          initial={{ rotateY: 0, opacity: 1, x: 0 }}
          animate={{ rotateY: 82, opacity: [1, 1, 0], x: "-30%" }}
          transition={{ duration: 1.05, ease: EASE, times: [0, 0.55, 1] }}
        />
        <motion.div
          className="absolute inset-y-0 right-0 w-1/2 origin-left rounded-r-lg"
          style={{
            background:
              "linear-gradient(225deg, #FFFDF6 0%, #F8EDD3 60%, #EADCB9 100%)",
            boxShadow:
              "inset 6px 0 18px rgba(0,0,0,0.18), -4px 0 24px rgba(0,0,0,0.35)",
            border: "1px solid rgba(245,185,74,0.35)",
          }}
          initial={{ rotateY: 0, opacity: 1, x: 0 }}
          animate={{ rotateY: -82, opacity: [1, 1, 0], x: "30%" }}
          transition={{ duration: 1.05, ease: EASE, times: [0, 0.55, 1] }}
        />

        <motion.div
          className="absolute left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-[#FFF6DC]"
          initial={{ opacity: 1, scaleY: 0.4 }}
          animate={{ opacity: 0, scaleY: 1.6 }}
          transition={{ duration: 0.9, ease: EASE }}
          style={{ boxShadow: "0 0 24px 4px rgba(252,217,140,0.95)" }}
        />
      </motion.div>

      {/* Shockwave rings */}
      {[0, 0.1].map((d, i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2 z-30 rounded-full border"
          initial={{ scale: 0.2, opacity: 0.65 }}
          animate={{ scale: 2.4 + i * 0.7, opacity: 0 }}
          transition={{ duration: 1.0, ease: EASE, delay: 0.05 + d }}
          style={{
            width: 260,
            height: 260,
            marginLeft: -130,
            marginTop: -130,
            borderColor: "rgba(252,217,140,0.55)",
          }}
        />
      ))}

      {/* Sparkle shards */}
      {LETTER_SPARKS.map((p, i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2 z-40"
          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, scale: 1, opacity: 0, rotate: p.r }}
          transition={{ duration: 0.9 + p.d, ease: EASE, delay: 0.05 + p.d * 0.5 }}
        >
          <svg
            width={p.s}
            height={p.s}
            viewBox="0 0 24 24"
            style={{ marginLeft: -p.s / 2, marginTop: -p.s / 2, display: "block" }}
          >
            <path
              d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z"
              fill={p.c}
            />
          </svg>
        </motion.div>
      ))}

      {/* Initial bright flash */}
      <motion.div
        className="absolute inset-0 z-50"
        initial={{ opacity: 0.95 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.55, ease: EASE }}
        style={{
          background:
            "radial-gradient(60% 80% at 50% 50%, rgba(255,251,240,0.98) 0%, rgba(252,217,140,0.6) 35%, rgba(244,166,184,0.25) 60%, transparent 82%)",
        }}
      />
    </div>
  );
}

/* ---------------- Full-screen golden illumination (Beat 3 → 4) ---------------- */

const IGNITE_SPARKS = [
  { x: "-32vw", y: "-28vh", s: 18, r: -45, c: "#FFF6DC", d: 0 },
  { x: "32vw", y: "-28vh", s: 18, r: 45, c: "#FFF6DC", d: 0 },
  { x: "-44vw", y: "-10vh", s: 22, r: -80, c: "#FCD98C", d: 0.04 },
  { x: "44vw", y: "-10vh", s: 22, r: 80, c: "#FCD98C", d: 0.04 },
  { x: "-38vw", y: "16vh", s: 16, r: -35, c: "#F5B94A", d: 0.06 },
  { x: "38vw", y: "16vh", s: 16, r: 35, c: "#F5B94A", d: 0.06 },
  { x: "-20vw", y: "-34vh", s: 14, r: -20, c: "#FCD98C", d: 0.03 },
  { x: "20vw", y: "-34vh", s: 14, r: 20, c: "#FCD98C", d: 0.03 },
  { x: "-24vw", y: "30vh", s: 15, r: -60, c: "#F7F1E3", d: 0.08 },
  { x: "24vw", y: "30vh", s: 15, r: 60, c: "#F7F1E3", d: 0.08 },
];

const IGNITE_ORBS = [
  { left: "16%", top: "68%", size: 22, dy: -160, delay: 0.04 },
  { left: "28%", top: "42%", size: 14, dy: -130, delay: 0.08 },
  { left: "42%", top: "74%", size: 26, dy: -190, delay: 0.02 },
  { left: "58%", top: "72%", size: 20, dy: -175, delay: 0.05 },
  { left: "72%", top: "45%", size: 16, dy: -140, delay: 0.07 },
  { left: "84%", top: "66%", size: 24, dy: -165, delay: 0.03 },
  { left: "35%", top: "26%", size: 12, dy: -110, delay: 0.1 },
  { left: "65%", top: "28%", size: 14, dy: -120, delay: 0.09 },
];

function LightsIgnite() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      {/* Overhead chandelier spotlight beam cascading down */}
      <motion.div
        className="absolute inset-x-0 top-0 h-[115vh]"
        initial={{ opacity: 0.95, scaleY: 0.25 }}
        animate={{ opacity: 0, scaleY: 1.05 }}
        transition={{ duration: 1.05, ease: EASE }}
        style={{
          transformOrigin: "50% 0%",
          background:
            "radial-gradient(65% 85% at 50% 0%, rgba(255,250,235,0.95) 0%, rgba(252,217,140,0.62) 38%, rgba(245,185,74,0.22) 68%, transparent 92%)",
        }}
      />

      {/* Expanding golden iris wave illuminating from button center */}
      <motion.div
        className="absolute left-1/2 top-1/2 rounded-full"
        initial={{ scale: 0.12, opacity: 0.98 }}
        animate={{ scale: 4.4, opacity: 0 }}
        transition={{ duration: 0.95, ease: EASE }}
        style={{
          width: 320,
          height: 320,
          marginLeft: -160,
          marginTop: -160,
          background:
            "radial-gradient(circle, rgba(255,252,240,1) 0%, rgba(252,217,140,0.82) 34%, rgba(245,185,74,0.38) 62%, transparent 80%)",
        }}
      />

      {/* Double golden halo rings */}
      {[0, 0.1].map((d, i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2 rounded-full border-2"
          initial={{ scale: 0.15, opacity: 0.85 }}
          animate={{ scale: 2.8 + i * 0.85, opacity: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: d }}
          style={{
            width: 240,
            height: 240,
            marginLeft: -120,
            marginTop: -120,
            borderColor:
              i === 0 ? "rgba(255,246,220,0.85)" : "rgba(245,185,74,0.65)",
            boxShadow: "0 0 24px rgba(245,185,74,0.5)",
          }}
        />
      ))}

      {/* Rising golden bokeh orbs */}
      {IGNITE_ORBS.map((orb, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{
            left: orb.left,
            top: orb.top,
            width: orb.size,
            height: orb.size,
            background:
              "radial-gradient(circle at 35% 35%, rgba(255,252,242,0.9), rgba(252,217,140,0.45) 55%, transparent 80%)",
            boxShadow: "0 0 18px rgba(245,185,74,0.55)",
          }}
          initial={{ y: 0, scale: 0.4, opacity: 0 }}
          animate={{
            y: orb.dy,
            scale: [0.4, 1.15, 0.9],
            opacity: [0, 0.9, 0],
          }}
          transition={{
            duration: 1.05,
            delay: orb.delay,
            ease: EASE,
          }}
        />
      ))}

      {/* Scattering 4-point golden stars */}
      {IGNITE_SPARKS.map((p, i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2"
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, scale: 1.1, opacity: 0, rotate: p.r }}
          transition={{ duration: 0.85 + p.d, ease: EASE, delay: p.d }}
        >
          <svg
            width={p.s}
            height={p.s}
            viewBox="0 0 24 24"
            style={{ marginLeft: -p.s / 2, marginTop: -p.s / 2, display: "block" }}
          >
            <path
              d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z"
              fill={p.c}
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

/* ---------------- Beat 2: Letter ---------------- */

function Letter({ onOpen }) {
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    if (!opening) return;
    const t = setTimeout(onOpen, 700);
    return () => clearTimeout(t);
  }, [opening, onOpen]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, rotate: -3 }}
      animate={{ opacity: 1, y: 0, rotate: -2 }}
      exit={{ opacity: 0, scale: 1.06, transition: { duration: 0.3, ease: EASE } }}
      transition={{ ...SPRING, duration: 0.9 }}
      className="relative z-10 m-auto"
    >
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden"
      >
        <AnimatePresence>
          {opening && (
            <motion.div
              initial={{ opacity: 0, scale: 0.2 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="h-[28rem] w-[28rem] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(252,217,140,0.42) 0%, rgba(244,166,184,0.18) 40%, transparent 70%)",
              }}
            />
          )}
        </AnimatePresence>
      </div>

      <motion.div
        onClick={() => !opening && setOpening(true)}
        className="cursor-pointer select-none"
        animate={opening ? { x: [0, -2, 2, -1, 0] } : {}}
        transition={{ duration: 0.3 }}
      >
        <div
          className="relative mx-auto w-[19rem] max-w-[85vw] h-[12.5rem] rounded-[18px] shadow-2xl"
          style={{
            background:
              "linear-gradient(160deg, #f7f1e3 0%, #efe4cc 55%, #e6d8ba 100%)",
          }}
        >
          <motion.div
            className="absolute inset-x-0 top-0 origin-top"
            style={{ transformStyle: "preserve-3d" }}
            animate={opening ? { rotateX: -170 } : { rotateX: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div
              className="h-[7.2rem] w-full rounded-t-[18px]"
              style={{
                background: "linear-gradient(180deg, #efe4cc, #e2d2ae)",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              }}
            />
          </motion.div>

          <motion.div
            className="absolute left-1/2 top-[7.2rem] -translate-x-1/2 -translate-y-1/2"
            animate={
              opening
                ? { scale: [1, 1.18, 0.9], opacity: 0 }
                : { scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div
              className="grid h-14 w-14 place-items-center rounded-full text-cream shadow-lg"
              style={{
                background:
                  "radial-gradient(circle at 35% 30%, #c0453f, #8e2b27)",
              }}
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6">
                <path
                  d="M12 21s-7.5-4.6-10-9.2C.4 8.3 2.2 5 5.6 5c2 0 3.4 1.1 4.4 2.6C11 6.1 12.4 5 14.4 5 17.8 5 19.6 8.3 18 11.8 15.5 16.4 12 21 12 21z"
                  fill="#F7F1E3"
                />
              </svg>
            </div>
          </motion.div>

          {!opening && (
            <p className="absolute inset-x-0 bottom-4 text-center text-[11px] uppercase tracking-[0.25em] text-[#8a7b5c]">
              Open me
            </p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------------- Beat 3: Spotlight ---------------- */

function Spotlight({ onLights, reduce }) {
  const bubbles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${6 + (i * 88) / 17}%`,
        size: 10 + (i % 4) * 5,
        duration: 7.5 + (i % 5) * 1.8,
        delay: (i % 6) * 0.4,
        startY: i < 8 ? `${-14 - i * 9}vh` : "0vh",
        drift: (i % 2 === 0 ? 1 : -1) * (14 + (i % 3) * 10),
        opacity: 0.35 + (i % 3) * 0.14,
      })),
    []
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2, ease: EASE } }}
      transition={{ duration: DUR.med, ease: EASE }}
      className="relative z-10 m-auto w-full max-w-xl text-center space-y-8 sm:space-y-10"
    >
      {/* Spotlight cone & floating golden light bubbles */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, ease: EASE }}
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 60% at 50% 0%, rgba(252,217,140,0.12) 0%, rgba(244,166,184,0.06) 40%, transparent 70%)",
            filter: "blur(6px)",
          }}
        />
        {!reduce &&
          bubbles.map((b) => (
            <motion.span
              key={b.id}
              className="pointer-events-none absolute rounded-full"
              style={{
                left: b.left,
                bottom: "-32px",
                width: b.size,
                height: b.size,
                border: "1px solid rgba(252, 217, 140, 0.38)",
                background:
                  "radial-gradient(circle at 32% 30%, rgba(255, 250, 235, 0.5) 0%, rgba(252, 217, 140, 0.16) 55%, rgba(245, 185, 74, 0.04) 100%)",
                boxShadow:
                  "0 0 14px rgba(245, 185, 74, 0.24), inset 0 0 6px rgba(255, 246, 220, 0.35)",
              }}
              initial={{ y: b.startY, x: 0, opacity: 0, scale: 0.85 }}
              animate={{
                y: "-108vh",
                x: [0, b.drift, -b.drift * 0.6, 0],
                opacity: [0, b.opacity, b.opacity, 0],
                scale: [0.85, 1.06, 0.95],
              }}
              transition={{
                duration: b.duration,
                delay: b.delay,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: DUR.med, ease: EASE }}
        className="space-y-3"
      >
        <p className="text-[11px] uppercase tracking-[0.3em] text-cream-faint">
          Just a moment
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl font-light text-cream">
          Are you ready?
        </h2>
      </motion.div>

      <div className="relative inline-flex items-center justify-center">
        {/* Soft breathing golden aura behind button */}
        {!reduce && (
          <motion.span
            aria-hidden
            animate={{ scale: [0.96, 1.14, 0.96], opacity: [0.35, 0.72, 0.35] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -inset-2 rounded-full blur-md"
            style={{
              background:
                "radial-gradient(circle, rgba(252,217,140,0.65) 0%, rgba(245,185,74,0.25) 60%, transparent 80%)",
            }}
          />
        )}

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: DUR.med, ease: EASE }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={onLights}
          className="group relative cursor-pointer overflow-hidden rounded-full border-2 border-[#FFF1C2] px-8 py-3.5 text-sm font-semibold tracking-wide text-ink ring-2 ring-[#F5B94A]/85 shadow-[0_0_36px_rgba(245,185,74,0.58),inset_0_1px_1px_rgba(255,255,255,0.85)]"
          style={{
            background:
              "linear-gradient(120deg, #FFE8A3 0%, #FCD98C 45%, #F5B94A 100%)",
          }}
        >
          {/* Continuous diagonal light-sheen sweep */}
          {!reduce && (
            <motion.span
              aria-hidden
              initial={{ x: "-150%" }}
              animate={{ x: "220%" }}
              transition={{
                duration: 2.0,
                repeat: Infinity,
                repeatDelay: 1.2,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute inset-y-0 w-1/2 skew-x-[-24deg]"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(255,255,255,0.72), transparent)",
              }}
            />
          )}

          <span className="relative z-10 inline-flex items-center gap-2">
            Turn on the lights
            <motion.span
              animate={
                reduce
                  ? {}
                  : { rotate: [0, 22, 0], scale: [1, 1.24, 1], opacity: [0.85, 1, 0.85] }
              }
              transition={{ duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
              className="inline-block text-ink"
            >
              ✦
            </motion.span>
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
}

/* ---------------- Beat 4: Reveal ---------------- */

function Reveal({ onContinue, reduce }) {
  const chars = useMemo(() => NAME.split(""), []);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: DUR.med, ease: EASE }}
      className="relative z-10 m-auto w-full max-w-xl flex flex-col items-center text-center space-y-5 sm:space-y-6"
    >
      {/* One-shot light burst */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden"
      >
        <motion.div
          initial={{ opacity: 1, scale: 0.2 }}
          animate={{ opacity: 0, scale: 3 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="h-[30rem] w-[30rem] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(252,217,140,0.75) 0%, rgba(244,166,184,0.3) 45%, transparent 70%)",
          }}
        />
      </div>

      {!reduce && <OverlappedHeartsConfetti />}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: DUR.med, ease: EASE }}
        className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5"
      >
        <span className="text-[11px] sm:text-xs uppercase tracking-[0.3em] text-gold-soft">
          23 · 12
        </span>
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: DUR.med, ease: EASE }}
        className="text-xs sm:text-sm md:text-base uppercase tracking-[0.28em] sm:tracking-[0.34em] text-cream/75"
      >
        Happy Birthday
      </motion.p>

      <h1 className="relative font-serif text-5xl sm:text-7xl font-light tracking-tight leading-none">
        <span className="sr-only">{NAME}</span>
        <SparkleDecor reduce={reduce} />
        <span aria-hidden className="relative inline-block">
          {chars.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.55 + i * 0.06,
                duration: 0.7,
                ease: EASE,
              }}
              className="inline-block animate-shimmer"
            >
              {ch}
            </motion.span>
          ))}
        </span>
      </h1>

      {/* ---- Square framed photo ---- */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.1, duration: DUR.med, ease: EASE }}
        className="relative"
      >
        <motion.div
          aria-hidden
          animate={
            reduce
              ? {}
              : { opacity: [0.65, 1, 0.65], scale: [0.97, 1.04, 0.97] }
          }
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -inset-3 rounded-3xl blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(244,166,184,0.36) 0%, rgba(245,185,74,0.2) 50%, transparent 75%)",
          }}
        />
        <div className="relative h-36 w-36 sm:h-44 sm:w-44 md:h-48 md:w-48 overflow-hidden rounded-2xl border-2 border-gold/55 bg-[#2A1824] shadow-[0_0_38px_rgba(245,185,74,0.38),0_0_24px_rgba(244,166,184,0.25)] flex items-center justify-center">
          {imgFailed ? (
            <div className="flex flex-col items-center justify-center gap-1 text-gold-soft/70">
              <HeartMark size={24} className="text-[#F4A6B8]" />
              <span className="font-serif text-xs italic">Sahithi</span>
            </div>
          ) : (
            <img
              src={HER_PHOTO}
              alt="Sahithi"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
              draggable={false}
              onError={() => setImgFailed(true)}
            />
          )}
        </div>
      </motion.div>

      {/* Star & line divider below the image */}
      <StarDivider reduce={reduce} />

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6, duration: DUR.med, ease: EASE }}
        className="mx-auto max-w-md text-sm sm:text-lg leading-relaxed text-cream-dim"
      >
        {INTRO_LINE}
      </motion.p>

      {/* Animated SVG Arrow Button */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.85, duration: DUR.med, ease: EASE }}
        className="w-full flex justify-center"
      >
        <motion.button
          type="button"
          onClick={onContinue}
          aria-label="Next"
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.94 }}
          className="group relative grid h-14 w-14 cursor-pointer place-items-center rounded-full border border-gold/50 bg-gold/10 text-gold-soft shadow-[0_0_24px_rgba(245,185,74,0.22)] backdrop-blur-sm transition-colors hover:border-gold hover:bg-gold/20"
        >
          {!reduce && (
            <motion.span
              aria-hidden
              animate={{ scale: [1, 1.32], opacity: [0.45, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 rounded-full border border-gold/45"
            />
          )}

          <motion.svg
            viewBox="0 0 28 24"
            className="h-6 w-6 overflow-visible"
            fill="none"
            aria-hidden
            animate={reduce ? {} : { x: [-2, 3, -2] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <motion.path
              d="M4 7L9 12L4 17"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={reduce ? { opacity: 0.45 } : { opacity: [0.2, 0.75, 0.2] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
            <path
              d="M9 12H23M17 6L23 12L17 18"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        </motion.button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.25, duration: DUR.slow, ease: EASE }}
        className="w-full flex items-center justify-center"
      >
        <p className="inline-flex items-center gap-2 font-serif text-sm italic text-blush-soft/80">
          <HeartMark size={12} className="text-blush" />
          You make ordinary days feel a little brighter
        </p>
      </motion.div>

      {!reduce && <FloatingHearts count={6} foreground />}
    </motion.div>
  );
}

/* ---------------- Confetti Blast -> Centered Overlapped Hearts -> Drop Down ---------------- */

const CHIP_COLORS = ["#F5B94A", "#FCD98C", "#F4A6B8", "#F7F1E3", "#E8899E"];

const HEART_CENTER = (() => {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < 360; i++) {
    const t = (i / 360) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
})();

function heartPoint(t, scale) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
  return { x: (x - HEART_CENTER.cx) * scale, y: (y - HEART_CENTER.cy) * scale };
}

function rotatePoint(x, y, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

function easeOutCubic(p) { return 1 - Math.pow(1 - p, 3); }
function easeInOutCubic(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }

function OverlappedHeartsConfetti() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = width / 2;
    const cy = height * 0.46;

    const isMobile = width < 640;
    const heartScale = isMobile
      ? Math.min(4.8, width / 78)
      : Math.min(7.8, width / 140);

    const offsetX = isMobile
      ? Math.max(28, Math.min(40, width * 0.10))
      : Math.max(50, Math.min(70, width * 0.05));

    const offsetY = isMobile ? 4 : 8;
    const blastMaxR = Math.min(width, height) * (isMobile ? 0.36 : 0.40);

    const leftCount = 76;
    const rightCount = 76;
    const innerCount = 28;
    const total = leftCount + rightCount + innerCount;

    const chips = Array.from({ length: total }, (_, idx) => {
      let hx = 0;
      let hy = 0;
      const tilt = 0.15;

      if (idx < leftCount) {
        const t = (idx / leftCount) * Math.PI * 2;
        const p = heartPoint(t, heartScale);
        const r = rotatePoint(p.x, p.y, -tilt);
        hx = cx - offsetX + r.x;
        hy = cy - offsetY + r.y;
      } else if (idx < leftCount + rightCount) {
        const i = idx - leftCount;
        const t = (i / rightCount) * Math.PI * 2;
        const p = heartPoint(t, heartScale);
        const r = rotatePoint(p.x, p.y, tilt);
        hx = cx + offsetX + r.x;
        hy = cy + offsetY + r.y;
      } else {
        const isLeft = idx % 2 === 0;
        const t = Math.random() * Math.PI * 2;
        const fillFactor = 0.25 + Math.random() * 0.55;
        const p = heartPoint(t, heartScale * fillFactor);
        const r = rotatePoint(p.x, p.y, isLeft ? -tilt : tilt);
        hx = cx + (isLeft ? -offsetX : offsetX) + r.x;
        hy = cy + (isLeft ? -offsetY : offsetY) + r.y;
      }

      const blastAngle = (idx / total) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const blastDist = blastMaxR * (0.42 + Math.random() * 0.65);
      const bx = cx + Math.cos(blastAngle) * blastDist;
      const by = cy + Math.sin(blastAngle) * blastDist - 18;

      const dx = hx - bx;
      const dy = hy - by;
      const len = Math.hypot(dx, dy) || 1;
      const arcMag = (Math.random() - 0.5) * 55;
      const perpX = (-dy / len) * arcMag;
      const perpY = (dx / len) * arcMag;

      return {
        bx, by, hx, hy, perpX, perpY,
        color: CHIP_COLORS[idx % CHIP_COLORS.length],
        w: 4.5 + Math.random() * 2.5,
        h: 2.8 + Math.random() * 2,
        angle: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 9,
        flipSpeed: 4 + Math.random() * 6,
        phase: Math.random() * Math.PI * 2,
        dropStart: 2.95 + Math.random() * 0.35,
        vy0: 14 + Math.random() * 38,
        gravity: 340 + Math.random() * 120,
        driftVx: (Math.random() - 0.5) * 38,
        flutterFreq: 2.5 + Math.random() * 3,
      };
    });

    const BLAST_END = 0.55;
    const FORM_END = 1.45;
    let rafId = 0;
    const startTime = performance.now();

    const render = (now) => {
      const t = (now - startTime) / 1000;
      ctx.clearRect(0, 0, width, height);
      let aliveCount = 0;

      for (let i = 0; i < chips.length; i++) {
        const c = chips[i];
        let x = cx;
        let y = cy;
        let alpha = 1;

        if (t < BLAST_END) {
          const p = easeOutCubic(t / BLAST_END);
          x = cx + (c.bx - cx) * p;
          y = cy + (c.by - cy) * p;
          alpha = Math.min(1, t / 0.12);
        } else if (t < FORM_END) {
          const p = easeInOutCubic((t - BLAST_END) / (FORM_END - BLAST_END));
          const arc = Math.sin(p * Math.PI);
          x = c.bx + (c.hx - c.bx) * p + c.perpX * arc;
          y = c.by + (c.hy - c.by) * p + c.perpY * arc;
        } else if (t < c.dropStart) {
          x = c.hx + Math.sin(t * 2.8 + c.phase) * 1.2;
          y = c.hy + Math.cos(t * 2.4 + c.phase) * 1.2;
        } else {
          const dt = t - c.dropStart;
          const holdX = c.hx + Math.sin(c.dropStart * 2.8 + c.phase) * 1.2;
          const holdY = c.hy + Math.cos(c.dropStart * 2.4 + c.phase) * 1.2;
          x = holdX + c.driftVx * dt + Math.sin(dt * c.flutterFreq + c.phase) * 14;
          y = holdY + c.vy0 * dt + 0.5 * c.gravity * dt * dt;

          const fadeStart = height * 0.78;
          if (y > fadeStart) {
            alpha = Math.max(0, 1 - (y - fadeStart) / (height * 0.24));
          }
        }

        if (alpha <= 0.01 || y > height + 30) continue;
        aliveCount++;

        const rot = c.angle + c.spinSpeed * t;
        const flipScaleY = 0.35 + 0.65 * Math.abs(Math.cos(t * c.flipSpeed + c.phase));

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(1, flipScaleY);
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      if (aliveCount > 0 || t < 3.5) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-20 h-[100dvh] w-screen"
      style={{ width: "100vw", height: "100dvh" }}
    />
  );
}

/* ---------------- Decorative SVG bits ---------------- */

function SparkleDecor({ reduce }) {
  const stars = [
    { x: -14, y: -10, size: 18, delay: 0 },
    { x: 104, y: -22, size: 14, delay: 0.8 },
    { x: -22, y: 52, size: 12, delay: 1.4 },
    { x: 108, y: 46, size: 16, delay: 2.0 },
  ];
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      {stars.map((s, i) => (
        <motion.span
          key={i}
          className="absolute"
          style={{
            left: `${50 + s.x}%`,
            top: `${50 + s.y}%`,
            width: s.size,
            height: s.size,
          }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={
            reduce
              ? { opacity: 0.7, scale: 1 }
              : {
                  opacity: [0.2, 0.9, 0.2],
                  scale: [0.8, 1.15, 0.8],
                  rotate: [0, 25, 0],
                }
          }
          transition={{
            duration: 3.2,
            repeat: reduce ? 0 : Infinity,
            delay: s.delay,
            ease: "easeInOut",
          }}
        >
          <svg viewBox="0 0 24 24" className="h-full w-full">
            <path
              d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z"
              fill="#FCD98C"
            />
          </svg>
        </motion.span>
      ))}
    </span>
  );
}

function StarDivider({ reduce }) {
  return (
    <motion.div
      aria-hidden
      initial={{ opacity: 0, scaleX: 0 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={{ delay: 1.35, duration: 0.9, ease: EASE }}
      className="mx-auto flex w-full max-w-[16rem] items-center justify-center gap-3"
    >
      <span
        className="h-px flex-1"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(245,185,74,0.55))",
        }}
      />
      <motion.svg
        viewBox="0 0 24 24"
        className="h-3.5 w-3.5 shrink-0"
        animate={reduce ? {} : { rotate: 360 }}
        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
      >
        <path
          d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z"
          fill="#FCD98C"
        />
      </motion.svg>
      <span
        className="h-px flex-1"
        style={{
          background:
            "linear-gradient(270deg, transparent, rgba(245,185,74,0.55))",
        }}
      />
    </motion.div>
  );
}
