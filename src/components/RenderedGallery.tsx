import React, { useState } from 'react';
import { Camera, Expand, Sparkles, X } from 'lucide-react';
import { FinishId, FinishVariant, RenderedPhoto } from '../types/product';

interface RenderedGalleryProps {
  photos: RenderedPhoto[];
  activeFinish: FinishId;
  finishes: Record<FinishId, FinishVariant>;
  onFinishChange: (finish: FinishId) => void;
}

export const RenderedGallery: React.FC<RenderedGalleryProps> = ({
  photos,
  activeFinish,
  finishes,
  onFinishChange,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [compareSplit, setCompareSplit] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activePhoto = photos[selectedIndex] ?? photos[0];
  const currentVariant = finishes[activeFinish];
  const oppositeFinish: FinishId = activeFinish === 'light' ? 'dark' : 'light';

  return (
    <div className="space-y-6">
      {/* Gallery Header Controls */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs tracking-widest text-[#78716C] uppercase">
            Studio Renderings · Exact 1:1 Geometry
          </span>
          <h2 className="mt-1 font-serif text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl">
            Rendered Product Photographs
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Light / Dark Finish Switcher */}
          <div className="inline-flex rounded-full border border-[#DCD5CA] bg-[#FAF8F4] p-1">
            {(['light', 'dark'] as FinishId[]).map((fid) => {
              const v = finishes[fid];
              const isSelected = activeFinish === fid;
              return (
                <button
                  key={fid}
                  type="button"
                  onClick={() => onFinishChange(fid)}
                  className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-[#1C1917] text-[#FAF8F4]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-black/20"
                    style={{ backgroundColor: v.swatchHex }}
                  />
                  <span>{v.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setCompareSplit((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
              compareSplit
                ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF8F4]'
                : 'border-[#DCD5CA] bg-[#FAF8F4] text-[#292524] hover:bg-[#ECE6DD]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{compareSplit ? 'Single Finish View' : 'Compare Light vs Dark'}</span>
          </button>
        </div>
      </div>

      {/* Main Editorial Stage */}
      {compareSplit ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(['light', 'dark'] as FinishId[]).map((fid) => {
            const v = finishes[fid];
            return (
              <div
                key={fid}
                className="group relative overflow-hidden rounded-2xl border border-[#DED8CE] bg-[#E7E0D5]"
              >
                <img
                  src={activePhoto.srcByFinish[fid]}
                  alt={`${activePhoto.title} in ${v.name}`}
                  className="aspect-[16/11] w-full object-cover"
                  loading="lazy"
                />
                <div className="flex items-center justify-between border-t border-[#DED8CE] bg-[#FAF8F4] px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: v.swatchHex }}
                    />
                    <div>
                      <p className="text-sm font-medium text-[#1C1917]">{v.name}</p>
                      <p className="text-xs text-[#78716C]">{v.upholsteryName}</p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-[#78716C] uppercase">{fid}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#DED8CE] bg-[#FAF8F4] shadow-xs">
          <div className="group relative aspect-[16/11] w-full overflow-hidden bg-[#E5DDD1]">
            <img
              src={activePhoto.srcByFinish[activeFinish]}
              alt={`${activePhoto.title} — ${currentVariant.name}`}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.015]"
            />

            {/* Preload opposite finish silently for instant zero-flicker toggle */}
            <img
              src={activePhoto.srcByFinish[oppositeFinish]}
              alt=""
              aria-hidden="true"
              className="hidden"
            />

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#1C1917]/75 px-3.5 py-1.5 text-xs font-medium text-[#FAF8F4] backdrop-blur-md transition hover:bg-[#1C1917]"
            >
              <Expand className="h-3.5 w-3.5" />
              <span>Full Resolution</span>
            </button>
          </div>

          <div className="flex flex-col justify-between gap-2 border-t border-[#E6E0D6] px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-serif text-xl font-medium text-[#1C1917]">
                {activePhoto.title}
              </h3>
              <p className="text-sm text-[#57534E]">{activePhoto.caption}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-[#78716C]">
              <Camera className="h-3.5 w-3.5" />
              <span>{activePhoto.cameraSpec}</span>
            </div>
          </div>
        </div>
      )}

      {/* 4-Angle Thumbnail Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((photo, idx) => {
          const isCurrent = idx === selectedIndex;
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`group overflow-hidden rounded-xl border text-left transition ${
                isCurrent
                  ? 'border-[#1C1917] bg-[#FAF8F4] ring-1 ring-[#1C1917]'
                  : 'border-[#DED8CE] bg-[#FAF8F4]/70 opacity-85 hover:opacity-100'
              }`}
            >
              <div className="aspect-[16/11] w-full overflow-hidden bg-[#E5DDD1]">
                <img
                  src={photo.srcByFinish[activeFinish]}
                  alt={photo.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="px-3 py-2">
                <p className="truncate text-xs font-medium text-[#1C1917]">{photo.title}</p>
                <p className="truncate font-mono text-[10px] text-[#78716C]">
                  0{idx + 1} · {photo.angleKey}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-2xl bg-[#1C1917]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 z-10 rounded-full bg-black/60 p-2 text-white transition hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activePhoto.srcByFinish[activeFinish]}
              alt={activePhoto.title}
              className="max-h-[82vh] w-full object-contain"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1C1917] px-6 py-3.5 text-[#FAF8F4]">
              <div>
                <p className="font-serif text-lg">{activePhoto.title}</p>
                <p className="text-xs text-[#A8A29E]">
                  {currentVariant.name} · {activePhoto.caption}
                </p>
              </div>
              <div className="flex gap-2">
                {(['light', 'dark'] as FinishId[]).map((fid) => (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => onFinishChange(fid)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      activeFinish === fid
                        ? 'bg-[#FAF8F4] text-[#1C1917]'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {finishes[fid].shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
