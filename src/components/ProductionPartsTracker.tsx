import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Check,
  Expand,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  FinishId,
  MeasurementUnit,
  ProductBrochureSpec,
  SideTableConfig,
} from '../types/product';
import {
  PartTrackingRecord,
  PRODUCTION_STAGES,
  ProductionStage,
  SubAssemblyId,
  WoodenPartSpec,
} from '../types/bom';
import {
  generateWoodenCutList,
  getPartImageSrc,
  getPartXRayImageSrc,
  getRequiredPartQty,
} from '../data/woodCutList';
import { formatLength } from '../utils/units';
import { PartInspectorModal } from './PartInspectorModal';

interface ProductionPartsTrackerProps {
  product: ProductBrochureSpec;
  activeFinish: FinishId;
  onFinishChange: (finish: FinishId) => void;
  sideTableConfig: SideTableConfig;
  onSideTableConfigChange: (config: SideTableConfig) => void;
  unit: MeasurementUnit;
  onUnitChange: (unit: MeasurementUnit) => void;
}

const STORAGE_KEY = 'jatayu_furn_production_tracker_v1';

interface StoredProductionState {
  workOrderId: string;
  batchCount: number;
  records: Record<string, PartTrackingRecord>;
}

const COMPACT_STAGES: Array<{ id: ProductionStage; label: string }> = [
  { id: 'queued', label: 'Queue' },
  { id: 'milled', label: 'Mill' },
  { id: 'joinery', label: 'Join' },
  { id: 'sanded_oiled', label: 'Oil' },
  { id: 'qc_ready', label: 'Done' },
];

