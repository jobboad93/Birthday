import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";
import { EASE, DUR, SPRING } from "../lib/motion";
import { playBlowAir, playCakeCut, playLittleClaps } from "../lib/sfx";
import FloatingHearts from "../components/FloatingHearts";
import HeartMark from "../components/HeartMark";

const CRUMB_BURST = [
  { dx: -34, dy: -22, r: 2.4, color: "#FCD98C" },
  { dx: 36, dy: -18, r: 2.2, color: "#F4A6B8" },
  { dx: -26, dy: 14, r: 2.0, color: "#F7F1E3" },
  { dx: 28, dy: 18, r: 2.5, color: "#F5B94A" },
  { dx: -16, dy: -34, r: 1.8, color: "#F4A6B8" },
  { dx: 18, dy: -30, r: 2.0, color: "#FCD98C" },
];

export default function Cake() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const [blown, setBlown] = useState(false);
  const [isSliced, setIsSliced] = useState(false);
  const [knifeDown, setKnifeDown] = useState(false);
  const [wishMade, setWishMade] = useState(false);

  /* Step 1: Blow out candles -> air sound + candles turn off + realistic claps */
  const blowCandles = () => {
    if (blown) return;
    setBlown(true);
    playBlowAir();

    setTimeout(() => {
      playLittleClaps();
    }, 340);
  };

  /* Step 2: Slice cake -> gold knife sweep + cake cut sound + realistic claps */
  const cut = () => {
    if (!blown || isSliced || knifeDown) return;
    setKnifeDown(true);

    setTimeout(() => {
      setKnifeDown(false);
      setIsSliced(true);
      playCakeCut();

      setTimeout(() => {
        playLittleClaps();
      }, 140);

      if (!reduce) {
        confetti({
          particleCount: 55,
          spread: 62,
          startVelocity: 28,
          origin: { y: 0.58 },
          colors: ["#F5B94A", "#FCD98C", "#F4A6B8", "#F7F1E3"],
          scalar: 0.8,
          ticks: 135,
        });
      }
    }, 520);
  };

  const handleCakeTap = () => {
    if (!blown) {
      blowCandles();
      return;
    }
    if (!isSliced) {
      cut();
    }
  };

  const makeWish = () => {
    if (wishMade) return;
    setWishMade(true);

    if (!reduce) {
      confetti({
        particleCount: 35,
        spread: 75,
        startVelocity: 22,
        origin: { y: 0.52 },
        colors: ["#FCD98C", "#F5B94A", "#F7F1E3"],
        scalar: 0.7,
        ticks: 120,
      });
    }
  };

  const headingText = wishMade
    ? "Happy Birthday Dheyam 👻"
    : isSliced
    ? "Close your eyes & make a wish"
    : blown
    ? "Now slice the cake ✦"
    : "Make a wish Sahiluu";

  const subText = !blown
    ? "Tap the candles to blow them out"
    : !isSliced
    ? "Tap or swipe down across the cake to slice"
    : wishMade
    ? "I hope every wish you make comes true"
    : "Take a second, then tap below";

  return (
    <div className="care-glow relative flex min-h-[calc(100dvh-4rem)] w-full flex-col overflow-x-hidden px-5 pt-16 pb-8 sm:py-16">
      {/* Lit backdrop */}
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

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DUR.med, ease: EASE }}
        className="relative z-10 w-full max-w-md text-center space-y-6 mt-0 mb-auto sm:m-auto"
      >
        {/* Top Date Pill */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: DUR.med, ease: EASE }}
          className="mx-auto inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-1 shadow-[0_0_20px_rgba(245,185,74,0.18)]"
        >
          <span className="text-[11px] uppercase tracking-[0.3em] text-gold-soft">
            23 · 12
          </span>
        </motion.div>

        {/* Heading & Dynamic Instruction */}
        <div className="space-y-1.5">
          <AnimatePresence mode="wait">
            <motion.h1
              key={
                wishMade
                  ? "wished"
                  : isSliced
                  ? "sliced"
                  : blown
                  ? "blown"
                  : "initial"
              }
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="font-serif text-3xl sm:text-4xl font-light text-cream"
            >
              {headingText}
            </motion.h1>
          </AnimatePresence>

          <p className="text-sm text-cream-dim">{subText}</p>
        </div>

        {/* ---- Interactive 3-Tier Boutique Cake ---- */}
        <div className="relative py-2">
          {/* Warm candlelight / wish aura behind the cake */}
          <motion.div
            aria-hidden
            animate={
              wishMade
                ? { scale: [1, 1.25, 1.1], opacity: [0.35, 0.65, 0.45] }
                : blown
                ? { opacity: 0.22, scale: 0.95 }
                : { opacity: [0.3, 0.44, 0.3], scale: [0.98, 1.03, 0.98] }
            }
            transition={{
              duration: wishMade ? 1.2 : 3.2,
              repeat: wishMade ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-60 w-60 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(252,217,140,0.45) 0%, rgba(244,166,184,0.2) 50%, transparent 75%)",
            }}
          />

          {/* Step 1 Guide: Subtle blow cue above candles */}
          {!blown && !reduce && (
            <motion.div
              aria-hidden
              animate={{ opacity: [0.45, 0.95, 0.45], y: [0, -3, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2"
            >
              <span className="rounded-full border border-gold/35 bg-ink/85 px-2.5 py-0.5 text-[9px] uppercase tracking-[0.22em] text-gold-soft shadow-[0_0_12px_rgba(252,217,140,0.2)]">
                ✦ Blow candles
              </span>
            </motion.div>
          )}

          {/* Step 2 Guide: Subtle pulsing center cut guide after candles are blown */}
          {blown && !isSliced && !knifeDown && !reduce && (
            <motion.div
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.25, 0.75, 0.25] }}
              transition={{ duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute left-1/2 top-5 bottom-6 z-20 w-px -translate-x-1/2 border-l border-dashed border-gold-soft/70 flex flex-col items-center justify-between"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gold-soft shadow-[0_0_8px_#FCD98C]" />
              <span className="rounded-full border border-gold/30 bg-ink/85 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-gold-soft">
                ↓ Cut
              </span>
            </motion.div>
          )}

          {/* Sweeping Gold Knife Blade */}
          <AnimatePresence>
            {knifeDown && (
              <motion.div
                initial={{ y: -24, opacity: 0 }}
                animate={{ y: 155, opacity: [0, 1, 1, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.52, ease: EASE }}
                className="pointer-events-none absolute left-1/2 top-0 z-30 -translate-x-1/2 flex flex-col items-center"
              >
                <div className="h-5 w-1.5 rounded-t-full bg-cream/90" />
                <div
                  className="h-14 w-[3px] rounded-b-full shadow-[0_0_16px_#F5B94A]"
                  style={{
                    background:
                      "linear-gradient(180deg, #F5B94A 0%, #FFF6DC 85%, #FFFFFF 100%)",
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            data-no-click-sfx="true"
            onClick={handleCakeTap}
            onPanEnd={(_, info) => {
              if (blown && !isSliced && info.offset.y > 22) cut();
            }}
            aria-label={
              !blown
                ? "Blow out the candles"
                : isSliced
                ? "Cake sliced"
                : "Slice the cake"
            }
            disabled={isSliced}
            className={`relative mx-auto block w-full max-w-[20.5rem] select-none touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-2xl ${
              isSliced ? "cursor-default" : "cursor-pointer"
            }`}
          >
            <svg
              viewBox="0 16 260 190"
              className="mx-auto w-full overflow-visible"
              aria-hidden
            >
              <defs>
                <linearGradient id="tierTopGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#EADBC0" />
                  <stop offset="35%" stopColor="#FAF3E6" />
                  <stop offset="70%" stopColor="#F4E8D1" />
                  <stop offset="100%" stopColor="#DFCEA9" />
                </linearGradient>

                <linearGradient id="tierMidGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#D98A9C" />
                  <stop offset="35%" stopColor="#F5B8C6" />
                  <stop offset="70%" stopColor="#ECA4B5" />
                  <stop offset="100%" stopColor="#CC7D90" />
                </linearGradient>

                <linearGradient id="tierBotGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#CFA048" />
                  <stop offset="35%" stopColor="#F2D28B" />
                  <stop offset="70%" stopColor="#E6C06E" />
                  <stop offset="100%" stopColor="#C4933B" />
                </linearGradient>

                <linearGradient id="dripBlush" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F7B8C7" />
                  <stop offset="100%" stopColor="#E08A9F" />
                </linearGradient>

                <linearGradient id="dripGold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FDE29C" />
                  <stop offset="100%" stopColor="#E5AE44" />
                </linearGradient>

                <linearGradient id="dripCream" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFDF8" />
                  <stop offset="100%" stopColor="#EAE0C9" />
                </linearGradient>

                <linearGradient id="spongeInterior" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F7F1E3" />
                  <stop offset="16%" stopColor="#F4A6B8" />
                  <stop offset="33%" stopColor="#FCD98C" />
                  <stop offset="50%" stopColor="#F7F1E3" />
                  <stop offset="68%" stopColor="#F4A6B8" />
                  <stop offset="85%" stopColor="#F5B94A" />
                  <stop offset="100%" stopColor="#EFE3C8" />
                </linearGradient>

                <clipPath id="leftClip">
                  <rect x="0" y="0" width="130" height="210" />
                </clipPath>
                <clipPath id="rightClip">
                  <rect x="130" y="0" width="130" height="210" />
                </clipPath>
              </defs>

              {/* Soft shadow beneath cake stand */}
              <ellipse
                cx="130"
                cy="198"
                rx="78"
                ry="4.5"
                fill="rgba(0,0,0,0.45)"
              />

              {/* Layered sponge & cream interior revealed between halves */}
              {isSliced && (
                <motion.g
                  initial={{ opacity: 0, scaleX: 0.2 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                >
                  <rect
                    x="120"
                    y="80"
                    width="20"
                    height="94"
                    rx="2"
                    fill="url(#spongeInterior)"
                  />
                  {[94, 108, 123, 139, 155].map((ly) => (
                    <line
                      key={ly}
                      x1="120"
                      y1={ly}
                      x2="140"
                      y2={ly}
                      stroke="#FFFBF2"
                      strokeWidth="1.6"
                      opacity="0.85"
                    />
                  ))}
                </motion.g>
              )}

              {/* Crumb / Sparkle burst from cut center */}
              {isSliced &&
                !reduce &&
                CRUMB_BURST.map((c, idx) => (
                  <motion.circle
                    key={idx}
                    cx="130"
                    cy="126"
                    r={c.r}
                    fill={c.color}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                    animate={{
                      x: c.dx,
                      y: c.dy,
                      opacity: 0,
                      scale: 0.4,
                    }}
                    transition={{ duration: 0.75, ease: EASE }}
                  />
                ))}

              {/* LEFT HALF */}
              <motion.g
                animate={
                  isSliced ? { x: -20, rotate: -3.2 } : { x: 0, rotate: 0 }
                }
                transition={SPRING}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              >
                <g clipPath="url(#leftClip)">
                  <CakeBody blown={blown} reduce={reduce} />
                </g>
              </motion.g>

              {/* RIGHT HALF */}
              <motion.g
                animate={
                  isSliced ? { x: 20, rotate: 3.2 } : { x: 0, rotate: 0 }
                }
                transition={SPRING}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              >
                <g clipPath="url(#rightClip)">
                  <CakeBody blown={blown} reduce={reduce} />
                </g>
              </motion.g>
            </svg>
          </motion.button>
        </div>

        {/* Post-Slice Actions */}
        <AnimatePresence mode="wait">
          {isSliced && (
            <motion.div
              key={wishMade ? "next-step" : "wish-step"}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: DUR.med, ease: EASE }}
              className="space-y-3"
            >
              {!wishMade ? (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={makeWish}
                  className="relative w-full cursor-pointer overflow-hidden rounded-full px-6 py-3.5 text-sm font-medium tracking-wide text-ink shadow-[0_0_34px_rgba(245,185,74,0.45)] transition-opacity hover:opacity-95 inline-flex items-center justify-center gap-2"
                  style={{
                    background: "linear-gradient(120deg, #FCD98C, #F5B94A)",
                  }}
                >
                  {!reduce && (
                    <motion.span
                      aria-hidden
                      initial={{ x: "-120%" }}
                      animate={{ x: "140%" }}
                      transition={{
                        duration: 2.4,
                        repeat: Infinity,
                        repeatDelay: 1.6,
                        ease: "easeInOut",
                      }}
                      className="pointer-events-none absolute inset-y-0 w-1/2 skew-x-[-20deg]"
                      style={{
                        background:
                          "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)",
                      }}
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    <span>Make a wish</span>
                    <HeartMark size={13} className="text-ink/80" />
                  </span>
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate("/memories")}
                  className="relative w-full cursor-pointer overflow-hidden rounded-full border border-gold/50 bg-gold/10 px-6 py-3.5 text-sm sm:text-base font-medium tracking-wide text-gold-soft transition-colors hover:bg-gold/15 shadow-[0_0_24px_rgba(245,185,74,0.22)]"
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
                  <span className="relative z-10">Memories →</span>
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {!reduce && <FloatingHearts count={4} foreground />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Illustrated 3-Tier Cake Body (split cleanly at x = 130)            */
/* ------------------------------------------------------------------ */

function CakeBody({ blown, reduce }) {
  const candleXs = [88, 114, 146, 172];

  return (
    <g>
      {/* Candles & Flickering Flames / Smoke */}
      {candleXs.map((cx, i) => (
        <g key={i}>
          <rect
            x={cx - 2.2}
            y="54"
            width="4.4"
            height="24"
            rx="2"
            fill="#FAF3E6"
            stroke="#DFCEA9"
            strokeWidth="0.8"
          />
          <line
            x1={cx - 1.8}
            y1="61"
            x2={cx + 1.8}
            y2="64"
            stroke="#F5B94A"
            strokeWidth="1"
          />
          <line
            x1={cx - 1.8}
            y1="69"
            x2={cx + 1.8}
            y2="72"
            stroke="#F5B94A"
            strokeWidth="1"
          />
          <line
            x1={cx}
            y1="51"
            x2={cx}
            y2="54"
            stroke="#5C4D3C"
            strokeWidth="1"
          />

          {!blown ? (
            <g
              className={reduce ? "" : "animate-flicker"}
              style={{ transformOrigin: `${cx}px 51px` }}
            >
              <circle
                cx={cx}
                cy="43"
                r="7.5"
                fill="rgba(252, 217, 140, 0.24)"
              />
              <path
                d={`M ${cx} 35 C ${cx + 4.2} 41, ${cx + 3.6} 48, ${cx} 50 C ${
                  cx - 3.6
                } 48, ${cx - 4.2} 41, ${cx} 35 Z`}
                fill="#FCD98C"
              />
              <path
                d={`M ${cx} 40 C ${cx + 2} 43.5, ${cx + 1.8} 47.5, ${cx} 49 C ${
                  cx - 1.8
                } 47.5, ${cx - 2} 43.5, ${cx} 40 Z`}
                fill="#FFFDF5"
              />
            </g>
          ) : (
            <motion.path
              key={`smoke-${cx}`}
              initial={{ opacity: 0.7, y: 0 }}
              animate={{ opacity: 0, y: -16 }}
              transition={{ duration: 1.0, delay: i * 0.06, ease: EASE }}
              d={`M ${cx} 50 Q ${cx - 4} 44 ${cx} 38 Q ${cx + 4} 32 ${cx} 26`}
              fill="none"
              stroke="rgba(247, 241, 227, 0.4)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          )}
        </g>
      ))}

      {/* ---- TIER 1 (Top: Vanilla Cream + Blush Ganache Drips) ---- */}
      <rect
        x="74"
        y="78"
        width="112"
        height="28"
        rx="6"
        fill="url(#tierTopGrad)"
      />
      <path
        d="M 74 83 Q 74 78 80 78 H 180 Q 186 78 186 83 V 87 C 182 87, 180 94, 177 94 C 174 94, 173 86, 169 86 C 165 86, 163 97, 159 97 C 155 97, 154 86, 150 86 C 146 86, 144 93, 140 93 C 136 93, 134 86, 130 86 C 126 86, 124 93, 120 93 C 116 93, 114 86, 110 86 C 106 86, 105 97, 101 97 C 97 97, 95 86, 91 86 C 87 86, 86 94, 83 94 C 80 94, 78 87, 74 87 Z"
        fill="url(#dripBlush)"
      />

      {/* ---- TIER 2 (Middle: Dusty Rose + Champagne Gold Drips) ---- */}
      <rect
        x="54"
        y="106"
        width="152"
        height="32"
        rx="7"
        fill="url(#tierMidGrad)"
      />
      <path
        d="M 54 111 Q 54 106 61 106 H 199 Q 206 106 206 111 V 115 C 201 115, 199 124, 195 124 C 191 124, 190 114, 185 114 C 180 114, 178 127, 173 127 C 168 127, 167 114, 162 114 C 157 114, 155 122, 150 122 C 145 122, 143 114, 138 114 C 133 114, 132 120, 130 120 C 128 120, 127 114, 122 114 C 117 114, 115 122, 110 122 C 105 122, 103 114, 98 114 C 93 114, 92 127, 87 127 C 82 127, 80 114, 75 114 C 70 114, 69 124, 65 124 C 61 124, 59 115, 54 115 Z"
        fill="url(#dripGold)"
      />
      {[72, 98, 116, 144, 162, 188].map((px) => (
        <circle key={px} cx={px} cy="132" r="1.6" fill="#FFF6DC" opacity="0.85" />
      ))}

      {/* ---- TIER 3 (Bottom: Champagne Gold + Ivory Cream Drips) ---- */}
      <rect
        x="34"
        y="138"
        width="192"
        height="36"
        rx="8"
        fill="url(#tierBotGrad)"
      />
      <path
        d="M 34 144 Q 34 138 42 138 H 218 Q 226 138 226 144 V 148 C 220 148, 218 158, 213 158 C 208 158, 206 147, 200 147 C 194 147, 192 161, 186 161 C 180 161, 178 147, 172 147 C 166 147, 164 156, 158 156 C 152 156, 150 147, 144 147 C 138 147, 135 154, 130 154 C 125 154, 122 147, 116 147 C 110 147, 108 156, 102 156 C 96 156, 94 147, 88 147 C 82 147, 80 161, 74 161 C 68 161, 66 147, 60 147 C 54 147, 52 158, 47 158 C 42 158, 40 148, 34 148 Z"
        fill="url(#dripCream)"
      />
      {Array.from({ length: 24 }, (_, idx) => {
        const bx = 40 + idx * 7.8;
        return (
          <circle
            key={idx}
            cx={bx}
            cy="172.5"
            r="2.1"
            fill="#FAF3E6"
            opacity="0.9"
          />
        );
      })}

      {/* ---- Elegant Pedestal Cake Stand ---- */}
      <rect x="20" y="174" width="220" height="6" rx="3" fill="#2A2333" />
      <line
        x1="24"
        y1="174.6"
        x2="236"
        y2="174.6"
        stroke="#F5B94A"
        strokeWidth="1"
        opacity="0.7"
      />
      <path d="M 116 180 H 144 L 149 193 H 111 Z" fill="#231D2B" />
      <rect x="96" y="193" width="68" height="4" rx="2" fill="#2E2738" />
    </g>
  );
}
