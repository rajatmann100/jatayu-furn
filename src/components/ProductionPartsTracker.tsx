import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Hammer,
  Minus,
  PackageCheck,
  Plus,
  Printer,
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
import { generateWoodenCutList, getRequiredPartQty } from '../data/woodCutList';
import { formatLength } from '../utils/units';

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

const STAGE_BADGE_STYLES: Record<ProductionStage, string> = {
  queued: 'border-[#D6CFC3] bg-[#F5F2EC] text-[#57534E]',
  milled: 'border-amber-800/25 bg-amber-950/10 text-amber-950',
  joinery: 'border-sky-900/25 bg-sky-950/10 text-sky-950',
  sanded_oiled: 'border-indigo-900/25 bg-indigo-950/10 text-indigo-950',
  qc_ready: 'border-emerald-800/30 bg-emerald-950/12 text-emerald-950',
};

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
  const [stageFilter, setStageFilter] = useState<'all' | 'pending' | 'in_progress' | 'qc_ready'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Hydrate persisted workshop state from localStorage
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
    () => generateWoodenCutList(product.dimensionsMm, product.companionSideTable.dimensionsMm),
    [product.dimensionsMm, product.companionSideTable.dimensionsMm]
  );

  // Active parts for current suite configuration (excludes side table rows if 'none')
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

  const updatePartStage = (partCode: string, nextStage: ProductionStage, requiredQty: number) => {
    setRecords((prev) => {
      const cur = prev[partCode] ?? { stage: 'queued', completedQty: 0 };
      let nextCompleted = cur.completedQty;
      if (nextStage === 'qc_ready') {
        nextCompleted = requiredQty;
      } else if (nextStage === 'queued') {
        nextCompleted = 0;
      } else if (nextCompleted === 0) {
        nextCompleted = Math.min(requiredQty, cur.completedQty);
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

  const adjustCompletedQty = (partCode: string, delta: number, requiredQty: number) => {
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

  // Summary Timber & Production Metrics
  const summary = useMemo(() => {
    let totalPieces = 0;
    let qcReadyPieces = 0;
    let weightedProgressSum = 0;
    let netVolumeMm3 = 0;

    for (const { part, requiredQty } of activePartsWithQty) {
      totalPieces += requiredQty;
      const rec = records[part.partCode] ?? { stage: 'queued', completedQty: 0 };
      const clampedQty = Math.min(requiredQty, Math.max(0, rec.completedQty));
      if (rec.stage === 'qc_ready') {
        qcReadyPieces += requiredQty;
      } else {
        qcReadyPieces += clampedQty;
      }

      const stageMeta =
        PRODUCTION_STAGES.find((s) => s.id === rec.stage) ?? PRODUCTION_STAGES[0];
      const qtyRatio = requiredQty > 0 ? clampedQty / requiredQty : 0;
      const partProgress = Math.max(stageMeta.progressWeight * 0.75, qtyRatio * 0.85, rec.stage === 'qc_ready' ? 1 : 0);
      weightedProgressSum += partProgress * requiredQty;

      // Finished bounding blank volume per piece
      netVolumeMm3 += part.lengthMm * part.widthMm * part.thicknessMm * requiredQty;
    }

    const netCubicMeters = netVolumeMm3 / 1e9;
    const netCubicFeet = netCubicMeters * 35.3147;
    // +28% rough kiln-dried lumber waste allowance (saw kerf, jointing, planing, defects)
    const roughCubicFeet = netCubicFeet * 1.28;
    const roughBoardFeet = roughCubicFeet * 12;

    const overallPercent =
      totalPieces > 0 ? Math.round((weightedProgressSum / totalPieces) * 100) : 0;

    return {
      uniqueSkus: activePartsWithQty.length,
      totalPieces,
      qcReadyPieces,
      overallPercent,
      netCubicMeters,
      netCubicFeet,
      roughCubicFeet,
      roughBoardFeet,
    };
  }, [activePartsWithQty, records]);

  // Assembly Step Readiness Gatekeeper
  const assemblyGates = useMemo(() => {
    const steps: Array<{ step: number; title: string; applies: boolean }> = [
      { step: 1, title: 'Winged Headboard & Corner Legs', applies: true },
      { step: 2, title: 'Perimeter Rails & Ledger Cleats', applies: true },
      { step: 3, title: 'Central Spine & Leveling Feet', applies: true },
      { step: 4, title: '14-Slat Breathable Deck', applies: true },
      {
        step: 5,
        title: 'Garud Side Table Case & 190mm Shelf',
        applies: sideTableConfig !== 'none',
      },
      {
        step: 6,
        title: 'Half-Blind Dovetail Drawers',
        applies: sideTableConfig !== 'none',
      },
    ];

    return steps
      .filter((s) => s.applies)
      .map((s) => {
        const stepItems = activePartsWithQty.filter((i) => i.part.assemblyStep === s.step);
        const totalStepPcs = stepItems.reduce((acc, i) => acc + i.requiredQty, 0);
        const readyStepPcs = stepItems.reduce((acc, i) => {
          const r = getRecord(i.part.partCode, i.requiredQty);
          return acc + (r.stage === 'qc_ready' ? i.requiredQty : r.completedQty);
        }, 0);
        const allQcReady =
          stepItems.length > 0 &&
          stepItems.every(
            (i) => getRecord(i.part.partCode, i.requiredQty).stage === 'qc_ready'
          );
        return {
          ...s,
          totalStepPcs,
          readyStepPcs,
          allQcReady,
        };
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePartsWithQty, records, sideTableConfig]);

  // Filtered rows for display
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
        const hay = `${part.partCode} ${part.name} ${part.subAssemblyLabel} ${part.joineryOperations}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePartsWithQty, assemblyFilter, stageFilter, searchQuery, records]);

  const formatDim = (part: WoodenPartSpec) => {
    const l = formatLength(part.lengthMm, unit);
    const w = formatLength(part.widthMm, unit);
    const t = formatLength(part.thicknessMm, unit);
    return `${l} × ${w} × ${t}`;
  };

  const handleExportCSV = () => {
    const variant = product.finishes[activeFinish];
    const headers = [
      'Work Order',
      'Timber Species',
      'Part Code',
      'Sub-Assembly',
      'Part Name',
      'Required Qty',
      'Completed Qty',
      'Production Stage',
      'Length (mm)',
      'Width (mm)',
      'Thickness (mm)',
      'Grain Direction',
      'Joinery & Milling Notes',
      'Assembly Step',
    ];
    const rows = activePartsWithQty.map(({ part, requiredQty }) => {
      const rec = getRecord(part.partCode, requiredQty);
      const stageLabel =
        PRODUCTION_STAGES.find((s) => s.id === rec.stage)?.shortLabel ?? rec.stage;
      return [
        workOrderId,
        variant.name,
        part.partCode,
        part.subAssemblyLabel,
        part.name,
        String(requiredQty),
        String(rec.completedQty),
        stageLabel,
        String(part.lengthMm),
        String(part.widthMm),
        String(part.thicknessMm),
        part.grainDirection,
        part.profileNote
          ? `${part.profileNote} — ${part.joineryOperations}`
          : part.joineryOperations,
        `Step ${part.assemblyStep}`,
      ];
    });

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workOrderId.toLowerCase()}-jatayu-wood-cutlist-${activeFinish}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    setRecords({});
    setConfirmReset(false);
  };

  const currentVariant = product.finishes[activeFinish];

  return (
    <div className="space-y-8 pb-16">
      {/* Top Workshop Control Banner */}
      <div className="rounded-2xl border border-[#DFD8CC] bg-[#FAF8F4] p-5 shadow-xs sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#EFEAE0] px-3 py-1 font-mono text-[11px] font-medium text-[#292524]">
              <Hammer className="h-3.5 w-3.5" />
              <span>Atelier Millwork BOM · Cut-List & Production Mechanism</span>
            </div>
            <h1 className="mt-2.5 font-serif text-3xl font-medium text-[#1C1917] sm:text-4xl">
              Solid-Timber Parts & Production Tracker
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
              Every solid-hardwood component required to mill, join, oil, and assemble{' '}
              <span className="font-medium text-[#1C1917]">{product.name}</span> and its companion{' '}
              <span className="font-medium text-[#1C1917]">{product.companionSideTable.name}</span>.
              Progress saves automatically on this device.
            </p>
          </div>

          {/* Export / Print Actions */}
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2.5 text-xs font-medium text-[#FAF8F4] transition hover:bg-[#312C29]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Cut-List (.CSV)</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D5CEC2] bg-white px-4 py-2.5 text-xs font-medium text-[#292524] transition hover:bg-[#EFEAE0]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Shop Traveler</span>
            </button>

            <button
              type="button"
              onClick={handleResetProgress}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2.5 text-xs font-medium transition ${
                confirmReset
                  ? 'border-red-800 bg-red-900 text-white'
                  : 'border-[#D5CEC2] bg-white text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{confirmReset ? 'Click to Confirm Reset' : 'Reset'}</span>
            </button>
          </div>
        </div>

        {/* Work Order, Suite Config, Finish & Batch Multiplier Controls */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#E6E0D5] pt-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Work Order Code */}
          <div>
            <label className="block font-mono text-[10.5px] text-[#78716C] uppercase">
              Work Order / Job Reference
            </label>
            <input
              type="text"
              value={workOrderId}
              onChange={(e) => setWorkOrderId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#D6CFC3] bg-white px-3 py-2 font-mono text-xs font-medium text-[#1C1917] outline-none focus:border-[#1C1917]"
            />
          </div>

          {/* 2. Suite Configuration */}
          <div>
            <label className="block font-mono text-[10.5px] text-[#78716C] uppercase">
              Production Scope
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl border border-[#D6CFC3] bg-[#F2EDE4] p-1 text-xs">
              {(
                [
                  { id: 'none', label: 'Bed Only' },
                  { id: 'single', label: '+1 Table' },
                  { id: 'pair', label: '+2 Pair' },
                ] as Array<{ id: SideTableConfig; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSideTableConfigChange(opt.id)}
                  className={`rounded-lg py-1.5 font-medium transition ${
                    sideTableConfig === opt.id
                      ? 'bg-[#1C1917] text-[#FAF8F4]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Timber Species (Light / Dark) */}
          <div>
            <label className="block font-mono text-[10.5px] text-[#78716C] uppercase">
              Timber Batch ({currentVariant.name})
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl border border-[#D6CFC3] bg-[#F2EDE4] p-1 text-xs">
              {(['light', 'dark'] as FinishId[]).map((fid) => (
                <button
                  key={fid}
                  type="button"
                  onClick={() => onFinishChange(fid)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 font-medium transition ${
                    activeFinish === fid
                      ? 'bg-[#1C1917] text-[#FAF8F4]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: product.finishes[fid].swatchHex }}
                  />
                  <span>{fid === 'light' ? 'White Ash' : 'Smoked Teak'}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Batch Run Multiplier & Units */}
          <div className="flex items-end justify-between gap-2">
            <div>
              <label className="block font-mono text-[10.5px] text-[#78716C] uppercase">
                Batch Suites
              </label>
              <div className="mt-1.5 inline-flex items-center rounded-xl border border-[#D6CFC3] bg-white">
                <button
                  type="button"
                  onClick={() => setBatchCount((c) => Math.max(1, c - 1))}
                  className="px-2.5 py-2 text-[#57534E] hover:text-[#1C1917]"
                  aria-label="Decrease batch count"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[2.5rem] text-center font-mono text-xs font-semibold text-[#1C1917]">
                  {batchCount}×
                </span>
                <button
                  type="button"
                  onClick={() => setBatchCount((c) => Math.min(50, c + 1))}
                  className="px-2.5 py-2 text-[#57534E] hover:text-[#1C1917]"
                  aria-label="Increase batch count"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10.5px] text-[#78716C] uppercase">
                Cut Units
              </label>
              <div className="mt-1.5 inline-flex rounded-xl border border-[#D6CFC3] bg-[#F2EDE4] p-1 font-mono text-xs">
                {(['mm', 'cm', 'in'] as MeasurementUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => onUnitChange(u)}
                    className={`rounded-lg px-2.5 py-1 transition ${
                      unit === u
                        ? 'bg-[#1C1917] text-[#FAF8F4]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Live Workshop KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#DFD8CC] bg-[#FAF8F4] p-5">
          <span className="font-mono text-[10.5px] text-[#78716C] uppercase">
            Total Wooden Parts Count
          </span>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="font-serif text-3xl font-semibold text-[#1C1917]">
              {summary.totalPieces} pcs
            </span>
            <span className="font-mono text-xs text-[#57534E]">
              {summary.uniqueSkus} unique part codes
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#57534E]">
            {summary.qcReadyPieces} of {summary.totalPieces} pieces completed & verified
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFD8CC] bg-[#FAF8F4] p-5">
          <span className="font-mono text-[10.5px] text-[#78716C] uppercase">
            Shop Production Progress
          </span>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="font-serif text-3xl font-semibold text-[#1C1917]">
              {summary.overallPercent}%
            </span>
            <span className="font-mono text-xs text-emerald-800">
              {workOrderId}
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E6E0D5]">
            <div
              className="h-full rounded-full bg-[#1C1917] transition-all duration-300"
              style={{ width: `${summary.overallPercent}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#DFD8CC] bg-[#FAF8F4] p-5">
          <span className="font-mono text-[10.5px] text-[#78716C] uppercase">
            Net Milled Timber Volume
          </span>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-semibold text-[#1C1917]">
              {summary.netCubicFeet.toFixed(2)} CFT
            </span>
            <span className="font-mono text-xs text-[#57534E]">
              {summary.netCubicMeters.toFixed(3)} m³
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#57534E]">
            Finished S4S solid hardwood volume across all parts
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFD8CC] bg-[#FAF8F4] p-5">
          <span className="font-mono text-[10.5px] text-[#78716C] uppercase">
            Rough Lumber Order (+28% Waste)
          </span>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-semibold text-[#1C1917]">
              {summary.roughCubicFeet.toFixed(2)} CFT
            </span>
            <span className="font-mono text-xs text-[#57534E]">
              {Math.ceil(summary.roughBoardFeet)} bd ft
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#57534E]">
            Includes saw kerf, planing allowance & kiln trim
          </p>
        </div>
      </div>

      {/* Assembly Readiness Gatekeeper Strip */}
      <div className="rounded-2xl border border-[#DFD8CC] bg-[#FAF8F4] p-5">
        <div className="mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PackageCheck className="h-4 w-4 text-[#1C1917]" />
            <h2 className="font-serif text-xl font-medium text-[#1C1917]">
              Final Assembly Stage Readiness
            </h2>
          </div>
          <span className="font-mono text-xs text-[#78716C]">
            Unlocks each bench step as wooden parts pass QC
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {assemblyGates.map((gate) => (
            <div
              key={gate.step}
              className={`flex items-center justify-between rounded-xl border p-3.5 ${
                gate.allQcReady
                  ? 'border-emerald-800/30 bg-emerald-950/8'
                  : 'border-[#E4DED4] bg-[#F5F2EB]'
              }`}
            >
              <div>
                <span className="font-mono text-[10px] text-[#78716C] uppercase">
                  Assembly Step 0{gate.step}
                </span>
                <p className="text-xs font-semibold text-[#1C1917]">{gate.title}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium ${
                  gate.allQcReady
                    ? 'bg-emerald-900 text-white'
                    : 'bg-[#E5DFD3] text-[#44403C]'
                }`}
              >
                {gate.allQcReady
                  ? 'Ready'
                  : `${gate.readyStepPcs}/${gate.totalStepPcs} pcs`}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="no-print flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All Assemblies' },
              { id: 'bed_frame', label: 'Perimeter Frame' },
              { id: 'bed_support', label: 'Legs, Spine & Slats' },
              { id: 'bed_headboard', label: 'Winged Headboard' },
              ...(sideTableConfig !== 'none'
                ? [{ id: 'side_table' as const, label: 'Garud Side Tables' }]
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

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={stageFilter}
            onChange={(e) =>
              setStageFilter(
                e.target.value as 'all' | 'pending' | 'in_progress' | 'qc_ready'
              )
            }
            className="rounded-full border border-[#DCD5CA] bg-[#FAF8F4] px-3.5 py-1.5 text-xs font-medium text-[#292524] outline-none"
          >
            <option value="all">All Stages</option>
            <option value="pending">Queued Only</option>
            <option value="in_progress">In Milling / Joinery / Oil</option>
            <option value="qc_ready">QC Ready Only</option>
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search part or code..."
              className="w-48 rounded-full border border-[#DCD5CA] bg-[#FAF8F4] py-1.5 pr-3.5 pl-8 text-xs text-[#1C1917] outline-none focus:border-[#1C1917]"
            />
          </div>
        </div>
      </div>

      {/* Master Wooden Parts Cut-List & Production Mechanism Table */}
      <div className="overflow-hidden rounded-2xl border border-[#DFD8CC] bg-[#FAF8F4] shadow-xs">
        <div className="hidden grid-cols-12 gap-3 border-b border-[#E3DDD2] bg-[#EFEAE0] px-5 py-3 font-mono text-[10.5px] font-medium tracking-wider text-[#57534E] uppercase lg:grid">
          <div className="col-span-2">Part Code</div>
          <div className="col-span-3">Wooden Component & Joinery</div>
          <div className="col-span-3">Milled Size (L × W × T)</div>
          <div className="col-span-2">Piece Count</div>
          <div className="col-span-2">Production Stage</div>
        </div>

        {filteredParts.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#78716C]">
            <ClipboardList className="mx-auto mb-2 h-6 w-6 opacity-60" />
            No wooden parts match the current filter.
          </div>
        ) : (
          <div className="divide-y divide-[#E7E1D6]">
            {filteredParts.map(({ part, requiredQty }) => {
              const rec = getRecord(part.partCode, requiredQty);
              const isDone = rec.stage === 'qc_ready';

              return (
                <div
                  key={part.partCode}
                  className={`grid grid-cols-1 gap-3.5 p-4 transition sm:p-5 lg:grid-cols-12 lg:items-center lg:gap-3 ${
                    isDone ? 'bg-emerald-950/[0.035]' : 'hover:bg-[#F5F1E9]'
                  }`}
                >
                  {/* Col 1: Part Code & Quick Complete Toggle */}
                  <div className="flex items-center justify-between lg:col-span-2 lg:flex-col lg:items-start lg:justify-center">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => togglePartComplete(part.partCode, requiredQty)}
                        title={isDone ? 'Mark as Queued' : 'Mark All Pieces QC Ready'}
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                          isDone
                            ? 'border-emerald-800 bg-emerald-800 text-white'
                            : 'border-[#B8B0A4] bg-white text-transparent hover:border-[#1C1917]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono text-xs font-semibold text-[#1C1917]">
                        {part.partCode}
                      </span>
                    </div>
                    <span className="mt-0.5 rounded-md bg-[#EAE4DA] px-1.5 py-0.5 font-mono text-[10px] text-[#57534E] lg:ml-7">
                      Step 0{part.assemblyStep}
                    </span>
                  </div>

                  {/* Col 2: Component Name, Sub-assembly & Joinery */}
                  <div className="lg:col-span-3">
                    <p className="text-sm font-semibold text-[#1C1917]">{part.name}</p>
                    <p className="font-mono text-[10.5px] text-[#78716C]">
                      {part.subAssemblyLabel} · {part.grainDirection}
                    </p>
                    <p className="mt-1 text-xs leading-snug text-[#57534E]">
                      {part.joineryOperations}
                    </p>
                  </div>

                  {/* Col 3: Exact Milled Dimensions */}
                  <div className="rounded-xl bg-[#F2EDE4] px-3 py-2 lg:col-span-3 lg:bg-transparent lg:p-0">
                    <span className="block font-mono text-[10px] text-[#78716C] uppercase lg:hidden">
                      Milled Dimensions (L × W × T)
                    </span>
                    <p className="font-mono text-xs font-semibold text-[#1C1917]">
                      {formatDim(part)}
                    </p>
                    {unit !== 'mm' && (
                      <p className="font-mono text-[10.5px] text-[#78716C]">
                        {part.lengthMm} × {part.widthMm} × {part.thicknessMm} mm
                      </p>
                    )}
                    {part.profileNote && (
                      <p className="mt-0.5 font-mono text-[10.5px] text-amber-900">
                        {part.profileNote}
                      </p>
                    )}
                  </div>

                  {/* Col 4: Piece Count Stepper */}
                  <div className="flex items-center justify-between gap-2 lg:col-span-2 lg:justify-start">
                    <span className="font-mono text-[10.5px] text-[#78716C] uppercase lg:hidden">
                      Pieces Made:
                    </span>
                    <div className="inline-flex items-center rounded-xl border border-[#D5CEC2] bg-white">
                      <button
                        type="button"
                        onClick={() => adjustCompletedQty(part.partCode, -1, requiredQty)}
                        className="no-print px-2 py-1.5 text-[#57534E] hover:text-[#1C1917]"
                        aria-label={`Decrease completed count for ${part.name}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[3.6rem] text-center font-mono text-xs font-semibold text-[#1C1917]">
                        {rec.completedQty} / {requiredQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustCompletedQty(part.partCode, 1, requiredQty)}
                        className="no-print px-2 py-1.5 text-[#57534E] hover:text-[#1C1917]"
                        aria-label={`Increase completed count for ${part.name}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Col 5: Production Mechanism Stage Selector */}
                  <div className="lg:col-span-2">
                    <select
                      value={rec.stage}
                      onChange={(e) =>
                        updatePartStage(
                          part.partCode,
                          e.target.value as ProductionStage,
                          requiredQty
                        )
                      }
                      aria-label={`Production stage for ${part.name}`}
                      className={`w-full rounded-xl border px-2.5 py-2 font-mono text-[11px] font-medium outline-none transition ${
                        STAGE_BADGE_STYLES[rec.stage]
                      }`}
                    >
                      {PRODUCTION_STAGES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
