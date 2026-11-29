import { useMemo, useState } from 'react';
import {
  Archive,
  ArrowDownToLine,
  BedDouble,
  Box,
  ChevronLeft,
  ChevronRight,
  Ruler,
  ScanLine,
  UnfoldVertical,
} from 'lucide-react';
import {
  CatalogItem,
  CatalogPartView,
  groupParts,
  SpecIcon,
} from '../data/catalog';
import { KING_BED_SPEC } from '../data/kingBedSpec';
import { generateWoodenCutList, getPartImageSrc, getPartXRayImageSrc } from '../data/woodCutList';
import { FinishId, MeasurementUnit, SideTableConfig } from '../types/product';
import { formatPriceINR } from '../utils/units';
import { BedViewer3D } from './BedViewer3D';
import { FinishToggle } from './FinishToggle';
import { PartPreview3D } from './PartInspectorModal';

const SPEC_ICONS: Record<SpecIcon, typeof Ruler> = {
  ruler: Ruler,
  bed: BedDouble,
  archive: Archive,
  clearance: ArrowDownToLine,
  height: UnfoldVertical,
  drawer: Box,
};

interface ItemDetailProps {
  item: CatalogItem;
  parts: CatalogPartView[];
  finish: FinishId;
  tab: 'product' | 'parts';
  onFinish: (finish: FinishId) => void;
}

export function ItemDetail({ item, parts, finish, tab, onFinish }: ItemDetailProps) {
  if (tab === 'parts') {
    return <PartsPane item={item} parts={parts} finish={finish} />;
  }
  return <ProductPane item={item} finish={finish} onFinish={onFinish} />;
}

