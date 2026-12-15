import {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
  useEffect,
} from "react";
import { useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { playButtonClick, setThemeDuckHandler } from "./sfx";

const BackgroundMusicContext = createContext(null);

const THEME_MP3_PATH = "/music/birthday-theme.mp3";
const THEME_VOLUME = 0.16;
const DUCKED_SFX_VOLUME = 0.045;

export function BackgroundMusicProvider({ children }) {
  const location = useLocation();
  const reduce = useReducedMotion();

  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [duckedForBook, setDuckedForBook] = useState(false);

  const audioRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const sfxDuckRestoreTimerRef = useRef(null);

  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const startedRef = useRef(started);
  startedRef.current = started;
  const duckedRef = useRef(duckedForBook);
  duckedRef.current = duckedForBook;

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (audio, targetVol, durationMs = 500, { pauseAtZero = false, easeIn = false } = {}) => {
      if (!audio) return;
      clearFade();

      const startVol = audio.volume;
      const stepMs = 25;
      const steps = Math.max(1, Math.floor(durationMs / stepMs));
      let step = 0;

      fadeTimerRef.current = setInterval(() => {
        step += 1;
        const linear = Math.min(1, step / steps);
        const progress = easeIn ? Math.pow(linear, 2.3) : linear;
        const nextVol = startVol + (targetVol - startVol) * progress;
        audio.volume = Math.min(1, Math.max(0, nextVol));

        if (step >= steps) {
          clearFade();
          if (pauseAtZero && targetVol === 0) {
            audio.pause();
          }
        }
      }, stepMs);
    },
    [clearFade]
  );

  /* Temporarily dip theme music during cake blow, cut, and applause SFX */
  const duckThemeForSfx = useCallback(
    (durationMs = 1200) => {
      const audio = audioRef.current;
      if (!audio || audio.paused || mutedRef.current || duckedRef.current) return;

      if (sfxDuckRestoreTimerRef.current) {
        clearTimeout(sfxDuckRestoreTimerRef.current);
        sfxDuckRestoreTimerRef.current = null;
      }

      fadeTo(audio, Math.min(audio.volume, DUCKED_SFX_VOLUME), 140);

      sfxDuckRestoreTimerRef.current = setTimeout(() => {
        sfxDuckRestoreTimerRef.current = null;
        if (audioRef.current && !audioRef.current.paused && !mutedRef.current && !duckedRef.current) {
          fadeTo(audioRef.current, THEME_VOLUME, 650);
        }
      }, durationMs);
    },
    [fadeTo]
  );

  useEffect(() => {
    setThemeDuckHandler(duckThemeForSfx);
    return () => setThemeDuckHandler(null);
  }, [duckThemeForSfx]);

  /* Global click sound on every enabled button (including first click after reload) */
  useEffect(() => {
    const handlePointerDown = (e) => {
      const btn = e.target?.closest?.("button");
      if (!btn || btn.disabled || btn.dataset.noClickSfx === "true") return;
      playButtonClick();
    };

    const handleKeyDown = (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const btn = document.activeElement?.closest?.("button");
      if (!btn || btn.disabled || btn.dataset.noClickSfx === "true") return;
      playButtonClick();
    };

    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("keydown", handleKeyDown, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  /* Starts once on Birthday Reveal and picks up slowly over 2.8 seconds */
  const startThemeMusic = useCallback(() => {
    if (startedRef.current) return;
    setStarted(true);
    startedRef.current = true;

    const audio = new Audio(THEME_MP3_PATH);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audioRef.current = audio;

    audio
      .play()
      .then(() => {
        if (!duckedRef.current) {
          fadeTo(audio, mutedRef.current ? 0 : THEME_VOLUME, 2800, { easeIn: true });
        }
      })
      .catch(() => {
        // Ignore if birthday-theme.mp3 is missing or blocked
      });
  }, [fadeTo]);

  /* Pauses theme while Memories flip book plays its 5 slot songs */
  const pauseThemeMusic = useCallback(() => {
    setDuckedForBook(true);
    duckedRef.current = true;

    if (sfxDuckRestoreTimerRef.current) {
      clearTimeout(sfxDuckRestoreTimerRef.current);
      sfxDuckRestoreTimerRef.current = null;
    }

    if (audioRef.current && !audioRef.current.paused) {
      fadeTo(audioRef.current, 0, 380, { pauseAtZero: true });
    }
  }, [fadeTo]);

  /* Resumes theme gently when Memories flip book closes */
  const resumeThemeMusic = useCallback(() => {
    if (!startedRef.current) return;
    setDuckedForBook(false);
    duckedRef.current = false;

    const audio = audioRef.current;
    if (audio) {
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          fadeTo(audio, mutedRef.current ? 0 : THEME_VOLUME, 1400, { easeIn: true });
        })
        .catch(() => {});
    }
  }, [fadeTo]);

  const toggleThemeMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      mutedRef.current = next;

      if (audioRef.current && !duckedRef.current) {
        if (next) {
          clearFade();
          audioRef.current.volume = 0;
        } else {
          if (audioRef.current.paused) {
            audioRef.current.play().catch(() => {});
          }
          fadeTo(audioRef.current, THEME_VOLUME, 600);
        }
      }
      return next;
    });
  }, [clearFade, fadeTo]);

  useEffect(() => {
    return () => {
      clearFade();
      if (sfxDuckRestoreTimerRef.current) {
        clearTimeout(sfxDuckRestoreTimerRef.current);
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, [clearFade]);

  const showFloatingToggle =
    started && !duckedForBook && location.pathname !== "/memories";

  return (
    <BackgroundMusicContext.Provider
      value={{
        startThemeMusic,
        pauseThemeMusic,
        resumeThemeMusic,
        toggleThemeMute,
        themeMuted: muted,
        themeStarted: started,
      }}
    >
      {children}

      {showFloatingToggle && (
        <button
          type="button"
          onClick={toggleThemeMute}
          aria-label={muted ? "Unmute birthday theme" : "Mute birthday theme"}
          className="fixed bottom-4 right-4 z-50 inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold/35 bg-[#23121C]/85 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.22em] text-gold-soft shadow-lg backdrop-blur-md transition-colors hover:border-gold/65"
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
          <span>{muted ? "Theme off" : "Theme on"}</span>
        </button>
      )}
    </BackgroundMusicContext.Provider>
  );
}

export function useBackgroundMusic() {
  return useContext(BackgroundMusicContext);
}
