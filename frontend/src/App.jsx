import { useState, useEffect, useCallback } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Landing from "./pages/Landing";
import Timeline from "./pages/Timeline";
import Cake from "./pages/Cake";
import Memories from "./pages/Memories";
import Note from "./pages/Note";
import { EASE, DUR } from "./lib/motion";
import { BackgroundMusicProvider } from "./lib/BackgroundMusicContext";

const UNLOCK_KEY = "bday_unlocked";

const STEPS = [
  { path: "/", label: "01" },
  { path: "/timeline", label: "02" },
  { path: "/cake", label: "03" },
  { path: "/memories", label: "04" },
  { path: "/note", label: "05" },
];

export default function App() {
  return (
    <BrowserRouter>
      <BackgroundMusicProvider>
        <AppShell />
      </BackgroundMusicProvider>
    </BrowserRouter>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const [landingLit, setLandingLit] = useState(false);
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(UNLOCK_KEY) === "true";
    } catch {
      return false;
    }
  });

  const handleUnlock = useCallback(() => {
    setUnlocked(true);
  }, []);

  // Dark only during Beats 1–3 on Landing; lit on Reveal and all other pages
  const isLit = pathname !== "/" || landingLit;

  return (
    <div className="grain relative min-h-[100dvh] overflow-x-hidden bg-ink text-cream flex flex-col">
      <ScrollToTop />
      <AmbientBackground isLit={isLit} />
      <TopNav unlocked={unlocked} />
      <div className="relative z-10 flex-1 pt-16">
        <AnimatedRoutes
          unlocked={unlocked}
          onUnlock={handleUnlock}
          onLandingLightsChange={setLandingLit}
        />
      </div>
    </div>
  );
}

/* Reset scroll to top on every route change */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function AmbientBackground({ isLit }) {
  return (
    <div
      aria-hidden
      className="care-glow pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Dark base glow */}
      <motion.div
        className="absolute inset-0"
        animate={{ opacity: isLit ? 0 : 1 }}
        transition={{ duration: DUR.slow, ease: EASE }}
        style={{
          background:
            "radial-gradient(55% 45% at 50% 45%, rgba(245,185,74,0.035) 0%, rgba(10,7,11,0.55) 60%, transparent 85%)",
        }}
      />
      {/* Lit backdrop — spans behind TopNav with no seam */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ opacity: isLit ? 1 : 0 }}
        transition={{ duration: DUR.slow, ease: EASE }}
        style={{
          background:
            "radial-gradient(80% 70% at 50% 24%, rgba(245,185,74,0.28) 0%, rgba(244,166,184,0.14) 38%, rgba(18,12,20,0) 74%), " +
            "linear-gradient(180deg, rgba(30,18,26,0.58) 0%, rgba(18,12,20,0) 48%)",
        }}
      />
    </div>
  );
}

function TopNav({ unlocked }) {
  const location = useLocation();
  const navigate = useNavigate();
  const activeIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.path === location.pathname)
  );
  const progress = ((activeIndex + 1) / STEPS.length) * 100;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto max-w-xl px-6 pt-4">
        <nav className="flex items-center justify-center gap-5">
          {STEPS.map((step, i) => {
            const active = i === activeIndex;
            const locked = !unlocked && step.path !== "/";
            return (
              <button
                key={step.path}
                type="button"
                disabled={locked}
                onClick={() => !locked && navigate(step.path)}
                aria-label={`Step ${i + 1}${locked ? " (locked)" : ""}`}
                aria-current={active ? "step" : undefined}
                className={`text-[11px] tracking-[0.25em] transition-colors duration-300 ${
                  locked
                    ? "cursor-not-allowed text-cream-faint/40"
                    : active
                    ? "cursor-pointer text-gold"
                    : "cursor-pointer text-cream-faint hover:text-cream-dim"
                }`}
              >
                {step.label}
              </button>
            );
          })}
        </nav>
        <div className="mt-3 h-px w-full overflow-hidden bg-cream/10">
          <motion.div
            className="h-full bg-gold"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: DUR.med, ease: EASE }}
          />
        </div>
      </div>
    </header>
  );
}

function AnimatedRoutes({ unlocked, onUnlock, onLandingLightsChange }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: DUR.med, ease: EASE }}
      >
        <Routes location={location}>
          <Route
            path="/"
            element={
              <Landing
                unlocked={unlocked}
                onUnlock={onUnlock}
                onLightsChange={onLandingLightsChange}
              />
            }
          />
          <Route
            path="/timeline"
            element={unlocked ? <Timeline /> : <Navigate to="/" replace />}
          />
          <Route
            path="/cake"
            element={unlocked ? <Cake /> : <Navigate to="/" replace />}
          />
          <Route
            path="/memories"
            element={unlocked ? <Memories /> : <Navigate to="/" replace />}
          />
          <Route
            path="/note"
            element={unlocked ? <Note /> : <Navigate to="/" replace />}
          />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}
