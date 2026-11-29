import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Compass,
  FileText,
  Hammer,
  Instagram,
  Layers,
  Ruler,
  ShieldCheck,
} from 'lucide-react';
import { KING_BED_SPEC } from './data/kingBedSpec';
import { generateWoodenCutList, getRequiredPartQty } from './data/woodCutList';
import { FinishId, MeasurementUnit, SideTableConfig } from './types/product';
import { formatDualLength, formatLength, formatPriceINR } from './utils/units';
import { BedViewer3D } from './components/BedViewer3D';
import { RenderedGallery } from './components/RenderedGallery';
import { OrthographicBlueprints } from './components/OrthographicBlueprints';
import { BrochureInquiryModal } from './components/BrochureInquiryModal';
import { ProductionPartsTracker } from './components/ProductionPartsTracker';

export const App: React.FC = () => {
  const product = KING_BED_SPEC;

  // Support URL query ?variant=dark or ?variant=light for future Instagram product deep-links
  const [activeFinish, setActiveFinish] = useState<FinishId>(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('variant');
      if (param === 'dark' || param === 'light') return param;
    }
    return 'light';
  });

  const [activeTab, setActiveTab] = useState<'brochure' | 'production'>(() => {
    if (typeof window !== 'undefined') {
      const tabParam = new URLSearchParams(window.location.search).get('tab');
      if (tabParam === 'production') return 'production';
    }
    return 'brochure';
  });

  const [unit, setUnit] = useState<MeasurementUnit>(() => {
    if (
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('tab') === 'production'
    ) {
      return 'mm';
    }
    return 'in';
  });
  const [suiteConfig, setSuiteConfig] = useState<SideTableConfig>('pair');
  const [inquiryOpen, setInquiryOpen] = useState(false);

  // Dev-only automated studio render generator hook (?captureRenders=1 or ?capturePartRenders=1)
  const [renderStatus, setRenderStatus] = useState<string | null>(null);
  useEffect(() => {
    if (!import.meta.env.DEV || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('captureRenders') === '1') {
      setRenderStatus('Starting studio render pass...');
      import('./three/studioPhotoRenderer').then(({ generateAllStudioRenders }) => {
        generateAllStudioRenders((msg) => setRenderStatus(msg))
          .then((files) => {
            setRenderStatus(`DONE: Saved ${files.length} studio renders`);
          })
          .catch((err) => {
            setRenderStatus(`ERROR: ${String(err)}`);
          });
      });
    } else if (params.get('capturePartRenders') === '1') {
      setRenderStatus('Starting part renders pass...');
      import('./three/partPhotoRenderer').then(({ generateAllPartStudioRenders }) => {
        generateAllPartStudioRenders((msg) => setRenderStatus(msg))
          .then((count) => {
            setRenderStatus(`DONE: Saved ${count} part renders`);
          })
          .catch((err) => {
            setRenderStatus(`ERROR: ${String(err)}`);
          });
      });
    }
  }, []);

  // Keep URL query synced gently for shareable Light/Dark brochure links
  const handleFinishChange = (next: FinishId) => {
    setActiveFinish(next);
    if (typeof window !== 'undefined' && !window.location.search.includes('captureRenders')) {
      const url = new URL(window.location.href);
      url.searchParams.set('variant', next);
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleTabChange = (nextTab: 'brochure' | 'production') => {
    setActiveTab(nextTab);
    if (nextTab === 'production' && unit === 'in') {
      setUnit('mm');
    }
    if (typeof window !== 'undefined' && !window.location.search.includes('captureRenders')) {
      const url = new URL(window.location.href);
      if (nextTab === 'production') {
        url.searchParams.set('tab', 'production');
      } else {
        url.searchParams.delete('tab');
      }
      window.history.replaceState({}, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentVariant = product.finishes[activeFinish];
  const d = product.dimensionsMm;
  const st = product.companionSideTable;
  const stDims = st.dimensionsMm;

  const totalWoodPartsCount = generateWoodenCutList(d, stDims).reduce(
    (sum, part) => sum + getRequiredPartQty(part, suiteConfig, 1),
    0
  );

  const suitePriceINR =
    product.commerce.indicativePriceINR +
    (suiteConfig === 'single'
      ? st.singlePriceINR
      : suiteConfig === 'pair'
        ? st.pairPriceINR
        : 0);

  if (renderStatus) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#1C1917] p-8 text-[#FAF8F4]">
        <p className="font-mono text-xs tracking-widest text-[#A8A29E] uppercase">
          Jatayu Studio Offscreen Renderer
        </p>
        <h1 className="mt-2 font-serif text-3xl" data-testid="render-status">
          {renderStatus}
        </h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F3EE] pb-24 text-[#1C1917] lg:pb-0">
      {/* Top Editorial Navigation */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E3DDD3] bg-[#F6F3EE]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Brand Emblem + Wordmark */}
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1C1917]/20 bg-[#1C1917] text-[#FAF8F4]">
              {/* Stylized Jatayu Wing Geometry */}
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-none stroke-current" strokeWidth="1.6">
                <path d="M3 9.5L12 14L21 9.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6.5 14L12 17L17.5 14" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="12" y1="6" x2="12" y2="19" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <span className="block font-serif text-xl leading-none font-semibold tracking-[0.14em] uppercase">
                Jatayu
              </span>
              <span className="block font-mono text-[9.5px] tracking-[0.2em] text-[#78716C] uppercase">
                Architectural Furniture
              </span>
            </div>
          </a>

          {/* Primary Mode Tabs + Section Links */}
          <div className="hidden items-center gap-5 md:flex">
            <div className="inline-flex rounded-full border border-[#DCD5CA] bg-[#EFEBE3] p-1">
              <button
                type="button"
                onClick={() => handleTabChange('brochure')}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  activeTab === 'brochure'
                    ? 'bg-[#1C1917] text-[#FAF8F4] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Brochure & 3D Studio
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('production')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  activeTab === 'production'
                    ? 'bg-[#1C1917] text-[#FAF8F4] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Hammer className="h-3 w-3" />
                <span>Parts & Production</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                    activeTab === 'production'
                      ? 'bg-white/20 text-[#FAF8F4]'
                      : 'bg-[#DFD8CC] text-[#292524]'
                  }`}
                >
                  {totalWoodPartsCount}
                </span>
              </button>
            </div>

            {activeTab === 'brochure' && (
              <nav className="hidden items-center gap-5 text-xs font-medium text-[#57534E] xl:flex">
                <a href="#studio-3d" className="transition hover:text-[#1C1917]">
                  3D Design
                </a>
                <a href="#photographs" className="transition hover:text-[#1C1917]">
                  Photographs
                </a>
                <a href="#dimensions" className="transition hover:text-[#1C1917]">
                  Dimensions
                </a>
                <a href="#specifications" className="transition hover:text-[#1C1917]">
                  Specs
                </a>
              </nav>
            )}
          </div>

          {/* Header Right Controls */}
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center rounded-full border border-[#DCD5CA] bg-[#FAF8F4] p-0.5 sm:inline-flex">
              {(['light', 'dark'] as FinishId[]).map((fid) => (
                <button
                  key={fid}
                  type="button"
                  onClick={() => handleFinishChange(fid)}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    activeFinish === fid
                      ? 'bg-[#1C1917] text-[#FAF8F4]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: product.finishes[fid].swatchHex }}
                  />
                  <span className="capitalize">{fid}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setInquiryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FAF8F4] transition hover:bg-[#312C29]"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Brochure Dossier</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        {/* Top Breadcrumb / Edition Strip */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD5] pb-4">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#78716C]">
            <span className="rounded-md bg-[#EAE4DA] px-2 py-0.5 font-medium text-[#1C1917]">
              {product.editionNumber}
            </span>
            <span>·</span>
            <span>{product.collectionName}</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">{product.category}</span>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-[#57534E]">
            <span>SKU: {currentVariant.sku}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-amber-900">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-700" />
              {activeTab === 'production' ? 'Workshop BOM Mode' : 'Brochure Mode'}
            </span>
          </div>
        </div>

        {/* Mobile Mode Tab Switcher (< md) */}
        <div className="no-print mb-6 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#DCD5CA] bg-[#EFEBE3] p-1 md:hidden">
          <button
            type="button"
            onClick={() => handleTabChange('brochure')}
            className={`rounded-xl py-2 text-xs font-medium transition ${
              activeTab === 'brochure'
                ? 'bg-[#1C1917] text-[#FAF8F4] shadow-xs'
                : 'text-[#57534E]'
            }`}
          >
            Brochure & 3D Studio
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('production')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition ${
              activeTab === 'production'
                ? 'bg-[#1C1917] text-[#FAF8F4] shadow-xs'
                : 'text-[#57534E]'
            }`}
          >
            <Hammer className="h-3.5 w-3.5" />
            <span>Parts & Production ({totalWoodPartsCount})</span>
          </button>
        </div>

        {activeTab === 'production' ? (
          <ProductionPartsTracker
            product={product}
            activeFinish={activeFinish}
            onFinishChange={handleFinishChange}
            sideTableConfig={suiteConfig}
            onSideTableConfigChange={setSuiteConfig}
            unit={unit}
            onUnitChange={setUnit}
          />
        ) : (
          <>
        {/* HERO ATELIER: 3D Interactive Viewer + Product Brochure Configurator */}
        <section id="studio-3d" className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left 8 Cols: Interactive 3D Three.js Viewer */}
          <div className="min-w-0 lg:col-span-8">
            <BedViewer3D
              dimensionsMm={product.dimensionsMm}
              sideTableDims={stDims}
              finishes={product.finishes}
              activeFinish={activeFinish}
              onFinishChange={handleFinishChange}
              suiteConfig={suiteConfig}
              onSuiteConfigChange={setSuiteConfig}
              unit={unit}
              onUnitChange={setUnit}
            />

            {/* Architectural Story Callout beneath 3D Viewer */}
            <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-[#E2DCD2] bg-[#FAF8F4] p-5 sm:grid-cols-3">
              <div>
                <p className="font-mono text-[11px] text-[#78716C] uppercase">Mattress Standard</p>
                <p className="mt-0.5 font-serif text-xl font-medium text-[#1C1917]">
                  King 78" × 72"
                </p>
                <p className="text-xs text-[#57534E]">
                  {formatLength(d.mattressLengthMm, 'mm')} × {formatLength(d.mattressWidthMm, 'mm')} cavity
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] text-[#78716C] uppercase">Frame Footprint</p>
                <p className="mt-0.5 font-serif text-xl font-medium text-[#1C1917]">
                  {formatLength(d.overallLengthMm, unit)} × {formatLength(d.overallWidthMm, unit)}
                </p>
                <p className="text-xs text-[#57534E]">
                  Headboard H: {formatLength(d.headboardHeightMm, unit)} · Rail: {formatLength(d.platformTopHeightMm, unit)}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] text-[#78716C] uppercase">Construction</p>
                <p className="mt-0.5 font-serif text-xl font-medium text-[#1C1917]">
                  100% Solid Timber
                </p>
                <p className="text-xs text-[#57534E]">
                  14 hardwood slats · brass tenon pins · 480 kg load
                </p>
              </div>
            </div>
          </div>

          {/* Right 4 Cols: Product Title, Two-Color Selector & Brochure Actions */}
          <aside className="rounded-2xl border border-[#DFD8CC] bg-[#FAF8F4] p-6 shadow-xs lg:sticky lg:top-20 lg:col-span-4">
            <p className="font-mono text-[11px] tracking-widest text-[#78716C] uppercase">
              Flagship Bedroom Piece
            </p>
            <h1 className="mt-1 font-serif text-3xl leading-tight font-medium text-[#1C1917] sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{product.summary}</p>

            {/* Price & Atelier Lead Time */}
            <div className="mt-5 flex items-baseline justify-between border-y border-[#E7E1D6] py-3.5">
              <div>
                <span className="block font-mono text-[10px] text-[#78716C] uppercase">
                  Indicative Atelier Price
                </span>
                <span className="font-serif text-2xl font-semibold text-[#1C1917]">
                  {formatPriceINR(suitePriceINR)}
                </span>
                {suiteConfig !== 'none' && (
                  <span className="mt-0.5 block font-mono text-[10px] text-[#78716C]">
                    Bed {formatPriceINR(product.commerce.indicativePriceINR)} +{' '}
                    {suiteConfig === 'pair' ? 'Pair' : '1×'}{' '}
                    {formatPriceINR(suiteConfig === 'pair' ? st.pairPriceINR : st.singlePriceINR)} tables
                  </span>
                )}
              </div>
              <div className="text-right">
                <span className="block font-mono text-[11px] font-medium text-[#292524]">
                  {product.commerce.leadTimeWeeks}
                </span>
                <span className="block text-xs text-[#78716C]">
                  {product.commerce.warrantyYears}-Year Structural Warranty
                </span>
              </div>
            </div>

            {/* Bedroom Suite Configuration */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-[#1C1917] uppercase">
                  Bedroom Suite Layout
                </span>
                <span className="font-mono text-[10px] text-[#78716C]">
                  SKU {currentVariant.sideTableSku}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'none' as SideTableConfig, label: 'Bed Only', sub: 'Frame only' },
                    {
                      id: 'single' as SideTableConfig,
                      label: '+1 Table',
                      sub: formatPriceINR(st.singlePriceINR),
                    },
                    {
                      id: 'pair' as SideTableConfig,
                      label: '+Pair',
                      sub: formatPriceINR(st.pairPriceINR),
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSuiteConfig(opt.id)}
                    className={`rounded-xl border px-2 py-2 text-center transition ${
                      suiteConfig === opt.id
                        ? 'border-[#1C1917] bg-[#F3EFE7] ring-1 ring-[#1C1917]'
                        : 'border-[#E2DCD2] bg-white/70 hover:border-[#BDB5A8]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#1C1917]">{opt.label}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#78716C]">{opt.sub}</p>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] leading-snug text-[#57534E]">
                {st.name}: {formatLength(stDims.widthMm, unit)} × {formatLength(stDims.depthMm, unit)} ×{' '}
                {formatLength(stDims.heightMm, unit)} — {st.summary}
              </p>
            </div>

            {/* Strictly Two Color Variations: 1 Light, 1 Dark */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-[#1C1917] uppercase">
                  Timber Finish (2 Variations)
                </span>
                <span className="font-mono text-xs text-[#57534E]">{currentVariant.name}</span>
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-2.5">
                {(['light', 'dark'] as FinishId[]).map((fid) => {
                  const v = product.finishes[fid];
                  const selected = activeFinish === fid;
                  return (
                    <button
                      key={fid}
                      type="button"
                      onClick={() => handleFinishChange(fid)}
                      className={`flex items-start gap-3.5 rounded-xl border p-3.5 text-left transition ${
                        selected
                          ? 'border-[#1C1917] bg-[#F3EFE7] ring-1 ring-[#1C1917]'
                          : 'border-[#E2DCD2] bg-white/70 hover:border-[#BDB5A8]'
                      }`}
                    >
                      {/* Dual Swatch: Solid Wood + Headboard Upholstery */}
                      <div className="relative mt-0.5 flex shrink-0">
                        <span
                          className="h-8 w-8 rounded-full border border-black/20 shadow-inner"
                          style={{ backgroundColor: v.swatchHex }}
                          title={v.timberSpecies}
                        />
                        <span
                          className="-ml-2.5 h-8 w-8 rounded-full border border-black/15 shadow-xs"
                          style={{ backgroundColor: v.secondarySwatchHex }}
                          title={v.upholsteryName}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#1C1917]">{v.shortLabel}</p>
                          {selected && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1C1917]" />}
                        </div>
                        <p className="mt-0.5 text-xs leading-snug text-[#57534E]">{v.tagline}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Material Breakdown */}
            <div className="mt-4 space-y-1.5 rounded-xl bg-[#F2EDE4] p-3.5 text-xs text-[#44403C]">
              <p>
                <span className="font-medium text-[#1C1917]">Timber:</span>{' '}
                {currentVariant.timberSpecies}
              </p>
              <p>
                <span className="font-medium text-[#1C1917]">Finish:</span>{' '}
                {currentVariant.oilFinish}
              </p>
              <p>
                <span className="font-medium text-[#1C1917]">Cushions:</span>{' '}
                {currentVariant.upholsteryName}
              </p>
              <button
                type="button"
                onClick={() => handleTabChange('production')}
                className="no-print mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#1C1917] underline decoration-[#BDB5A8] underline-offset-4 transition hover:decoration-[#1C1917]"
              >
                <Hammer className="h-3 w-3" />
                <span>Open {totalWoodPartsCount}-Part Millwork Cut-List & Production Tracker →</span>
              </button>
            </div>

            {/* Primary Brochure CTA (Commerce intentionally disconnected) */}
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setInquiryOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1C1917] px-5 py-3.5 text-sm font-medium text-[#FAF8F4] transition hover:bg-[#2F2A27]"
              >
                <span>Inquire / Reserve Commission</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            {/* Future Instagram / Meta Commerce Readiness Card */}
            <div className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-[#D3CBBF] px-3.5 py-2.5 text-[11px] text-[#57534E]">
              <div className="flex items-center gap-2">
                <Instagram className="h-3.5 w-3.5 text-[#1C1917]" />
                <span>Instagram Shop ({product.commerce.instagramHandle})</span>
              </div>
              <span className="rounded-full bg-[#EAE4DA] px-2 py-0.5 font-mono text-[10px] text-[#44403C]">
                API Staged
              </span>
            </div>
          </aside>
        </section>

        {/* SECTION 2: STUDIO RENDERED PHOTOGRAPHS */}
        <section id="photographs" className="mt-20 scroll-mt-24 border-t border-[#E3DDD3] pt-14">
          <RenderedGallery
            photos={product.renderedPhotos}
            activeFinish={activeFinish}
            finishes={product.finishes}
            onFinishChange={handleFinishChange}
          />
        </section>

        {/* SECTION 3: EXACT MEASUREMENTS & ORTHOGRAPHIC CAD BLUEPRINTS */}
        <section id="dimensions" className="mt-20 scroll-mt-24 border-t border-[#E3DDD3] pt-14">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs tracking-widest text-[#78716C] uppercase">
                Millimeter-Accurate Carpentry Specs
              </span>
              <h2 className="mt-1 font-serif text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl">
                Dimensions & Orthographic Drawings
              </h2>
            </div>

            {/* Global Unit Selector */}
            <div className="no-print flex items-center gap-2">
              <span className="font-mono text-xs text-[#78716C]">Display Units:</span>
              <div className="inline-flex rounded-full border border-[#DCD5CA] bg-[#FAF8F4] p-1 font-mono text-xs">
                {(
                  [
                    { id: 'in', label: 'Inches (in)' },
                    { id: 'cm', label: 'cm' },
                    { id: 'mm', label: 'mm' },
                  ] as Array<{ id: MeasurementUnit; label: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setUnit(item.id)}
                    className={`rounded-full px-3 py-1 transition ${
                      unit === item.id
                        ? 'bg-[#1C1917] text-[#FAF8F4]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 6 Key Measurement Cards */}
          <div className="mb-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {[
              {
                label: 'Overall Length',
                value: formatDualLength(d.overallLengthMm, unit),
                note: 'Headboard to foot rail',
              },
              {
                label: suiteConfig === 'none' ? 'Overall Width' : 'Suite Span',
                value: formatDualLength(
                  suiteConfig === 'pair'
                    ? stDims.totalSuiteWidthPairMm
                    : suiteConfig === 'single'
                      ? stDims.totalSuiteWidthSingleMm
                      : d.overallWidthMm,
                  unit
                ),
                note:
                  suiteConfig === 'none'
                    ? 'Outer rail to outer rail'
                    : `Bed + ${suiteConfig === 'pair' ? 'pair' : '1'} Garud nightstand(s)`,
              },
              {
                label: 'Nightstand',
                value: `${formatLength(stDims.widthMm, unit)} × ${formatLength(stDims.depthMm, unit)}`,
                note: `${formatLength(stDims.heightMm, unit)} tray height · 190 mm shelf datum`,
              },
              {
                label: 'King Mattress',
                value: `${formatLength(d.mattressLengthMm, unit)} × ${formatLength(d.mattressWidthMm, unit)}`,
                note: 'Standard 78" × 72" King',
              },
              {
                label: 'Headboard H',
                value: formatDualLength(d.headboardHeightMm, unit),
                note: '6.5° reading recline',
              },
              {
                label: 'Platform Rail H',
                value: formatDualLength(d.platformTopHeightMm, unit),
                note: `${formatLength(d.sleepingSurfaceHeightMm, unit)} w/ 10" mattress`,
              },
              {
                label: 'Floor Clearance',
                value: formatDualLength(d.underbedClearanceMm, unit),
                note: 'Robot-vacuum friendly',
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-[#DFD9CE] bg-[#FAF8F4] p-4"
              >
                <span className="block font-mono text-[10.5px] text-[#78716C] uppercase">
                  {card.label}
                </span>
                <span className="mt-1.5 block font-mono text-sm font-semibold text-[#1C1917] sm:text-base">
                  {card.value}
                </span>
                <span className="mt-1 block text-[11px] text-[#57534E]">{card.note}</span>
              </div>
            ))}
          </div>

          {/* 3 Orthographic Blueprints */}
          <OrthographicBlueprints
            dims={product.dimensionsMm}
            sideTableDims={stDims}
            suiteConfig={suiteConfig}
            unit={unit}
          />
        </section>

        {/* SECTION 4: FULL ENGINEERING & MATERIAL SPECIFICATION SHEET */}
        <section id="specifications" className="mt-20 scroll-mt-24 border-t border-[#E3DDD3] pt-14 pb-20">
          <div className="mb-10 max-w-2xl">
            <span className="font-mono text-xs tracking-widest text-[#78716C] uppercase">
              Technical Dossier · Edition 01
            </span>
            <h2 className="mt-1 font-serif text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl">
              Complete Product Specifications
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{product.story}</p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Group 1: Structure */}
            <div className="rounded-2xl border border-[#DFD9CE] bg-[#FAF8F4] p-6">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#E7E1D6] pb-3.5">
                <Compass className="h-4 w-4 text-[#1C1917]" />
                <h3 className="font-serif text-2xl font-medium text-[#1C1917]">
                  01 · Structure & Joinery
                </h3>
              </div>
              <dl className="space-y-4">
                {product.engineeringSpecs.structure.map((s) => (
                  <div key={s.label}>
                    <dt className="font-mono text-xs font-medium text-[#1C1917] uppercase">
                      {s.label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-[#292524]">{s.value}</dd>
                    {s.detail && <p className="mt-0.5 text-xs text-[#78716C]">{s.detail}</p>}
                  </div>
                ))}
              </dl>
            </div>

            {/* Group 2: Materials */}
            <div className="rounded-2xl border border-[#DFD9CE] bg-[#FAF8F4] p-6">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#E7E1D6] pb-3.5">
                <Layers className="h-4 w-4 text-[#1C1917]" />
                <h3 className="font-serif text-2xl font-medium text-[#1C1917]">
                  02 · Solid Timber & Upholstery
                </h3>
              </div>
              <dl className="space-y-4">
                {product.engineeringSpecs.materialsAndCraft.map((s) => (
                  <div key={s.label}>
                    <dt className="font-mono text-xs font-medium text-[#1C1917] uppercase">
                      {s.label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-[#292524]">{s.value}</dd>
                    {s.detail && <p className="mt-0.5 text-xs text-[#78716C]">{s.detail}</p>}
                  </div>
                ))}
              </dl>
            </div>

            {/* Group 3: Mattress & Ergonomics */}
            <div className="rounded-2xl border border-[#DFD9CE] bg-[#FAF8F4] p-6">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#E7E1D6] pb-3.5">
                <Ruler className="h-4 w-4 text-[#1C1917]" />
                <h3 className="font-serif text-2xl font-medium text-[#1C1917]">
                  03 · Mattress Fit & Ergonomics
                </h3>
              </div>
              <dl className="space-y-4">
                {product.engineeringSpecs.mattressAndErgonomics.map((s) => (
                  <div key={s.label}>
                    <dt className="font-mono text-xs font-medium text-[#1C1917] uppercase">
                      {s.label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-[#292524]">{s.value}</dd>
                    {s.detail && <p className="mt-0.5 text-xs text-[#78716C]">{s.detail}</p>}
                  </div>
                ))}
              </dl>
            </div>

            {/* Group 4: Delivery & Warranty */}
            <div className="rounded-2xl border border-[#DFD9CE] bg-[#FAF8F4] p-6">
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#E7E1D6] pb-3.5">
                <ShieldCheck className="h-4 w-4 text-[#1C1917]" />
                <h3 className="font-serif text-2xl font-medium text-[#1C1917]">
                  04 · Delivery, Assembly & Care
                </h3>
              </div>
              <dl className="space-y-4">
                {product.engineeringSpecs.deliveryAndAssembly.map((s) => (
                  <div key={s.label}>
                    <dt className="font-mono text-xs font-medium text-[#1C1917] uppercase">
                      {s.label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-[#292524]">{s.value}</dd>
                    {s.detail && <p className="mt-0.5 text-xs text-[#78716C]">{s.detail}</p>}
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-[#DFD9CE] bg-[#FAF8F4] p-6">
            <div className="mb-4 flex flex-col gap-2 border-b border-[#E7E1D6] pb-3.5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="font-mono text-xs tracking-widest text-[#78716C] uppercase">
                  Companion Piece · Matched Grain Batch
                </span>
                <h3 className="font-serif text-2xl font-medium text-[#1C1917]">{st.name}</h3>
              </div>
              <p className="font-mono text-xs text-[#57534E]">
                {formatLength(stDims.widthMm, unit)} × {formatLength(stDims.depthMm, unit)} ×{' '}
                {formatLength(stDims.heightMm, unit)} · Pair {formatPriceINR(st.pairPriceINR)}
              </p>
            </div>
            <p className="text-sm text-[#57534E]">{st.subtitle}</p>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              {st.specs.map((s) => (
                <div key={s.label}>
                  <dt className="font-mono text-xs font-medium text-[#1C1917] uppercase">{s.label}</dt>
                  <dd className="mt-0.5 text-sm font-medium text-[#292524]">{s.value}</dd>
                  {s.detail && <p className="mt-0.5 text-xs text-[#78716C]">{s.detail}</p>}
                </div>
              ))}
            </dl>
          </div>
        </section>
          </>
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#DFD9CE] bg-[#EFEBE3] py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-serif text-xl font-semibold tracking-[0.14em] text-[#1C1917] uppercase">
              Jatayu Furniture
            </p>
            <p className="mt-1 text-xs text-[#57534E]">
              {product.commerce.madeToOrderLocation} · Digital Product Brochure & 3D Spec Sheet
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[#57534E]">
            <span>{product.editionNumber}: The Garud King</span>
            <span>·</span>
            <span>Instagram Commerce Integration Ready ({product.commerce.instagramHandle})</span>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Brochure Bar */}
      <div className="no-print fixed right-0 bottom-0 left-0 z-30 border-t border-[#DCD5CA] bg-[#FAF8F4]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          {/* Quick Light / Dark Mobile Toggle */}
          <div className="inline-flex rounded-full border border-[#DCD5CA] bg-[#EFEBE4] p-0.5">
            {(['light', 'dark'] as FinishId[]).map((fid) => (
              <button
                key={fid}
                type="button"
                onClick={() => handleFinishChange(fid)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  activeFinish === fid
                    ? 'bg-[#1C1917] text-[#FAF8F4]'
                    : 'text-[#57534E]'
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-black/20"
                  style={{ backgroundColor: product.finishes[fid].swatchHex }}
                />
                <span className="capitalize">{fid}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setInquiryOpen(true)}
            className="flex-1 rounded-full bg-[#1C1917] px-4 py-2.5 text-center text-xs font-medium text-[#FAF8F4]"
          >
            Brochure & Specs · {formatPriceINR(suitePriceINR)}
          </button>
        </div>
      </div>

      {/* Brochure Dossier & Inquiry Modal */}
      <BrochureInquiryModal
        isOpen={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        product={product}
        activeFinish={activeFinish}
        unit={unit}
      />
    </div>
  );
};

export default App;
