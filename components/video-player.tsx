"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX, Maximize, Gauge } from "lucide-react";
import type { MediaItem } from "@/lib/media/types";
import { cn } from "@/lib/utils";

/**
 * Custom player chrome on top of the native <video> element:
 * resolution switcher + playback speed, with play/pause, volume,
 * progress and fullscreen (native controls remain available).
 */
export function VideoPlayer({ item }: { item: MediaItem }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [showSpeed, setShowSpeed] = useState(false);
  const [resIndex, setResIndex] = useState(0);
  const [error, setError] = useState(false);

  const resolutions = item.resolutions?.length
    ? item.resolutions
    : [{ label: "Original", url: item.original_url }];

  const current = resolutions[resIndex] ?? resolutions[0];

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = speed;
  }, [speed, resIndex]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => setError(true));
    else v.pause();
  };

  const fullscreen = () => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen().catch(() => {});
  };

  if (!current.url) {
    return (
      <div className="aspect-video rounded-2xl bg-ink grid place-items-center text-white/70 text-sm">
        This video source is unavailable.
      </div>
    );
  }

  return (
    <div>
      <div ref={wrapRef} className="relative rounded-2xl overflow-hidden bg-black group">
        <video
          key={current.url}
          ref={videoRef}
          poster={item.preview_url || item.thumbnail}
          controls
          playsInline
          preload="metadata"
          className="w-full aspect-video bg-black"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration) setProgress((v.currentTime / v.duration) * 100);
          }}
          onError={() => setError(true)}
        >
          <source src={current.url} />
          Your browser does not support HTML5 video.
        </video>

        {error && (
          <div className="absolute inset-0 bg-black/80 grid place-items-center text-center px-6">
            <div>
              <p className="text-white font-semibold">Playback failed</p>
              <p className="text-white/60 text-sm mt-1">
                The source may be blocked by its provider. Try another resolution or open it on the source page.
              </p>
              <a
                href={item.source_page}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex mt-4 h-10 items-center px-5 rounded-full bg-brand text-ink text-sm font-semibold"
              >
                Open source page
              </a>
            </div>
          </div>
        )}

        {/* custom top-right controls */}
        <div className="absolute top-3 right-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          {resolutions.length > 1 && (
            <div className="flex items-center gap-1 bg-black/70 backdrop-blur rounded-full p-1">
              {resolutions.slice(0, 4).map((r, i) => (
                <button
                  key={r.label + i}
                  onClick={() => setResIndex(i)}
                  className={cn(
                    "px-2.5 py-1 rounded-full text-[11.5px] font-bold",
                    i === resIndex ? "bg-brand text-ink" : "text-white/80 hover:text-white"
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          )}
          <div className="relative">
            <button
              onClick={() => setShowSpeed((v) => !v)}
              aria-label="Playback speed"
              className="w-9 h-9 grid place-items-center rounded-full bg-black/70 backdrop-blur text-white"
            >
              <Gauge size={16} />
            </button>
            {showSpeed && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setShowSpeed(false)} />
                <div className="absolute right-0 top-11 z-30 bg-white rounded-xl border border-line shadow-lift py-1.5 w-28">
                  {[0.5, 1, 1.25, 1.5, 2].map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setSpeed(s);
                        setShowSpeed(false);
                      }}
                      className={cn(
                        "w-full px-3.5 py-2 text-sm text-left hover:bg-surface",
                        s === speed && "font-bold"
                      )}
                    >
                      {s}×
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* custom bottom-left chrome (native controls also present) */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={toggle}
            aria-label={playing ? "Pause" : "Play"}
            className="w-10 h-10 grid place-items-center rounded-full bg-brand text-ink shadow-lift"
          >
            {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
          </button>
          <button
            onClick={() => {
              const v = videoRef.current;
              if (!v) return;
              v.muted = !v.muted;
              setMuted(v.muted);
            }}
            aria-label={muted ? "Unmute" : "Mute"}
            className="w-9 h-9 grid place-items-center rounded-full bg-black/65 backdrop-blur text-white"
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <button
            onClick={fullscreen}
            aria-label="Fullscreen"
            className="w-9 h-9 grid place-items-center rounded-full bg-black/65 backdrop-blur text-white"
          >
            <Maximize size={16} />
          </button>
          {progress > 0 && (
            <div className="hidden sm:block h-1.5 w-28 rounded-full bg-white/30 overflow-hidden ml-1">
              <div className="h-full bg-brand" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
      </div>

      {resolutions.length > 1 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {resolutions.map((r, i) => (
            <button
              key={r.label + i}
              onClick={() => setResIndex(i)}
              className={cn(
                "h-9 px-4 rounded-full text-[13px] font-semibold border transition-colors",
                i === resIndex ? "bg-brand border-brand text-ink" : "bg-white border-line hover:border-muted/40"
              )}
            >
              {r.label}
              {r.height ? ` · ${r.height}p` : ""}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
