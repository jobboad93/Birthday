import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { EASE, DUR } from "../lib/motion";
import HeartMark from "../components/HeartMark";
import FloatingHearts from "../components/FloatingHearts";

const PARAGRAPHS = [
  "",
  "",
  "",
];

export default function Note() {
  const navigate = useNavigate();

  return (
    <div className="care-glow relative flex min-h-[calc(100dvh-4rem)] w-full items-center justify-center overflow-x-hidden px-5 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DUR.med, ease: EASE }}
        className="relative z-10 w-full max-w-md space-y-6"
      >
        {/* Header */}
        <div className="text-center space-y-2">
          <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-gold-soft">
            <HeartMark size={12} className="text-[#F4A6B8]" />
            <span className="animate-shimmer">a small note</span>
            <HeartMark size={12} className="text-[#F4A6B8]" />
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-light text-cream">
            For you Sahithi
          </h1>
        </div>

        {/* Paper letter with warm breathing aura */}
        <div className="relative">
          <motion.div
            aria-hidden
            animate={{ opacity: [0.55, 1, 0.55], scale: [0.98, 1.02, 0.98] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -inset-3 rounded-3xl blur-2xl"
            style={{
              background:
                "radial-gradient(circle, rgba(245,185,74,0.24) 0%, rgba(244,166,184,0.18) 50%, transparent 75%)",
            }}
          />

          <div className="relative rounded-2xl bg-[#FBF6EC] p-6 text-[#2A1C24] shadow-[0_18px_50px_rgba(0,0,0,0.45),0_0_28px_rgba(245,185,74,0.14)] ring-1 ring-[#F4A6B8]/35 space-y-4">
            {/* Subtle decorative top-right corner flourish */}
            <span
              aria-hidden
              className="pointer-events-none absolute right-4 top-3 text-xs text-[#D4A24C]/60"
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
                className="font-serif text-base leading-relaxed text-stone-700"
              >
                {p}
              </motion.p>
            ))}

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.6, duration: DUR.med, ease: EASE }}
              className="flex items-center justify-end gap-2 pt-2"
            >
              <span className="font-serif text-sm italic text-stone-600">
                — [Your Name]
              </span>
              <HeartMark size={14} className="text-[#F4A6B8]" />
            </motion.div>
          </div>
        </div>

        {/* Closing italic wish */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.9, duration: DUR.slow, ease: EASE }}
          className="text-center font-serif text-sm italic text-[#F9C9D4]/90"
        >
          happy birthday. I hope 23 December is as lovely as you are.
        </motion.p>

        {/* Replay button with shimmer + glow */}
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.1, duration: DUR.med, ease: EASE }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate("/")}
          className="relative w-full cursor-pointer overflow-hidden rounded-full border border-gold/40 bg-gold/5 px-6 py-3.5 text-sm font-medium tracking-wide text-gold-soft transition-colors hover:bg-gold/15 shadow-[0_0_24px_rgba(245,185,74,0.16)]"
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
      </motion.div>

      <FloatingHearts count={5} />
    </div>
  );
}
