'use client';

import { useEffect, useState } from 'react';
import { SketchDumbbell } from '@/components/sketch/SketchIllustrations';
import { getExerciseImageUrl } from '@/lib/storage/public-url';

interface ExerciseAnimatorProps {
  name: string;
  startImageKey: string | null;
  peakImageKey: string | null;
  externalVideoUrl?: string | null;
  compact?: boolean;
}

export function ExerciseAnimator({
  name,
  startImageKey,
  peakImageKey,
  externalVideoUrl,
  compact = false,
}: ExerciseAnimatorProps) {
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState<'start' | 'peak'>('start');
  const [imgError, setImgError] = useState(false);

  const startUrl = getExerciseImageUrl(startImageKey);
  const peakUrl = getExerciseImageUrl(peakImageKey);
  const canAnimate = Boolean(startUrl && peakUrl && startUrl !== peakUrl && !imgError);

  useEffect(() => {
    if (!canAnimate || !playing) return;
    const timer = setInterval(() => {
      setPhase((prev) => (prev === 'start' ? 'peak' : 'start'));
    }, 900);
    return () => clearInterval(timer);
  }, [canAnimate, playing]);

  const activeUrl =
    phase === 'peak' && peakUrl ? peakUrl : (startUrl ?? peakUrl ?? null);

  if (externalVideoUrl && !activeUrl) {
    const isMp4 = externalVideoUrl.toLowerCase().endsWith('.mp4');
    if (isMp4) {
      return (
        <div
          className={`relative overflow-hidden rounded-xl border border-stone-200 bg-stone-50 ${
            compact ? 'h-24 w-24' : 'aspect-square w-full'
          }`}
        >
          <video
            src={externalVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
          />
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center rounded-xl border border-stone-200 bg-amber-50/50 p-3 text-center ${
          compact ? 'h-24 w-24' : 'aspect-square w-full'
        }`}
      >
        <SketchDumbbell className="h-8 w-8 text-amber-700" />
        <a
          href={externalVideoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1.5 text-[11px] font-semibold text-stone-900 underline"
        >
          Ver video
        </a>
      </div>
    );
  }

  if (!activeUrl || imgError) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl border border-stone-200 bg-stone-50 ${
          compact ? 'h-24 w-24' : 'aspect-square w-full'
        }`}
      >
        <SketchDumbbell className="h-10 w-10 text-stone-400" />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-stone-200 bg-white ${
        compact ? 'h-24 w-24 shrink-0' : 'aspect-square w-full'
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={activeUrl}
        alt={name}
        loading="lazy"
        onError={() => setImgError(true)}
        className="h-full w-full object-contain p-1.5"
      />

      {canAnimate && !compact && (
        <div className="absolute bottom-2 inset-x-2 flex items-center justify-between gap-1">
          <span className="rounded-full bg-stone-900/75 px-2 py-0.5 text-[10px] font-medium text-white">
            {phase === 'start' ? 'Inicio' : 'Pico'}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPlaying((p) => !p);
            }}
            className="rounded-full bg-white/90 border border-stone-300 px-2 py-0.5 text-[10px] font-semibold text-stone-800 hover:border-stone-900 cursor-pointer"
          >
            {playing ? 'Pausar' : 'Animar'}
          </button>
        </div>
      )}
    </div>
  );
}
