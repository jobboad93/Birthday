import { motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { EASE, DUR } from "../lib/motion";
import HeartMark from "../components/HeartMark";
import FloatingHearts from "../components/FloatingHearts";

// Main page background: "velvet" | "twilight" | "sunset" | "aurora"
const PAGE_BG = "velvet";

// Letter card style: "glass" | "rose" | "plum"
const CARD_THEME = "glass";

const PAGE_BACKGROUNDS = {
  velvet: {
    base: "radial-gradient(120% 90% at 50% 0%, #3a1632 0%, #200d21 48%, #100814 100%)",
    orb1: "rgba(232, 118, 152, 0.28)",
    orb2: "rgba(245, 185, 74, 0.20)",
    orb3: "rgba(154, 78, 158, 0.24)",
  },
  twilight: {
    base: "radial-gradient(120% 90% at 50% 0%, #281b45 0%, #14112b 52%, #0a0918 100%)",
    orb1: "rgba(167, 139, 250, 0.26)",
    orb2: "rgba(244, 166, 184, 0.22)",
    orb3: "rgba(245, 185, 74, 0.14)",
  },
  sunset: {
    base: "linear-gradient(180deg, #1b0f26 0%, #381834 48%, #592638 82%, #2b1224 100%)",
    orb1: "rgba(255, 154, 139, 0.28)",
    orb2: "rgba(245, 185, 74, 0.22)",
    orb3: "rgba(218, 102, 148, 0.24)",
  },
  aurora: {
    base: "radial-gradient(110% 85% at 15% 10%, #261430 0%, #140f24 50%, #0d1221 100%)",
    orb1: "rgba(244, 114, 182, 0.24)",
    orb2: "rgba(251, 191, 36, 0.18)",
    orb3: "rgba(129, 140, 248, 0.22)",
  },
};

const CARD_THEMES = {
  glass: {
    background:
      "linear-gradient(145deg, rgba(44, 18, 38, 0.62) 0%, rgba(26, 12, 26, 0.68) 100%)",
    border: "1px solid rgba(255, 224, 232, 0.20)",
    borderTop: "1px solid rgba(255, 240, 224, 0.36)",
    innerFrame: "border-gold/25",
    shadow:
      "0 28px 72px rgba(0, 0, 0, 0.50), inset 0 1px 0 rgba(255, 244, 236, 0.20)",
    blur: "blur(20px) saturate(150%)",
  },
  rose: {
    background:
      "radial-gradient(circle at 12% 10%, rgba(252, 217, 140, 0.14) 0%, transparent 45%), " +
      "linear-gradient(145deg, rgba(114, 52, 80, 0.86) 0%, rgba(74, 32, 54, 0.90) 55%, rgba(48, 20, 38, 0.94) 100%)",
    border: "1px solid rgba(245, 185, 74, 0.32)",
    borderTop: "1px solid rgba(255, 232, 210, 0.42)",
    innerFrame: "border-gold/30",
    shadow:
      "0 28px 70px rgba(0, 0, 0, 0.52), 0 0 42px rgba(244, 166, 184, 0.15), inset 0 1px 0 rgba(255, 240, 224, 0.18)",
    blur: "blur(14px) saturate(140%)",
  },
  plum: {
    background:
      "linear-gradient(150deg, rgba(46, 22, 42, 0.88) 0%, rgba(28, 14, 28, 0.92) 100%)",
    border: "1px solid rgba(245, 185, 74, 0.28)",
    borderTop: "1px solid rgba(252, 217, 140, 0.36)",
    innerFrame: "border-gold/20",
    shadow:
      "0 28px 70px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 240, 224, 0.12)",
    blur: "blur(16px)",
  },
};

const STARS = [
  { top: "8%", left: "10%", size: 2, delay: 0.2 },
  { top: "14%", left: "82%", size: 2.5, delay: 1.1 },
  { top: "22%", left: "24%", size: 1.5, delay: 2.0 },
  { top: "18%", left: "64%", size: 2, delay: 0.6 },
  { top: "32%", left: "6%", size: 2.5, delay: 1.6 },
  { top: "38%", left: "92%", size: 2, delay: 0.9 },
  { top: "48%", left: "14%", size: 1.5, delay: 2.4 },
  { top: "54%", left: "88%", size: 2.5, delay: 0.4 },
  { top: "68%", left: "8%", size: 2, delay: 1.8 },
  { top: "74%", left: "94%", size: 1.5, delay: 1.2 },
  { top: "82%", left: "20%", size: 2.5, delay: 0.7 },
  { top: "88%", left: "78%", size: 2, delay: 2.2 },
  { top: "12%", left: "44%", size: 1.5, delay: 1.5 },
  { top: "90%", left: "48%", size: 2, delay: 0.3 },
  { top: "28%", left: "90%", size: 1.5, delay: 2.6 },
  { top: "64%", left: "18%", size: 1.5, delay: 1.0 },
];

const PARAGRAPHS = [
  "Note aa? Em cheppanu Sahiluu... neekosam cheppalante ee chinna place assalu saripothundha? Enni ani cheppanu? 🫠 Parichayam ayindhi chaala normal gaane, kani intha fast ga naaku intha close aypoyav — asalu ela aypoyav? 🤭 January lo normal ga start ayina mana conversation, eeroju venakki tirigi chuskunte almost one year ayipoyindhi. Naa normal days ni kuda special and happy days ga marchesav. ✨",
  "Chala sarlu nenu neeku kopam teppincha... neeku nachani panulu chesa.. konnisarlu naa limits daati kuda matlada..🥺 Kani kopam unna kuda konni rojulu tarvatha nannu kshaminchi, malli naatho matladav. Nijam cheppalante, nuvvu kopam ga unnappudu chaala baguntav, kani aa face lo eppudu navvu matrame undali, cutie.. 😊",
  "Nuvvu naatho eppatiki undipovali anedhi naa korika, but nuvvu untavo ledho naaku teliyadhu... Kani nuvvu naatho unna anni rojullo, prathi moment ni happy ga, gurthundipoye memory ga undali anukuntunna. 🤍",
  "Happy Birthday, my favourite cute dheyyam ❤️👻. Ee kotha year lo nuvvu anukunna prathi kala nijam avvali, nee life lo eppudu manchi jaragali, and nuvvu eppudu ilage navvuthu happy ga undali ani korukuntunna. Once again, Happy Birthday Sahithi! 🥂✨",
];

export default function Note() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const pageBg = PAGE_BACKGROUNDS[PAGE_BG] || PAGE_BACKGROUNDS.velvet;
  const card = CARD_THEMES[CARD_THEME] || CARD_THEMES.glass;

  return (
    <div className="relative isolate flex min-h-[calc(100dvh-4rem)] w-full flex-col overflow-hidden px-5 sm:px-8 py-8 sm:py-12">
      {/* Main atmospheric background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        style={{ background: pageBg.base }}
      >
        {/* Slow-drifting aurora light pools */}
        <motion.div
          animate={
            reduce
              ? undefined
              : {
                  x: [0, 38, -18, 0],
                  y: [0, 26, -12, 0],
                  scale: [1, 1.12, 0.96, 1],
                }
          }
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-24 -top-24 h-[28rem] w-[28rem] sm:h-[36rem] sm:w-[36rem] rounded-full blur-[100px]"
          style={{ background: pageBg.orb1 }}
        />
        <motion.div
          animate={
            reduce
              ? undefined
              : {
                  x: [0, -34, 20, 0],
                  y: [0, -24, 18, 0],
                  scale: [1.05, 0.95, 1.08, 1.05],
                }
          }
          transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-24 top-1/4 h-[26rem] w-[26rem] sm:h-[34rem] sm:w-[34rem] rounded-full blur-[110px]"
          style={{ background: pageBg.orb2 }}
        />
        <motion.div
          animate={
            reduce
              ? undefined
              : {
                  x: [0, 24, -28, 0],
                  y: [0, -20, 14, 0],
                  scale: [0.96, 1.08, 1, 0.96],
                }
          }
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-28 left-1/3 h-[26rem] w-[26rem] sm:h-[36rem] sm:w-[36rem] rounded-full blur-[115px]"
          style={{ background: pageBg.orb3 }}
        />

        {/* Twinkling starlight dots */}
        {STARS.map((star, idx) => (
          <motion.span
            key={idx}
            className="absolute rounded-full bg-[#FFF4E0]"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              boxShadow: "0 0 8px rgba(255, 240, 210, 0.65)",
            }}
            animate={
              reduce
                ? { opacity: 0.45 }
                : { opacity: [0.2, 0.85, 0.2], scale: [0.85, 1.25, 0.85] }
            }
            transition={{
              duration: 3.6 + (idx % 3) * 0.8,
              repeat: reduce ? 0 : Infinity,
              delay: star.delay,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Soft edge vignette for depth */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 42%, rgba(8, 3, 12, 0.55) 100%)",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DUR.med, ease: EASE }}
        className="relative z-10 m-auto w-full max-w-md sm:max-w-xl md:max-w-2xl lg:max-w-3xl space-y-6 sm:space-y-8"
      >
        {/* Header */}
        <div className="text-center space-y-2.5">
          <p className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-medium uppercase tracking-[0.28em] text-gold-soft">
            <HeartMark size={13} className="text-[#F4A6B8]" />
            <span className="animate-shimmer">a small note</span>
            <HeartMark size={13} className="text-[#F4A6B8]" />
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium text-cream tracking-[0.01em] drop-shadow-[0_2px_16px_rgba(244,166,184,0.28)]">
            For you, Sahiluu
          </h1>
        </div>

        {/* Letter card */}
        <div
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-7 sm:p-11 md:p-14 text-[#FFF9F4] space-y-4 sm:space-y-5"
          style={{
            background: card.background,
            border: card.border,
            borderTop: card.borderTop,
            boxShadow: card.shadow,
            backdropFilter: card.blur,
            WebkitBackdropFilter: card.blur,
          }}
        >
          {/* Delicate inner stationery border */}
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-2.5 sm:inset-3.5 rounded-xl sm:rounded-2xl border ${card.innerFrame}`}
          />

          {/* Corner flourishes */}
          <span
            aria-hidden
            className="pointer-events-none absolute left-5 top-4 text-xs text-gold-soft/75"
          >
            ✦
          </span>
          <span
            aria-hidden
            className="pointer-events-none absolute right-5 top-4 text-xs text-gold-soft/75"
          >
            ✦
          </span>
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-4 left-5 text-xs text-gold-soft/55"
          >
            ✦
          </span>
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-4 right-5 text-xs text-gold-soft/55"
          >
            ✦
          </span>

          {PARAGRAPHS.map((p, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.4 + i * 0.35,
                duration: DUR.med,
                ease: EASE,
              }}
              className="relative z-10 font-serif text-[17px] sm:text-lg md:text-[20px] font-medium leading-[1.78] sm:leading-[1.88] tracking-[0.005em] text-[#FFF9F4] antialiased"
              style={{ textShadow: "0 1px 2px rgba(0, 0, 0, 0.30)" }}
            >
              {p}
            </motion.p>
          ))}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.95, duration: DUR.med, ease: EASE }}
            className="relative z-10 flex items-center justify-end gap-2 border-t border-gold/25 pt-4 mt-2"
          >
            <span className="font-serif text-base sm:text-lg font-medium italic text-gold-soft">
              — Just someone who cares
            </span>
            <HeartMark size={15} className="text-[#F4A6B8]" />
          </motion.div>
        </div>

        {/* Closing italic wish */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.25, duration: DUR.slow, ease: EASE }}
          className="text-center font-serif text-base sm:text-lg font-medium italic text-[#FFD6E0]"
        >
          happy birthday. I hope 23 December is as lovely as you are.
        </motion.p>

        {/* Replay button with shimmer + glow */}
        <div className="flex justify-center">
          <motion.button
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.45, duration: DUR.med, ease: EASE }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/")}
            className="relative w-full sm:w-auto sm:min-w-[16rem] cursor-pointer overflow-hidden rounded-full border border-gold/50 bg-gold/10 px-8 py-3.5 text-sm sm:text-base font-semibold tracking-wide text-gold-soft transition-colors hover:bg-gold/20 shadow-[0_0_24px_rgba(245,185,74,0.18)] backdrop-blur-sm"
          >
            <motion.span
              aria-hidden
              initial={{ x: "-120%" }}
              animate={{ x: "140%" }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                repeatDelay: 2,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute inset-y-0 w-1/2 skew-x-[-20deg]"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(252,217,140,0.22), transparent)",
              }}
            />
            <span className="relative z-10">Replay from start ↺</span>
          </motion.button>
        </div>
      </motion.div>

      <FloatingHearts count={5} />
    </div>
  );
}
