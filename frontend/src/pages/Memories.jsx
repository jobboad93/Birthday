import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { EASE, DUR } from "../lib/motion";
import { useBackgroundMusic } from "../lib/BackgroundMusicContext";
import FloatingHearts from "../components/FloatingHearts";
import HeartMark from "../components/HeartMark";

const PHOTO_SLOTS = [
  {
    id: 1,
    src: "/first-story.svg",
    label: "First time I saw you.",
    music: "/music/song1.mp3",
  },
  {
    id: 2,
    src: "https://lh3.googleusercontent.com/d/1BbX1_FEwthNXTvxvo0nAimiZchqpSRRz",
    label: "The pic I'm obsessed with.",
    music: "/music/song2.mp3",
  },
  {
    id: 3,
    src: "https://lh3.googleusercontent.com/d/1UJu1QzfyJg7cmQteGdgTb1xFjMKCoOCv",
    label: "First time I met you.",
    music: "/music/song3.mp3",
  },
  {
    id: 4,
    src: "https://lh3.googleusercontent.com/d/1jRtNcZZeC43YuK9KXMFYieEyoEwUyEO8",
    label: "Second time we met, and I asked for a selfie.",
    music: "/music/song4.mp3",
  },
  {
    id: 5,
    src: "https://lh3.googleusercontent.com/d/1_BTd_qg3bcljGO7yAov162eRWLxJfA4w",
    label: "The pic that finally made me dare to ask you to send it.",
    music: "/music/song5.mp3",
  },
];

const TARGET_VOLUME = 0.72;

function useIsMobile(breakpoint = 640) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [breakpoint]);
  return isMobile;
}

const LAPTOP_IMAGE_WRAP = "w-[19rem] sm:w-[23rem] md:w-[24.5rem] max-w-[82%]";

