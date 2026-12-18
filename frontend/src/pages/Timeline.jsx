import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import FloatingHearts from "../components/FloatingHearts";
import HeartMark from "../components/HeartMark";

const START_TIMESTAMP = "2026-01-07T22:18:00+05:30";

// Direct image URL from Google Drive
const HER_PHOTO =
  "https://lh3.googleusercontent.com/d/1qWhJ62zYW-lSo1DZYgtXZuUpVgnPgO20";

function computeElapsed(startIso) {
  const diff = Math.max(0, Date.now() - new Date(startIso).getTime());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function Timeline() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [elapsed, setElapsed] = useState(() =>
    computeElapsed(START_TIMESTAMP)
  );
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const id = setInterval(
      () => setElapsed(computeElapsed(START_TIMESTAMP)),
      1000
    );
    return () => clearInterval(id);
  }, []);

  const pad = (n) => String(n).padStart(2, "0");

  return (
    <div className="care-glow relative flex min-h-[calc(100dvh-4rem)] w-full flex-col overflow-x-hidden px-5 py-6">
      {/* Lit backdrop — matches the illuminated birthday reveal screen */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(80% 70% at 50% 30%, rgba(245,185,74,0.28) 0%, rgba(244,166,184,0.15) 35%, rgba(18,12,20,0) 72%), " +
              "linear-gradient(180deg, rgba(30,18,26,0.55) 0%, rgba(18,12,20,0) 45%)",
          }}
        />
      </div>

      <div className="relative z-10 m-auto w-full max-w-md sm:max-w-lg text-center space-y-5 sm:space-y-6">
        {/* Top badge */}
        <div className="relative mx-auto inline-flex items-center gap-2 rounded-full border border-gold/45 bg-gold/12 px-4 py-1.5 sm:px-5 sm:py-2 backdrop-blur-sm shadow-[0_0_24px_rgba(245,185,74,0.22)]">
          {!reduce && (
            <motion.span
              aria-hidden
              animate={{ opacity: [0.25, 0.65, 0.25] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_26px_rgba(244,166,184,0.28)]"
            />
          )}
          <span className="relative z-10 text-gold-soft">✦</span>
          <span className="relative z-10 font-serif text-sm sm:text-base italic text-[#F9C9D4]">
            Your first birthday since we started talking
          </span>
          <span className="relative z-10 text-gold-soft">✦</span>
        </div>

        {/* Heading + Live Timer */}
        <div className="space-y-1 sm:space-y-1.5">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-cream leading-tight">
              Manam matladkovadam start chesi...
            </h1>
          </div>

          {/* Live Timer */}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-center gap-1 sm:gap-1.5 flex-wrap">
              <span className="font-serif text-5xl sm:text-6xl md:text-7xl font-light text-gold tabular-nums leading-none drop-shadow-[0_0_18px_rgba(245,185,74,0.35)]">
                {elapsed.days.toLocaleString()}
              </span>
              <span className="text-sm sm:text-base text-cream-dim font-light">
                {elapsed.days === 1 ? "day" : "days"}
              </span>
              <span className="text-cream-faint mx-0.5">·</span>
              <span className="font-serif text-xl sm:text-2xl text-gold-soft tabular-nums">
                {pad(elapsed.hours)}
              </span>
              <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-cream-dim">
                hrs
              </span>
              <span className="font-serif text-xl sm:text-2xl text-gold-soft tabular-nums">
                {pad(elapsed.minutes)}
              </span>
              <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-cream-dim">
                min
              </span>
              <span className="font-serif text-xl sm:text-2xl text-gold-soft tabular-nums">
                {pad(elapsed.seconds)}
              </span>
              <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-cream-dim">
                sec
              </span>
            </div>

            <p className="flex items-center justify-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-[0.25em] text-cream-dim leading-none">
              <span className="text-gold-soft">✦</span>
              <span>since 7 · 01 · 2026</span>
            </p>
          </div>
        </div>

        {/* Caption — larger on mobile */}
        <p className="font-serif text-lg sm:text-xl md:text-2xl italic leading-snug text-cream/90">
          and Aa roju nundi ippati varaku, prathi roju oka manchi memory la undhi.
        </p>

        {/* Square photo frame with breathing gold + blush aura */}
        <div className="flex justify-center">
          <div className="relative">
            <motion.div
              aria-hidden
              animate={
                reduce
                  ? {}
                  : { opacity: [0.65, 1, 0.65], scale: [0.97, 1.04, 0.97] }
              }
              transition={{
                duration: 3.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute -inset-4 rounded-3xl blur-2xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(244,166,184,0.38) 0%, rgba(245,185,74,0.24) 50%, transparent 75%)",
              }}
            />
            <div className="relative h-44 w-44 sm:h-48 sm:w-48 md:h-56 md:w-56 overflow-hidden rounded-2xl border-2 border-gold/60 bg-[#2A1824] shadow-[0_0_40px_rgba(245,185,74,0.4),0_0_24px_rgba(244,166,184,0.28)] flex items-center justify-center">
              {imgFailed ? (
                <div className="flex flex-col items-center justify-center gap-1 text-gold-soft/70">
                  <HeartMark size={26} className="text-[#F4A6B8]" />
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
          </div>
        </div>

        {/* Wish text below square — bold Happy Birthday cutie 🎉 & larger mobile subtext */}
        <div className="space-y-1.5">
          <p className="inline-flex items-center justify-center gap-2 font-serif text-2xl sm:text-3xl md:text-4xl font-bold italic text-gold-soft">
            <span className="animate-shimmer">Happy Birthday cutie</span>
            <span className="not-italic text-2xl sm:text-3xl" aria-hidden>
              🎉
            </span>
          </p>
          <p className="text-base sm:text-base md:text-lg text-cream/90">
            Wishing you a year as sweet and lovely as you are. 🥂
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate("/cake")}
          className="relative w-full cursor-pointer overflow-hidden rounded-full border border-gold/50 bg-gold/10 px-6 py-3 sm:py-3.5 text-sm sm:text-base font-medium tracking-wide text-gold-soft transition-colors hover:bg-gold/15 shadow-[0_0_24px_rgba(245,185,74,0.2)]"
        >
          {!reduce && (
            <motion.span
              aria-hidden
              initial={{ x: "-120%" }}
              animate={{ x: "140%" }}
              transition={{
                duration: 2.6,
                repeat: Infinity,
                repeatDelay: 1.8,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute inset-y-0 w-1/2 skew-x-[-20deg]"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(252,217,140,0.22), transparent)",
              }}
            />
          )}
          <span className="relative z-10">Let's cut the cake →</span>
        </motion.button>
      </div>

      {!reduce && <FloatingHearts count={4} />}
    </div>
  );
}
