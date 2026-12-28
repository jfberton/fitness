'use client';

import { useEffect, useRef, useState } from 'react';

const VIEWPORT_SIZE = 240;
const OUTPUT_SIZE = 320;

interface AvatarCropperModalProps {
  imageSrc: string;
  onCancel: () => void;
  onConfirm: (result: {
    blob: Blob;
    contentType: string;
    extension: 'webp' | 'jpg';
    previewDataUrl: string;
  }) => void;
}

export function AvatarCropperModal({
  imageSrc,
  onCancel,
  onConfirm,
}: AvatarCropperModalProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isExporting, setIsExporting] = useState(false);

  const baseScale = naturalSize
    ? Math.max(VIEWPORT_SIZE / naturalSize.w, VIEWPORT_SIZE / naturalSize.h)
    : 1;
  const totalScale = baseScale * zoom;

  const clampOffset = (nextX: number, nextY: number, targetZoom: number) => {
    if (!naturalSize) return { x: 0, y: 0 };
    const scaledW = naturalSize.w * baseScale * targetZoom;
    const scaledH = naturalSize.h * baseScale * targetZoom;
    const maxOffsetX = Math.max(0, (scaledW - VIEWPORT_SIZE) / 2);
    const maxOffsetY = Math.max(0, (scaledH - VIEWPORT_SIZE) / 2);
    return {
      x: Math.min(maxOffsetX, Math.max(-maxOffsetX, nextX)),
      y: Math.min(maxOffsetY, Math.max(-maxOffsetY, nextY)),
    };
  };

  useEffect(() => {
    setOffset((prev) => clampOffset(prev.x, prev.y, zoom));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, naturalSize]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleZoomChange = (nextZoom: number) => {
    const clamped = Math.min(3, Math.max(1, Number(nextZoom.toFixed(2))));
    setZoom(clamped);
    setOffset((prev) => clampOffset(prev.x, prev.y, clamped));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setOffset(
      clampOffset(
        dragStartRef.current.originX + dx,
        dragStartRef.current.originY + dy,
        zoom
      )
    );
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const handleApply = () => {
    const img = imgRef.current;
    if (!img || !naturalSize) return;
    setIsExporting(true);

    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsExporting(false);
      return;
    }

    const ratio = OUTPUT_SIZE / VIEWPORT_SIZE;
    const drawW = naturalSize.w * totalScale * ratio;
    const drawH = naturalSize.h * totalScale * ratio;
    const drawX = OUTPUT_SIZE / 2 + offset.x * ratio - drawW / 2;
    const drawY = OUTPUT_SIZE / 2 + offset.y * ratio - drawH / 2;

    ctx.fillStyle = '#faf9f6';
    ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    canvas.toBlob(
      (webpBlob) => {
        if (webpBlob && webpBlob.type === 'image/webp') {
          const previewDataUrl = canvas.toDataURL('image/webp', 0.82);
          setIsExporting(false);
          onConfirm({
            blob: webpBlob,
            contentType: 'image/webp',
            extension: 'webp',
            previewDataUrl,
          });
          return;
        }
        canvas.toBlob(
          (jpgBlob) => {
            setIsExporting(false);
            if (!jpgBlob) return;
            const previewDataUrl = canvas.toDataURL('image/jpeg', 0.85);
            onConfirm({
              blob: jpgBlob,
              contentType: 'image/jpeg',
              extension: 'jpg',
              previewDataUrl,
            });
          },
          'image/jpeg',
          0.85
        );
      },
      'image/webp',
      0.82
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Ajustar foto de perfil"
    >
      <div className="w-full max-w-sm rounded-2xl border-2 border-stone-900 bg-white p-5 shadow-[6px_6px_0px_#1c1917] space-y-4">
        <div>
          <h3 className="text-base font-bold text-stone-900">Ajustar foto de perfil</h3>
          <p className="text-xs text-stone-500">
            Arrastra la imagen para encuadrarla y usa el zoom para agrandar o achicar.
          </p>
        </div>

        <div className="flex justify-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: VIEWPORT_SIZE, height: VIEWPORT_SIZE }}
            className="relative overflow-hidden rounded-full border-2 border-stone-900 bg-stone-100 shadow-inner cursor-grab active:cursor-grabbing touch-none select-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Vista previa de recorte"
              onLoad={handleImageLoad}
              draggable={false}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: naturalSize ? naturalSize.w * totalScale : undefined,
                height: naturalSize ? naturalSize.h * totalScale : undefined,
                maxWidth: 'none',
                maxHeight: 'none',
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              }}
              className="pointer-events-none select-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleZoomChange(zoom - 0.15)}
              className="h-8 w-8 rounded-lg border border-stone-300 bg-white text-sm font-bold text-stone-800 hover:border-stone-900 cursor-pointer"
              aria-label="Alejar"
            >
              −
            </button>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => handleZoomChange(Number(e.target.value))}
              className="flex-1 accent-stone-900 cursor-pointer"
              aria-label="Zoom de imagen"
            />
            <button
              type="button"
              onClick={() => handleZoomChange(zoom + 0.15)}
              className="h-8 w-8 rounded-lg border border-stone-300 bg-white text-sm font-bold text-stone-800 hover:border-stone-900 cursor-pointer"
              aria-label="Acercar"
            >
              +
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500">
            <span>Zoom: {Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setOffset({ x: 0, y: 0 });
              }}
              className="font-semibold text-stone-700 underline underline-offset-2 hover:text-stone-900 cursor-pointer"
            >
              Centrar
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:border-stone-900 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!naturalSize || isExporting}
            onClick={handleApply}
            className="rounded-xl border-2 border-stone-900 bg-amber-300 px-4 py-2 text-xs font-bold text-stone-900 shadow-[2px_2px_0px_#1c1917] hover:bg-amber-200 cursor-pointer disabled:opacity-60"
          >
            {isExporting ? 'Aplicando...' : 'Aplicar recorte'}
          </button>
        </div>
      </div>
    </div>
  );
}