export default function Memories() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const isMobile = useIsMobile(640);
  const { pauseThemeMusic, resumeThemeMusic } = useBackgroundMusic() || {};

  const [phase, setPhase] = useState("closed");
  const [pageIndex, setPageIndex] = useState(0);
  const [flipping, setFlipping] = useState(null);
  const [muted, setMuted] = useState(false);

  const currentAudioRef = useRef(null);
  const fadeTimersRef = useRef(new Set());
  const fadeInTimerRef = useRef(null);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const resumeThemeRef = useRef(resumeThemeMusic);
  resumeThemeRef.current = resumeThemeMusic;

  const clearAllFadeTimers = useCallback(() => {
    if (fadeInTimerRef.current) {
      clearInterval(fadeInTimerRef.current);
      fadeInTimerRef.current = null;
    }
    fadeTimersRef.current.forEach((id) => clearInterval(id));
    fadeTimersRef.current.clear();
  }, []);

  const fadeOutAndStop = useCallback((audio, durationMs = 380) => {
    if (!audio) return;
    const startVol = audio.volume;
    if (startVol <= 0.01 || audio.paused) {
      audio.pause();
      audio.src = "";
      return;
    }

    const stepMs = 25;
    const steps = Math.max(1, Math.floor(durationMs / stepMs));
    let step = 0;

    const timer = setInterval(() => {
      step += 1;
      const nextVol = Math.max(0, startVol * (1 - step / steps));
      audio.volume = nextVol;
      if (step >= steps) {
        clearInterval(timer);
        fadeTimersRef.current.delete(timer);
        audio.pause();
        audio.src = "";
      }
    }, stepMs);

    fadeTimersRef.current.add(timer);
  }, []);

  const fadeInAudio = useCallback((audio, targetVol, durationMs = 1800) => {
    if (!audio) return;
    if (fadeInTimerRef.current) {
      clearInterval(fadeInTimerRef.current);
      fadeInTimerRef.current = null;
    }

    if (targetVol <= 0) {
      audio.volume = 0;
      return;
    }

    const startVol = audio.volume;
    const stepMs = 25;
    const steps = Math.max(1, Math.floor(durationMs / stepMs));
    let step = 0;

    const timer = setInterval(() => {
      step += 1;
      const linear = Math.min(1, step / steps);
      // Smooth ease-in curve so the song picks up gently from low to high
      const eased = Math.pow(linear, 2.2);
      const nextVol = startVol + (targetVol - startVol) * eased;
      audio.volume = Math.min(targetVol, Math.max(0, nextVol));
      if (step >= steps) {
        clearInterval(timer);
        fadeTimersRef.current.delete(timer);
        if (fadeInTimerRef.current === timer) {
          fadeInTimerRef.current = null;
        }
      }
    }, stepMs);

    fadeInTimerRef.current = timer;
    fadeTimersRef.current.add(timer);
  }, []);

  const playSlotMusic = useCallback(
    (slot) => {
      if (fadeInTimerRef.current) {
        clearInterval(fadeInTimerRef.current);
        fadeInTimerRef.current = null;
      }

      if (currentAudioRef.current) {
        fadeOutAndStop(currentAudioRef.current, 380);
        currentAudioRef.current = null;
      }

      if (!slot?.music) return;

      const audio = new Audio(slot.music);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0;

      currentAudioRef.current = audio;

      audio
        .play()
        .then(() => {
          if (currentAudioRef.current !== audio) return;
          fadeInAudio(audio, mutedRef.current ? 0 : TARGET_VOLUME, 1800);
        })
        .catch(() => {
          // Ignore playback errors if audio file is missing or blocked
        });
    },
    [fadeInAudio, fadeOutAndStop]
  );

  const toggleMute = () => {
    setMuted((prev) => {
      const nextMuted = !prev;
      const activeAudio = currentAudioRef.current;
      if (activeAudio) {
        if (nextMuted) {
          if (fadeInTimerRef.current) {
            clearInterval(fadeInTimerRef.current);
            fadeInTimerRef.current = null;
          }
          activeAudio.volume = 0;
        } else {
          if (activeAudio.paused) {
            activeAudio.play().catch(() => {});
          }
          fadeInAudio(activeAudio, TARGET_VOLUME, 900);
        }
      }
      return nextMuted;
    });
  };

  /* Preload images & clean up audio on unmount */
  useEffect(() => {
    PHOTO_SLOTS.forEach((slot) => {
      const img = new Image();
      img.referrerPolicy = "no-referrer";
      img.src = slot.src;
    });

    return () => {
      clearAllFadeTimers();
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current.src = "";
        currentAudioRef.current = null;
      }
      resumeThemeRef.current?.();
    };
  }, [clearAllFadeTimers]);

  const FLIP_MS = 750;
  const COVER_MS = 850;

  const canGoNext = pageIndex + 1 < PHOTO_SLOTS.length;
  const canGoPrev = pageIndex - 1 >= 0;

  const currentSlot = PHOTO_SLOTS[pageIndex];
  const nextSlot = PHOTO_SLOTS[pageIndex + 1];
  const prevSlot = PHOTO_SLOTS[pageIndex - 1];

  const openBook = () => {
    if (phase !== "closed") return;
    pauseThemeMusic?.();
    setPageIndex(0);
    setPhase("opening");
    playSlotMusic(PHOTO_SLOTS[0]);
    setTimeout(() => setPhase("open"), COVER_MS);
  };

  const handleNext = () => {
    if (flipping) return;
    if (canGoNext) {
      const targetIndex = pageIndex + 1;
      setFlipping("forward");
      playSlotMusic(PHOTO_SLOTS[targetIndex]);
      setTimeout(() => {
        setPageIndex(targetIndex);
        setFlipping(null);
      }, FLIP_MS);
    } else {
      setFlipping("close");
      playSlotMusic(null);
      resumeThemeMusic?.();
      setTimeout(() => {
        setFlipping(null);
        setPhase("closed-done");
      }, FLIP_MS);
    }
  };

  const handlePrev = () => {
    if (flipping || !canGoPrev) return;
    const targetIndex = pageIndex - 1;
    setFlipping("backward");
    playSlotMusic(PHOTO_SLOTS[targetIndex]);
    setTimeout(() => {
      setPageIndex(targetIndex);
      setFlipping(null);
    }, FLIP_MS);
  };

  /* Mobile single-page underlying slot */
  const mobileBaseSlot =
    flipping === "forward"
      ? nextSlot || currentSlot
      : flipping === "backward"
      ? prevSlot || currentSlot
      : flipping === "close"
      ? null
      : currentSlot;

  /* Laptop/desktop layered slots */
  const desktopBaseSlot =
    flipping === "backward" ? prevSlot || currentSlot : currentSlot;

  const desktopPinnedHalfSlot =
    flipping === "backward"
      ? currentSlot
      : flipping === "forward"
      ? nextSlot
      : null;

  return (
    <div className="care-glow relative flex min-h-[calc(100dvh-4rem)] w-full flex-col overflow-x-hidden px-5 py-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DUR.med, ease: EASE }}
        className="relative z-10 m-auto w-full max-w-xl sm:max-w-2xl text-center space-y-5"
      >
        {/* Heading */}
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-gold-soft">
            Little moments
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-light text-cream">
            Memories
          </h1>

          {/* Subtle Music Toggle while book is open */}
          {phase === "open" && (
            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute music" : "Mute music"}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1 text-[11px] uppercase tracking-[0.22em] text-gold-soft backdrop-blur-sm transition-colors hover:border-gold/60 hover:bg-gold/15"
              >
                <span className="flex h-2.5 items-end gap-[2px]" aria-hidden>
                  {[0, 1, 2].map((bar) => (
                    <motion.span
                      key={bar}
                      className="w-[2px] rounded-full bg-gold-soft"
                      animate={
                        muted || reduce
                          ? { height: 3, opacity: 0.45 }
                          : {
                              height: [3, 10, 5, 9, 3],
                              opacity: [0.6, 1, 0.7, 1, 0.6],
                            }
                      }
                      transition={{
                        duration: 1.1,
                        repeat: muted || reduce ? 0 : Infinity,
                        delay: bar * 0.2,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
                </span>
                <span>{muted ? "Sound off" : "Sound on"}</span>
              </button>
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {/* ---------------- CLOSED / OPENING ---------------- */}
          {(phase === "closed" || phase === "opening") && (
            <motion.div
              key="closed"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: DUR.med, ease: EASE }}
              className="flex flex-col items-center gap-5 py-4 sm:py-6"
            >
              <div style={{ perspective: "1800px" }}>
                <button
                  type="button"
                  onClick={openBook}
                  aria-label="Open the book"
                  className={`relative block ${
                    phase === "closed" ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <div className="relative h-80 w-64 rounded-sm">
                    <div
                      className="absolute inset-0 overflow-hidden rounded-sm shadow-2xl"
                      style={{
                        background:
                          "linear-gradient(135deg, #3b1b2c 0%, #2a1220 100%)",
                      }}
                    >
                      <div className="absolute inset-3 rounded-sm border border-gold/30" />
                      <div className="absolute inset-x-4 inset-y-4 overflow-hidden rounded-sm bg-[#FFF8F5] shadow-inner" />

                      <div
                        className={`absolute inset-x-5 inset-y-5 grid gap-2 opacity-90 ${
                          isMobile ? "grid-cols-1" : "grid-cols-2"
                        }`}
                      >
                        <PreviewPage
                          key={PHOTO_SLOTS[0].id}
                          slot={PHOTO_SLOTS[0]}
                        />
                        {!isMobile && (
                          <PreviewPage
                            key={PHOTO_SLOTS[1].id}
                            slot={PHOTO_SLOTS[1]}
                          />
                        )}
                      </div>
                    </div>

                    <motion.div
                      className="absolute inset-0 rounded-sm"
                      style={{
                        transformStyle: "preserve-3d",
                        transformOrigin: "left center",
                      }}
                      initial={{ rotateY: 0 }}
                      animate={{
                        rotateY: phase === "opening" ? -180 : 0,
                      }}
                      transition={{ duration: COVER_MS / 1000, ease: EASE }}
                    >
                      <div
                        className="absolute inset-0 rounded-sm"
                        style={{
                          backfaceVisibility: "hidden",
                          background:
                            "linear-gradient(135deg, #7a3f5a 0%, #5a2b42 45%, #3d1c2e 100%)",
                          boxShadow:
                            "8px 0 24px rgba(0,0,0,0.45), inset -2px 0 6px rgba(0,0,0,0.25)",
                        }}
                      >
                        <div
                          className="absolute left-0 top-0 h-full w-4 rounded-l-sm"
                          style={{
                            background:
                              "linear-gradient(90deg, #2b1220 0%, #4a2337 100%)",
                          }}
                        />
                        <div className="absolute inset-3 rounded-sm border border-gold/40" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6">
                          <HeartMark size={22} className="text-blush" />
                          <p className="font-serif text-2xl text-cream">
                            Memories
                          </p>
                          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-cream/85">
                            For Sahithi
                          </p>
                        </div>
                        <div className="absolute inset-y-2 right-0 w-[4px] rounded-r-sm bg-[#f3e8d2]/90" />
                      </div>

                      <div
                        className="absolute inset-0 rounded-sm"
                        style={{
                          backfaceVisibility: "hidden",
                          transform: "rotateY(180deg)",
                          background:
                            "linear-gradient(135deg, #3b1b2c 0%, #2a1220 100%)",
                          boxShadow: "inset 0 0 24px rgba(0,0,0,0.55)",
                        }}
                      >
                        <div className="absolute inset-3 rounded-sm border border-gold/25" />
                      </div>
                    </motion.div>
                  </div>
                </button>
              </div>

              <p className="text-xs text-cream-dim">
                {phase === "closed" ? "Tap the book to open" : "Opening…"}
              </p>
            </motion.div>
          )}

          {/* ---------------- OPEN ---------------- */}
          {phase === "open" && (
            <motion.div
              key="open"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DUR.med, ease: EASE }}
              className="space-y-4"
            >
              {isMobile ? (
                /* ---------- MOBILE: single page ---------- */
                <div className="relative mx-auto w-full max-w-xs">
                  <div
                    className="relative rounded-xl p-2.5 shadow-2xl"
                    style={{
                      background:
                        "linear-gradient(135deg, #5a2b42 0%, #3d1c2e 100%)",
                    }}
                  >
                    <div className="pointer-events-none absolute inset-1.5 rounded-lg border border-gold/35" />

                    <div className="relative flex min-h-[24rem] rounded-md bg-[#FFF8F5]">
                      <div className="relative flex-1 w-full overflow-hidden rounded-md p-4">
                        {mobileBaseSlot ? (
                          <BookPage
                            key={mobileBaseSlot.id}
                            slot={mobileBaseSlot}
                          />
                        ) : (
                          <div className="h-full min-h-[20rem] w-full rounded-lg bg-[#2A1824]/60" />
                        )}
                      </div>

                      {flipping && (
                        <FlipPage
                          mobile
                          direction={
                            flipping === "backward" ? "backward" : "forward"
                          }
                          duration={FLIP_MS / 1000}
                          front={
                            <div className="h-full w-full bg-[#FFF8F5] p-4">
                              <BookPage
                                key={currentSlot.id}
                                slot={currentSlot}
                              />
                            </div>
                          }
                          back={
                            flipping === "close" ? (
                              <ClosingFrontCover />
                            ) : (
                              <PaperBack />
                            )
                          }
                        />
                      )}

                      <div className="absolute inset-0 z-30 flex">
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label="Previous page"
                          disabled={!canGoPrev || !!flipping}
                          className={`h-full w-1/2 ${
                            canGoPrev && !flipping
                              ? "cursor-pointer"
                              : "cursor-default"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label={
                            canGoNext ? "Next page" : "Close the book"
                          }
                          disabled={!!flipping}
                          className={`h-full w-1/2 ${
                            !flipping ? "cursor-pointer" : "cursor-default"
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-cream-dim">
                    {pageIndex + 1} / {PHOTO_SLOTS.length} ·{" "}
                    {canGoPrev ? "Tap left to go back" : "First page"} ·{" "}
                    {canGoNext ? "Tap right for next" : "Tap right to close"}
                  </p>
                </div>
              ) : (
                /* ---------- DESKTOP/LAPTOP: open-book spread, 1 centered image ---------- */
                <div
                  className="relative mx-auto w-full"
                  style={{ perspective: "1800px" }}
                >
                  <div
                    className="relative rounded-xl p-2.5 shadow-2xl"
                    style={{
                      background:
                        "linear-gradient(135deg, #5a2b42 0%, #3d1c2e 100%)",
                    }}
                  >
                    <div className="pointer-events-none absolute inset-1.5 rounded-lg border border-gold/35" />

                    <div className="relative flex min-h-[28rem] sm:min-h-[39rem] overflow-hidden rounded-md bg-[#FFF8F5]">
                      {/* Page margin rules */}
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-y-4 left-6 w-px bg-stone-300/40"
                      />
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-y-4 right-6 w-px bg-stone-300/40"
                      />

                      {/* Base page halves */}
                      <div className="relative flex-1" />
                      <div className="relative flex-1" />

                      {/* Base full centered image */}
                      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6">
                        {desktopBaseSlot ? (
                          <div className={LAPTOP_IMAGE_WRAP}>
                            <BookPage
                              key={desktopBaseSlot.id}
                              slot={desktopBaseSlot}
                              centered
                            />
                          </div>
                        ) : (
                          <div className="h-[23rem] sm:h-[27rem] w-[17rem] sm:w-[20rem] max-w-[70%] rounded-lg bg-[#2A1824]/70" />
                        )}
                      </div>

                      {/* Pinned half of the current/next image during flip */}
                      {desktopPinnedHalfSlot && (
                        <HalfClipImage
                          slot={desktopPinnedHalfSlot}
                          side="right"
                          wrapClass={LAPTOP_IMAGE_WRAP}
                        />
                      )}

                      {/* Flipping half-page */}
                      {flipping === "backward" && (
                        <FlipPage
                          half="left"
                          direction="backward"
                          duration={FLIP_MS / 1000}
                          front={
                            <HalfPrintedImage
                              side="left"
                              slot={currentSlot}
                              wrapClass={LAPTOP_IMAGE_WRAP}
                            />
                          }
                          back={<PaperBack />}
                        />
                      )}

                      {(flipping === "forward" || flipping === "close") && (
                        <FlipPage
                          half="right"
                          direction="forward"
                          duration={FLIP_MS / 1000}
                          front={
                            <HalfPrintedImage
                              side="right"
                              slot={currentSlot}
                              wrapClass={LAPTOP_IMAGE_WRAP}
                            />
                          }
                          back={
                            flipping === "close" ? (
                              <ClosingFrontCover />
                            ) : (
                              <PaperBack />
                            )
                          }
                        />
                      )}

                      {/* Click zones */}
                      <div className="absolute inset-0 z-30 flex">
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label="Previous page"
                          disabled={!canGoPrev || !!flipping}
                          className={`h-full w-1/2 ${
                            canGoPrev && !flipping
                              ? "cursor-pointer"
                              : "cursor-default"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label={
                            canGoNext ? "Next page" : "Close the book"
                          }
                          disabled={!!flipping}
                          className={`h-full w-1/2 ${
                            !flipping ? "cursor-pointer" : "cursor-default"
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-cream-dim">
                    {pageIndex + 1} / {PHOTO_SLOTS.length} ·{" "}
                    {canGoPrev
                      ? "Tap the left page to go back"
                      : "First page"}{" "}
                    ·{" "}
                    {canGoNext
                      ? "Tap the right page to go forward"
                      : "Tap the right page to close"}
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* ---------------- CLOSED-DONE ---------------- */}
          {phase === "closed-done" && (
            <motion.div
              key="closed-done"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DUR.med, ease: EASE }}
              className="flex flex-col items-center gap-6 py-4 sm:py-6"
            >
              <ClosedBookAfterFlip />

              <div className="space-y-1">
                <p className="text-sm font-medium text-cream">Completed ✦</p>
              </div>

              <div className="flex w-full flex-col gap-2.5">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    pauseThemeMusic?.();
                    setPageIndex(0);
                    setPhase("open");
                    playSlotMusic(PHOTO_SLOTS[0]);
                  }}
                  className="w-full cursor-pointer rounded-full border border-blush/50 px-6 py-3 text-sm font-bold tracking-wide text-blush-soft transition-colors hover:bg-blush/10"
                >
                  Open again
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate("/note")}
                  className="relative w-full cursor-pointer overflow-hidden rounded-full border border-gold/50 bg-gold/10 px-6 py-3.5 text-sm sm:text-base font-bold tracking-wide text-gold-soft transition-colors hover:bg-gold/15 shadow-[0_0_24px_rgba(245,185,74,0.22)]"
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
                  <span className="relative z-10">A note →</span>
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="inline-flex items-center gap-1.5 font-serif text-base italic text-blush-soft">
          <HeartMark size={13} className="text-blush" />
          Small moments, kept close
        </p>
      </motion.div>

      <FloatingHearts count={4} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Half of the centered image printed on the flipping half-page       */
/* ------------------------------------------------------------------ */

function HalfPrintedImage({ slot, side, wrapClass }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#FFF8F5]">
      <div
        className="absolute inset-y-0 flex items-center justify-center p-6"
        style={{
          width: "200%",
          left: side === "left" ? "0" : "-100%",
        }}
      >
        {slot ? (
          <div className={wrapClass}>
            <BookPage key={slot.id} slot={slot} centered />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Clipped half of the centered image pinned underneath while flip   */
/* ------------------------------------------------------------------ */

function HalfClipImage({ slot, side, wrapClass }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[15] flex items-center justify-center p-6"
      style={{
        clipPath:
          side === "left" ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)",
      }}
    >
      <div className={wrapClass}>
        <BookPage key={slot.id} slot={slot} centered />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Proper 3D page fold with front + back faces                        */
/* ------------------------------------------------------------------ */

function FlipPage({ front, back, direction, duration, mobile = false, half }) {
  const isBackward = direction === "backward";

  if (mobile) {
    const origin = isBackward ? "right center" : "left center";
    const targetRotate = isBackward ? 110 : -110;
    return (
      <div
        className="pointer-events-none absolute inset-0 z-40"
        style={{ perspective: "1600px" }}
      >
        <motion.div
          className="absolute inset-0"
          style={{
            transformStyle: "preserve-3d",
            transformOrigin: origin,
          }}
          initial={{ rotateY: 0, opacity: 1 }}
          animate={{ rotateY: targetRotate, opacity: [1, 1, 0] }}
          transition={{
            rotateY: { duration, ease: EASE },
            opacity: { duration, times: [0, 0.62, 1], ease: EASE },
          }}
        >
          <div
            className="absolute inset-0 overflow-hidden rounded-md"
            style={{ backfaceVisibility: "hidden" }}
          >
            {front}
          </div>
          <div
            className="absolute inset-0 overflow-hidden rounded-md"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            {back}
          </div>
        </motion.div>
      </div>
    );
  }

  const isLeftHalf = half === "left";
  const origin = isLeftHalf ? "right center" : "left center";
  const targetRotate = isLeftHalf ? 180 : -180;

  return (
    <div
      className={`pointer-events-none absolute inset-y-0 z-40 w-1/2 ${
        isLeftHalf ? "left-0" : "right-0"
      }`}
      style={{ perspective: "1600px" }}
    >
      <motion.div
        className="absolute inset-0"
        style={{
          transformStyle: "preserve-3d",
          transformOrigin: origin,
        }}
        initial={{ rotateY: 0 }}
        animate={{ rotateY: targetRotate }}
        transition={{ duration, ease: EASE }}
      >
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ backfaceVisibility: "hidden" }}
        >
          {front}
        </div>
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          {back}
        </div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Back face shown during the closing fold                            */
/* ------------------------------------------------------------------ */

function ClosingFrontCover() {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center rounded-sm"
      style={{
        background:
          "linear-gradient(135deg, #7a3f5a 0%, #5a2b42 45%, #3d1c2e 100%)",
      }}
    >
      <div className="absolute inset-3 rounded-sm border border-gold/40" />
      <div className="flex flex-col items-center gap-2 px-6 text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
          className="h-5 w-5 rounded-full border-2 border-gold/30 border-t-gold"
        />
        <p className="font-serif text-base text-cream">
          New memories still loading…
        </p>
      </div>
      <div
        className="absolute right-0 top-0 h-full w-4 rounded-r-sm"
        style={{
          background:
            "linear-gradient(270deg, #2b1220 0%, rgba(74,35,55,0.35) 60%, transparent 100%)",
        }}
      />
      <div className="absolute inset-y-2 left-0 w-[4px] rounded-l-sm bg-[#f3e8d2]/95 shadow-[0_0_8px_rgba(243,232,210,0.45)]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Closed book after the last page folded fully over                  */
/* ------------------------------------------------------------------ */

function ClosedBookAfterFlip() {
  return (
    <div style={{ perspective: "1800px" }}>
      <motion.div
        initial={{ rotateY: 25, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        transition={{ duration: DUR.med, ease: EASE }}
        style={{
          transformOrigin: "left center",
          transformStyle: "preserve-3d",
        }}
        className="relative h-80 w-64 rounded-sm shadow-2xl"
      >
        <div
          className="absolute inset-0 rounded-sm"
          style={{
            background:
              "linear-gradient(135deg, #7a3f5a 0%, #5a2b42 45%, #3d1c2e 100%)",
          }}
        />
        <div
          className="absolute right-0 top-0 h-full w-5 rounded-r-sm"
          style={{
            background:
              "linear-gradient(270deg, #2b1220 0%, rgba(74,35,55,0.4) 55%, transparent 100%)",
          }}
        />
        <div className="absolute inset-3 rounded-sm border border-gold/40" />

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
            className="h-6 w-6 rounded-full border-2 border-gold/30 border-t-gold"
          />
          <p className="font-serif text-lg text-cream">
            New memories still loading…
          </p>
        </div>

        <div className="absolute inset-y-2 left-0 w-[4px] rounded-l-sm bg-[#f3e8d2]/95 shadow-[0_0_8px_rgba(243,232,210,0.4)]" />
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page helpers                                                       */
/* ------------------------------------------------------------------ */

function PreviewPage({ slot }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [slot.src]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-md bg-rose-100">
      <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-lg text-[#B8863B]/60">
        ✦
      </span>
      {!imgError && (
        <img
          src={slot.src}
          alt={slot.label}
          referrerPolicy="no-referrer"
          className="relative h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      )}
    </div>
  );
}

function BookPage({ slot, centered = false }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [slot.src]);

  return (
    <div
      className={
        centered
          ? "w-full space-y-3 flex flex-col items-center"
          : "w-full space-y-2.5"
      }
    >
      {/* Photo frame */}
      <div className="relative aspect-[3/4] w-full rounded-lg overflow-hidden bg-rose-100 flex items-center justify-center shadow-md ring-1 ring-[#C59B48]/40">
        <span className="pointer-events-none absolute text-xl text-[#B8863B]/60">
          ✦
        </span>
        {!imgError && (
          <img
            src={slot.src}
            alt={slot.label}
            referrerPolicy="no-referrer"
            className="relative h-full w-full object-cover"
            onError={() => setImgError(true)}
          />
        )}
      </div>

      {/* Album-style caption */}
      <div className="w-full flex flex-col items-center gap-2 pt-1.5">
        <span className="flex items-center gap-2" aria-hidden>
          <span className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-[#B8863B]/70" />
          <HeartMark size={11} className="text-[#8E4A5C]" />
          <span className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-[#B8863B]/70" />
        </span>
        <p className="w-full font-serif text-sm sm:text-lg md:text-xl font-medium italic leading-snug text-[#2B1822] text-center text-balance px-2">
          {slot.label}
        </p>
      </div>
    </div>
  );
}

function PaperBack() {
  return (
    <div
      className="relative h-full w-full"
      style={{
        background:
          "linear-gradient(90deg, #F3E8D2 0%, #FAF1DE 45%, #EFE2C7 55%, #E7D8B9 100%)",
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.02) 0px, rgba(0,0,0,0.02) 1px, transparent 1px, transparent 22px)",
        }}
      />
    </div>
  );
}