export const ProductionPartsTracker: React.FC<ProductionPartsTrackerProps> = ({
  product,
  activeFinish,
  onFinishChange,
  sideTableConfig,
  onSideTableConfigChange,
  unit,
  onUnitChange,
}) => {
  const [workOrderId, setWorkOrderId] = useState('WO-JTY-001');
  const [batchCount, setBatchCount] = useState(1);
  const [records, setRecords] = useState<Record<string, PartTrackingRecord>>({});
  const [assemblyFilter, setAssemblyFilter] = useState<'all' | SubAssemblyId>('all');
  const [stageFilter, setStageFilter] = useState<
    'all' | 'pending' | 'in_progress' | 'qc_ready'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [globalPhotoMode, setGlobalPhotoMode] = useState<'part' | 'xray'>('part');
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [inspectedItem, setInspectedItem] = useState<{
    part: WoodenPartSpec;
    requiredQty: number;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Hydrate persisted workshop state
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredProductionState;
        if (parsed.workOrderId) setWorkOrderId(parsed.workOrderId);
        if (typeof parsed.batchCount === 'number' && parsed.batchCount >= 1) {
          setBatchCount(parsed.batchCount);
        }
        if (parsed.records && typeof parsed.records === 'object') {
          setRecords(parsed.records);
        }
      }
    } catch {
      // Ignore storage parse errors
    }
  }, []);

  // Persist workshop tracking changes automatically
  useEffect(() => {
    try {
      const payload: StoredProductionState = {
        workOrderId,
        batchCount,
        records,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [workOrderId, batchCount, records]);

  const allParts = useMemo(
    () =>
      generateWoodenCutList(
        product.dimensionsMm,
        product.companionSideTable.dimensionsMm
      ),
    [product.dimensionsMm, product.companionSideTable.dimensionsMm]
  );

  const activePartsWithQty = useMemo(() => {
    return allParts
      .map((part) => ({
        part,
        requiredQty: getRequiredPartQty(part, sideTableConfig, batchCount),
      }))
      .filter((item) => item.requiredQty > 0);
  }, [allParts, sideTableConfig, batchCount]);

  const getRecord = (partCode: string, requiredQty: number): PartTrackingRecord => {
    const existing = records[partCode];
    if (!existing) {
      return { stage: 'queued', completedQty: 0 };
    }
    return {
      ...existing,
      completedQty: Math.min(requiredQty, Math.max(0, existing.completedQty)),
    };
  };

  const updatePartStage = (
    partCode: string,
    nextStage: ProductionStage,
    requiredQty: number
  ) => {
    setRecords((prev) => {
      const cur = prev[partCode] ?? { stage: 'queued', completedQty: 0 };
      let nextCompleted = cur.completedQty;
      if (nextStage === 'qc_ready') {
        nextCompleted = requiredQty;
      } else if (nextStage === 'queued') {
        nextCompleted = 0;
      }
      return {
        ...prev,
        [partCode]: {
          ...cur,
          stage: nextStage,
          completedQty: nextCompleted,
        },
      };
    });
  };

  const adjustCompletedQty = (
    partCode: string,
    delta: number,
    requiredQty: number
  ) => {
    setRecords((prev) => {
      const cur = prev[partCode] ?? { stage: 'queued', completedQty: 0 };
      const clamped = Math.min(requiredQty, Math.max(0, cur.completedQty + delta));
      let nextStage = cur.stage;
      if (clamped === requiredQty) {
        nextStage = 'qc_ready';
      } else if (clamped > 0 && cur.stage === 'queued') {
        nextStage = 'milled';
      } else if (clamped === 0 && cur.stage === 'qc_ready') {
        nextStage = 'sanded_oiled';
      }
      return {
        ...prev,
        [partCode]: {
          ...cur,
          stage: nextStage,
          completedQty: clamped,
        },
      };
    });
  };

  const togglePartComplete = (partCode: string, requiredQty: number) => {
    const cur = getRecord(partCode, requiredQty);
    if (cur.stage === 'qc_ready' && cur.completedQty === requiredQty) {
      updatePartStage(partCode, 'queued', requiredQty);
    } else {
      updatePartStage(partCode, 'qc_ready', requiredQty);
    }
  };

  const summary = useMemo(() => {
    let totalPieces = 0;
    let qcReadyPieces = 0;
    let weightedProgressSum = 0;
    let netVolumeMm3 = 0;

    for (const { part, requiredQty } of activePartsWithQty) {
      totalPieces += requiredQty;
      const rec = records[part.partCode] ?? { stage: 'queued', completedQty: 0 };
      const clampedQty = Math.min(requiredQty, Math.max(0, rec.completedQty));
      qcReadyPieces += rec.stage === 'qc_ready' ? requiredQty : clampedQty;

      const stageMeta =
        PRODUCTION_STAGES.find((s) => s.id === rec.stage) ?? PRODUCTION_STAGES[0];
      const qtyRatio = requiredQty > 0 ? clampedQty / requiredQty : 0;
      const partProgress = Math.max(
        stageMeta.progressWeight * 0.75,
        qtyRatio * 0.85,
        rec.stage === 'qc_ready' ? 1 : 0
      );
      weightedProgressSum += partProgress * requiredQty;
      netVolumeMm3 += part.lengthMm * part.widthMm * part.thicknessMm * requiredQty;
    }

    const netCubicFeet = (netVolumeMm3 / 1e9) * 35.3147;
    const roughCubicFeet = netCubicFeet * 1.28;
    const overallPercent =
      totalPieces > 0 ? Math.round((weightedProgressSum / totalPieces) * 100) : 0;

    return {
      uniqueSkus: activePartsWithQty.length,
      totalPieces,
      qcReadyPieces,
      overallPercent,
      netCubicFeet,
      roughCubicFeet,
    };
  }, [activePartsWithQty, records]);

  const filteredParts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activePartsWithQty.filter(({ part, requiredQty }) => {
      if (assemblyFilter !== 'all' && part.subAssembly !== assemblyFilter) {
        return false;
      }
      const rec = getRecord(part.partCode, requiredQty);
      if (stageFilter === 'pending' && rec.stage !== 'queued') return false;
      if (
        stageFilter === 'in_progress' &&
        (rec.stage === 'queued' || rec.stage === 'qc_ready')
      ) {
        return false;
      }
      if (stageFilter === 'qc_ready' && rec.stage !== 'qc_ready') return false;

      if (q) {
        const hay = `${part.partCode} ${part.name} ${part.subAssemblyLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePartsWithQty, assemblyFilter, stageFilter, searchQuery, records]);

  const formatDim = (part: WoodenPartSpec) => {
    return `${formatLength(part.lengthMm, unit)} × ${formatLength(
      part.widthMm,
      unit
    )} × ${formatLength(part.thicknessMm, unit)}`;
  };

  const handleResetProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    setRecords({});
    setConfirmReset(false);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Compact Workshop Controls + KPI Strip */}
      <div className="rounded-2xl border border-[#DFD8CC] bg-[#FAF8F4] p-4 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-2xl font-medium text-[#1C1917] sm:text-3xl">
              Wooden Parts & Production
            </h1>
            <input
              type="text"
              value={workOrderId}
              onChange={(e) => setWorkOrderId(e.target.value)}
              aria-label="Work order ID"
              className="w-28 rounded-lg border border-[#DCD5CA] bg-white px-2.5 py-1 font-mono text-xs font-medium text-[#1C1917] outline-none focus:border-[#1C1917]"
            />
          </div>

          {/* Picture Mode Switcher: Part Cutout vs Where It Fits */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[#DCD5CA] bg-[#EFEBE3] p-1">
              <button
                type="button"
                onClick={() => {
                  setGlobalPhotoMode('part');
                  setFlippedCards({});
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                  globalPhotoMode === 'part'
                    ? 'bg-[#1C1917] text-[#FAF8F4]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Box className="h-3.5 w-3.5" />
                <span>Part Photo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setGlobalPhotoMode('xray');
                  setFlippedCards({});
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                  globalPhotoMode === 'xray'
                    ? 'bg-[#1C1917] text-[#FAF8F4]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Where It Fits</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetProgress}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                confirmReset
                  ? 'border-red-800 bg-red-900 text-white'
                  : 'border-[#DCD5CA] bg-white text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{confirmReset ? 'Confirm Reset' : 'Reset'}</span>
            </button>
          </div>
        </div>

        {/* Scope, Timber, Batch, Units & 4 Compact Numbers */}
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E6E0D5] pt-4 sm:grid-cols-4 lg:grid-cols-8">
          {/* Scope */}
          <div className="col-span-2">
            <span className="block font-mono text-[10px] text-[#78716C] uppercase">Scope</span>
            <div className="mt-1 grid grid-cols-3 gap-1 rounded-xl border border-[#DCD5CA] bg-[#F2EDE4] p-0.5 text-xs">
              {(
                [
                  { id: 'none', label: 'Bed' },
                  { id: 'single', label: '+1 Tbl' },
                  { id: 'pair', label: '+Pair' },
                ] as Array<{ id: SideTableConfig; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSideTableConfigChange(opt.id)}
                  className={`rounded-lg py-1 font-medium transition ${
                    sideTableConfig === opt.id
                      ? 'bg-[#1C1917] text-[#FAF8F4]'
                      : 'text-[#57534E]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Wood */}
          <div className="col-span-2">
            <span className="block font-mono text-[10px] text-[#78716C] uppercase">Wood</span>
            <div className="mt-1 grid grid-cols-2 gap-1 rounded-xl border border-[#DCD5CA] bg-[#F2EDE4] p-0.5 text-xs">
              {(['light', 'dark'] as FinishId[]).map((fid) => (
                <button
                  key={fid}
                  type="button"
                  onClick={() => onFinishChange(fid)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-1 font-medium transition ${
                    activeFinish === fid
                      ? 'bg-[#1C1917] text-[#FAF8F4]'
                      : 'text-[#57534E]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: product.finishes[fid].swatchHex }}
                  />
                  <span>{fid === 'light' ? 'Ash' : 'Teak'}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Batch + Units */}
          <div className="col-span-2 flex items-end gap-2">
            <div>
              <span className="block font-mono text-[10px] text-[#78716C] uppercase">Batch</span>
              <div className="mt-1 inline-flex items-center rounded-xl border border-[#DCD5CA] bg-white">
                <button
                  type="button"
                  onClick={() => setBatchCount((c) => Math.max(1, c - 1))}
                  className="px-2 py-1.5 text-[#57534E] hover:text-[#1C1917]"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="min-w-[2rem] text-center font-mono text-xs font-semibold">
                  {batchCount}×
                </span>
                <button
                  type="button"
                  onClick={() => setBatchCount((c) => Math.min(50, c + 1))}
                  className="px-2 py-1.5 text-[#57534E] hover:text-[#1C1917]"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div className="flex-1">
              <span className="block font-mono text-[10px] text-[#78716C] uppercase">Units</span>
              <div className="mt-1 grid grid-cols-3 rounded-xl border border-[#DCD5CA] bg-[#F2EDE4] p-0.5 font-mono text-[11px]">
                {(['mm', 'cm', 'in'] as MeasurementUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => onUnitChange(u)}
                    className={`rounded-lg py-1 transition ${
                      unit === u ? 'bg-[#1C1917] text-[#FAF8F4]' : 'text-[#57534E]'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick KPIs */}
          <div className="col-span-1 rounded-xl bg-[#F2EDE4] px-3 py-2">
            <span className="block font-mono text-[10px] text-[#78716C] uppercase">Parts</span>
            <span className="font-mono text-sm font-semibold text-[#1C1917]">
              {summary.qcReadyPieces}/{summary.totalPieces}
            </span>
          </div>

          <div className="col-span-1 rounded-xl bg-[#F2EDE4] px-3 py-2">
            <span className="block font-mono text-[10px] text-[#78716C] uppercase">Lumber</span>
            <span className="font-mono text-sm font-semibold text-[#1C1917]">
              {summary.roughCubicFeet.toFixed(1)} CFT
            </span>
          </div>
        </div>

        {/* Thin Live Progress Bar */}
        <div className="mt-3.5 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E6E0D5]">
            <div
              className="h-full rounded-full bg-emerald-800 transition-all duration-300"
              style={{ width: `${summary.overallPercent}%` }}
            />
          </div>
          <span className="font-mono text-xs font-semibold text-[#1C1917]">
            {summary.overallPercent}%
          </span>
        </div>
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `All (${summary.uniqueSkus})` },
              { id: 'bed_frame', label: 'Vault Rails' },
              { id: 'bed_storage', label: 'Storage & Lift' },
              { id: 'bed_support', label: 'Legs & Slats' },
              { id: 'bed_headboard', label: 'Headboard' },
              ...(sideTableConfig !== 'none'
                ? [{ id: 'side_table' as const, label: 'Side Tables' }]
                : []),
            ] as Array<{ id: 'all' | SubAssemblyId; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAssemblyFilter(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                assemblyFilter === tab.id
                  ? 'bg-[#1C1917] text-[#FAF8F4]'
                  : 'border border-[#DCD5CA] bg-[#FAF8F4] text-[#44403C] hover:bg-[#ECE6DD]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={stageFilter}
            onChange={(e) =>
              setStageFilter(
                e.target.value as 'all' | 'pending' | 'in_progress' | 'qc_ready'
              )
            }
            className="rounded-full border border-[#DCD5CA] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#292524] outline-none"
          >
            <option value="all">All Stages</option>
            <option value="pending">Queued</option>
            <option value="in_progress">In Progress</option>
            <option value="qc_ready">Done</option>
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="w-40 rounded-full border border-[#DCD5CA] bg-[#FAF8F4] py-1.5 pr-3 pl-8 text-xs text-[#1C1917] outline-none focus:border-[#1C1917]"
            />
          </div>
        </div>
      </div>

      {/* Visual Part Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredParts.map(({ part, requiredQty }) => {
          const rec = getRecord(part.partCode, requiredQty);
          const isDone = rec.stage === 'qc_ready';
          const isCardFlipped = flippedCards[part.partCode] ?? false;
          const effectiveMode = isCardFlipped
            ? globalPhotoMode === 'part'
              ? 'xray'
              : 'part'
            : globalPhotoMode;

          const imgSrc =
            effectiveMode === 'part'
              ? getPartImageSrc(part.partCode, activeFinish)
              : getPartXRayImageSrc(part.partCode, activeFinish);

          return (
            <div
              key={part.partCode}
              className={`group flex flex-col overflow-hidden rounded-2xl border transition ${
                isDone
                  ? 'border-emerald-800/40 bg-[#F4F8F5]'
                  : 'border-[#DED8CE] bg-[#FAF8F4] hover:border-[#BDB5A8]'
              }`}
            >
              {/* Visual Studio Picture of the Wooden Part */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EFEAE1]">
                <button
                  type="button"
                  onClick={() => setInspectedItem({ part, requiredQty })}
                  className="block h-full w-full cursor-pointer text-left"
                  title="Open Interactive 3D Part & Assembly View"
                >
                  <img
                    src={imgSrc}
                    alt={part.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                {/* Top-Left Part Code Pill */}
                <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-md bg-[#1C1917]/80 px-2 py-0.5 font-mono text-[10.5px] font-medium text-[#FAF8F4] backdrop-blur-xs">
                  {part.partCode}
                </span>

                {/* Top-Right Bold Quantity Badge */}
                <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-[#FAF8F4]/95 px-2.5 py-0.5 font-mono text-xs font-bold text-[#1C1917] shadow-xs">
                  ×{requiredQty}
                </span>

                {/* Bottom-Left Quick Flip (Part <-> Where It Fits) */}
                <button
                  type="button"
                  onClick={() =>
                    setFlippedCards((prev) => ({
                      ...prev,
                      [part.partCode]: !prev[part.partCode],
                    }))
                  }
                  className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border border-black/10 bg-[#FAF8F4]/90 px-2.5 py-1 text-[11px] font-medium text-[#1C1917] backdrop-blur-xs transition hover:bg-white"
                >
                  {effectiveMode === 'part' ? (
                    <>
                      <Layers className="h-3 w-3" />
                      <span>Where it fits</span>
                    </>
                  ) : (
                    <>
                      <Box className="h-3 w-3" />
                      <span>Part view</span>
                    </>
                  )}
                </button>

                {/* Bottom-Right Open 3D Button */}
                <button
                  type="button"
                  onClick={() => setInspectedItem({ part, requiredQty })}
                  className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-[#1C1917]/75 px-2.5 py-1 font-mono text-[10.5px] text-[#FAF8F4] backdrop-blur-xs transition hover:bg-[#1C1917]"
                >
                  <Expand className="h-3 w-3" />
                  <span>3D</span>
                </button>
              </div>

              {/* Minimal Low-Text Card Footer */}
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1C1917]">{part.name}</h3>
                    <button
                      type="button"
                      onClick={() => togglePartComplete(part.partCode, requiredQty)}
                      title={isDone ? 'Reset to Queued' : 'Mark All Done'}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                        isDone
                          ? 'border-emerald-800 bg-emerald-800 text-white'
                          : 'border-[#C4BCB0] bg-white text-transparent hover:border-[#1C1917]'
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[2.5]" />
                    </button>
                  </div>

                  {/* Crisp Single-Line Dimensions */}
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-xs font-medium text-[#292524]">
                      {formatDim(part)}
                    </span>
                    {part.profileNote && (
                      <span className="rounded bg-[#EFE9DF] px-1.5 py-0.5 font-mono text-[10px] text-[#57534E]">
                        {part.profileNote.replace('Lathe tapered ', '')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Piece Stepper + 5 Clean Stage Pills */}
                <div className="mt-3.5 space-y-2.5 border-t border-[#EAE4DA] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10.5px] text-[#78716C]">
                      Step 0{part.assemblyStep}
                    </span>

                    <div className="inline-flex items-center rounded-lg border border-[#D5CEC2] bg-white">
                      <button
                        type="button"
                        onClick={() =>
                          adjustCompletedQty(part.partCode, -1, requiredQty)
                        }
                        className="px-2 py-1 text-[#57534E] hover:text-[#1C1917]"
                        aria-label={`Decrease ${part.name}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[3.2rem] text-center font-mono text-xs font-semibold text-[#1C1917]">
                        {rec.completedQty} / {requiredQty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          adjustCompletedQty(part.partCode, 1, requiredQty)
                        }
                        className="px-2 py-1 text-[#57534E] hover:text-[#1C1917]"
                        aria-label={`Increase ${part.name}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* 5 Non-Truncated Stage Pills */}
                  <div className="grid grid-cols-5 gap-1 rounded-xl bg-[#EFEBE3] p-1">
                    {COMPACT_STAGES.map((st) => {
                      const active = rec.stage === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() =>
                            updatePartStage(part.partCode, st.id, requiredQty)
                          }
                          className={`rounded-lg py-1 font-mono text-[10px] font-medium transition ${
                            active
                              ? st.id === 'qc_ready'
                                ? 'bg-emerald-800 text-white shadow-xs'
                                : 'bg-[#1C1917] text-[#FAF8F4] shadow-xs'
                              : 'text-[#57534E] hover:text-[#1C1917]'
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Interactive 3D Part & Assembly X-Ray Inspector Modal */}
      <PartInspectorModal
        part={inspectedItem?.part ?? null}
        requiredQty={inspectedItem?.requiredQty ?? 1}
        onClose={() => setInspectedItem(null)}
        bedDims={product.dimensionsMm}
        tableDims={product.companionSideTable.dimensionsMm}
        variant={product.finishes[activeFinish]}
        unit={unit}
      />
    </div>
  );
};
