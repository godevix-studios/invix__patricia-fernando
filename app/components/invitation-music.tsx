import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";

export type InvitationMusicHandle = {
  play: () => void;
};

function MusicIcon({ playing }: { playing: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M9 18V5l11-2v13M9 8l11-2M9 18c0 1.4-1.3 2.5-3 2.5S3 19.4 3 18s1.3-2.5 3-2.5S9 16.6 9 18Zm11-2c0 1.4-1.3 2.5-3 2.5s-3-1.1-3-2.5 1.3-2.5 3-2.5 3 1.1 3 2.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {!playing && <path d="M3 3 21 21" stroke="currentColor" strokeWidth="1.4" />}
    </svg>
  );
}

export const InvitationMusic = forwardRef<InvitationMusicHandle, { visible: boolean }>(
  function InvitationMusic({ visible }, ref) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const shouldResumeRef = useRef(false);
    const [playing, setPlaying] = useState(false);
    const [error, setError] = useState(false);

    const play = useCallback(() => {
      const audio = audioRef.current;
      if (!audio) return;

      shouldResumeRef.current = true;
      setError(false);
      void audio.play().catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        shouldResumeRef.current = false;
        setError(true);
      });
    }, []);

    useEffect(() => {
      function pauseForBackground() {
        audioRef.current?.pause();
        setPlaying(false);
      }

      function handleVisibilityChange() {
        if (document.hidden) pauseForBackground();
        else resumeOnReturn();
      }

      function resumeOnReturn() {
        if (!document.hidden && shouldResumeRef.current && audioRef.current?.paused) play();
      }

      document.addEventListener("visibilitychange", handleVisibilityChange);
      window.addEventListener("pagehide", pauseForBackground);
      window.addEventListener("pageshow", resumeOnReturn);
      window.addEventListener("focus", resumeOnReturn);

      return () => {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        window.removeEventListener("pagehide", pauseForBackground);
        window.removeEventListener("pageshow", resumeOnReturn);
        window.removeEventListener("focus", resumeOnReturn);
        audioRef.current?.pause();
      };
    }, [play]);

    useImperativeHandle(ref, () => ({ play }));

    function toggle() {
      const audio = audioRef.current;
      if (!audio) return;
      if (audio.paused) play();
      else {
        shouldResumeRef.current = false;
        audio.pause();
      }
    }

    return (
      <>
        <audio
          ref={audioRef}
          src="/song.mp3"
          preload="auto"
          loop
          onPlaying={() => { shouldResumeRef.current = true; setPlaying(true); setError(false); }}
          onPause={() => setPlaying(false)}
          onError={() => { shouldResumeRef.current = false; setPlaying(false); setError(true); }}
        />
        {visible && (
          <>
            {error && (
              <p className="music-error" role="status">
                No se pudo iniciar la música. Toca el botón para intentarlo de nuevo.
              </p>
            )}
            <button
              className="floating-music"
              type="button"
              onClick={toggle}
              aria-label={playing ? "Pausar música" : "Reproducir música"}
              aria-pressed={playing}
            >
              <MusicIcon playing={playing} />
            </button>
          </>
        )}
      </>
    );
  },
);