function ProductPane({
  item,
  finish,
  onFinish,
}: {
  item: CatalogItem;
  finish: FinishId;
  onFinish: (finish: FinishId) => void;
}) {
  const [index, setIndex] = useState(0);
  const [suiteConfig, setSuiteConfig] = useState<SideTableConfig>(
    item.partFamily === 'side_table' ? 'single' : 'pair'
  );
  const [unit, setUnit] = useState<MeasurementUnit>('cm');
  const photo = item.photos[index] ?? item.photos[0];
  const count = item.photos.length;

  const step = (delta: number) => {
    setIndex((current) => (current + delta + count) % count);
  };

  return (
    <div className="space-y-8">
      <BedViewer3D
        dimensionsMm={KING_BED_SPEC.dimensionsMm}
        sideTableDims={KING_BED_SPEC.companionSideTable.dimensionsMm}
        finishes={KING_BED_SPEC.finishes}
        activeFinish={finish}
        onFinishChange={onFinish}
        suiteConfig={suiteConfig}
        onSuiteConfigChange={setSuiteConfig}
        unit={unit}
        onUnitChange={setUnit}
        initialPreset={item.partFamily === 'side_table' ? 'bedside' : 'hero'}
      />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-7">
        <div className="relative overflow-hidden rounded-2xl bg-[#E7E1D6]">
          <img
            src={photo.srcByFinish[finish]}
            alt={`${item.name}, ${photo.label}`}
            className="aspect-[16/11] w-full object-cover"
          />
          {count > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => step(-1)}
                className="absolute top-1/2 left-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#FAF8F4]/90 text-[#1C1917] shadow-sm"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => step(1)}
                className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#FAF8F4]/90 text-[#1C1917] shadow-sm"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
        {count > 1 && (
          <div className="mt-3 grid grid-cols-4 gap-2">
            {item.photos.map((shot, shotIndex) => {
              const selected = shotIndex === index;
              return (
                <button
                  key={shot.id}
                  type="button"
                  aria-label={shot.label}
                  aria-current={selected}
                  onClick={() => setIndex(shotIndex)}
                  className={`aspect-[16/11] overflow-hidden rounded-lg border-2 ${
                    selected ? 'border-[#1C1917]' : 'border-transparent opacity-60'
                  }`}
                >
                  <img src={shot.srcByFinish[finish]} alt="" className="h-full w-full object-cover" />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="lg:sticky lg:top-36 lg:col-span-5 lg:self-start">
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#78716C] uppercase">{item.kind}</p>
        <h1 className="mt-1 font-serif text-4xl leading-none font-medium tracking-tight text-[#1C1917] sm:text-5xl">
          {item.name}
        </h1>
        <p className="mt-4 font-serif text-3xl text-[#1C1917]">{formatPriceINR(item.priceINR)}</p>
        <div className="mt-5">
          <FinishToggle finish={finish} onChange={onFinish} size="md" />
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-2.5">
          {item.specs.map((spec) => {
            const Icon = SPEC_ICONS[spec.icon];
            return (
              <div key={spec.label} className="rounded-2xl bg-[#EFEBE4] px-3.5 py-3.5">
                <Icon className="h-4 w-4 text-[#1C1917]" strokeWidth={1.6} aria-hidden />
                <dd className="mt-3 font-serif text-[1.35rem] leading-none text-[#1C1917]">{spec.value}</dd>
                <dt className="mt-1.5 font-mono text-[10px] tracking-[0.16em] text-[#78716C] uppercase">
                  {spec.label}
                </dt>
              </div>
            );
          })}
        </dl>
      </div>
      </div>
    </div>
  );
}

function PartsPane({
  item,
  parts,
  finish,
}: {
  item: CatalogItem;
  parts: CatalogPartView[];
  finish: FinishId;
}) {
  const [mode, setMode] = useState<'part' | 'place'>('part');
  const [selectedCode, setSelectedCode] = useState(parts[0]?.code ?? '');
  const groups = groupParts(parts);
  const cutList = useMemo(
    () =>
      generateWoodenCutList(
        KING_BED_SPEC.dimensionsMm,
        KING_BED_SPEC.companionSideTable.dimensionsMm
      ),
    []
  );
  const selectedSpec = cutList.find((part) => part.partCode === selectedCode);
  const selectedView = parts.find((part) => part.code === selectedCode);
  const viewMode = mode === 'place' ? 'xray' : 'part';

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] tracking-[0.16em] text-[#78716C] uppercase">Sizes in mm</p>
        <div className="inline-flex rounded-full border border-[#DCD5CA] bg-[#FAF8F4] p-0.5" role="group" aria-label="Part image">
          <button
            type="button"
            aria-pressed={mode === 'part'}
            onClick={() => setMode('part')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              mode === 'part' ? 'bg-[#1C1917] text-[#FAF8F4]' : 'text-[#57534E]'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            Part
          </button>
          <button
            type="button"
            aria-pressed={mode === 'place'}
            onClick={() => setMode('place')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              mode === 'place' ? 'bg-[#1C1917] text-[#FAF8F4]' : 'text-[#57534E]'
            }`}
          >
            <ScanLine className="h-3.5 w-3.5" />
            Place
          </button>
        </div>
      </div>

      {selectedSpec && (
        <div
          className="relative mb-8 overflow-hidden rounded-2xl border border-[#DED8CE] bg-[#EFEAE1]"
          aria-label={`${selectedView?.name ?? 'Part'} of ${item.name}`}
        >
          <PartPreview3D
            part={selectedSpec}
            viewMode={viewMode}
            variant={KING_BED_SPEC.finishes[finish]}
            bedDims={KING_BED_SPEC.dimensionsMm}
            tableDims={KING_BED_SPEC.companionSideTable.dimensionsMm}
            className="h-[62vh] min-h-[380px] w-full touch-none lg:h-[560px]"
          />
          {selectedView && (
            <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#FAF8F4]/95 px-3 py-1 text-sm font-medium text-[#1C1917]">
              {selectedView.name}
              <span className="ml-2 font-mono text-xs">×{selectedView.qty}</span>
            </p>
          )}
        </div>
      )}

      <div className="space-y-8">
        {groups.map((group) => (
          <section key={group.name} aria-label={group.name}>
            <h2 className="mb-3 font-mono text-[11px] tracking-[0.18em] text-[#78716C] uppercase">{group.name}</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {group.parts.map((part) => {
                const src =
                  mode === 'part'
                    ? getPartImageSrc(part.code, finish)
                    : getPartXRayImageSrc(part.code, finish);
                const selected = part.code === selectedCode;
                return (
                  <button
                    key={part.code}
                    type="button"
                    onClick={() => setSelectedCode(part.code)}
                    aria-pressed={selected}
                    className="min-w-0 text-left"
                  >
                    <div
                      className={`relative overflow-hidden rounded-xl bg-[#E8E2D8] ring-2 ${
                        selected ? 'ring-[#1C1917]' : 'ring-transparent'
                      }`}
                    >
                      <img
                        src={src}
                        alt=""
                        className="aspect-[3/2] w-full object-contain"
                      />
                      <span className="absolute top-2 right-2 rounded-full bg-[#FAF8F4]/95 px-2 py-0.5 font-mono text-[11px] font-medium text-[#1C1917]">
                        ×{part.qty}
                      </span>
                    </div>
                    <p className="mt-2 px-0.5 text-sm font-medium text-[#1C1917]">{part.name}</p>
                    <p className="mt-0.5 px-0.5 font-mono text-[10px] text-[#78716C]">{part.size}</p>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
