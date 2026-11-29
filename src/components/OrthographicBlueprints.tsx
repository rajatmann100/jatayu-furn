import React from 'react';
import { BedDimensionsMm, MeasurementUnit, SideTableConfig, SideTableDimensionsMm } from '../types/product';
import { formatLength } from '../utils/units';

interface OrthographicBlueprintsProps {
  dims: BedDimensionsMm;
  sideTableDims?: SideTableDimensionsMm;
  suiteConfig?: SideTableConfig;
  unit: MeasurementUnit;
}

export const OrthographicBlueprints: React.FC<OrthographicBlueprintsProps> = ({
  dims,
  sideTableDims,
  suiteConfig = 'none',
  unit,
}) => {
  const f = (mm: number) => formatLength(mm, unit);

  const bedScale = 224 / dims.overallWidthMm;
  const tableWPx = sideTableDims ? sideTableDims.widthMm * bedScale : 0;
  const tableDPx = sideTableDims ? Math.min(72, sideTableDims.depthMm * bedScale * 0.55) : 0;
  const gapPx = sideTableDims ? sideTableDims.bedsideGapMm * bedScale : 0;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {/* 1. TOP PLAN ORTHOGRAPHIC VIEW */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#DFD9CE] bg-[#FAF8F4] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="font-mono text-[10px] tracking-widest text-[#78716C] uppercase">
              Drawing 01 · Plan
            </span>
            <h4 className="font-serif text-xl font-medium text-[#1C1917]">
              Top Structural Footprint
            </h4>
          </div>
          <span className="rounded-md bg-[#EFEBE3] px-2 py-0.5 font-mono text-[11px] text-[#57534E]">
            Scale 1:25
          </span>
        </div>

        <svg
          viewBox="0 0 320 350"
          className="mx-auto w-full max-w-[300px] text-[#1C1917]"
          aria-label="Top plan orthographic drawing of Garud King Bed"
        >
          {/* Outer Overall Width Dimension Top */}
          <line x1="48" y1="26" x2="272" y2="26" stroke="#78716C" strokeWidth="1" />
          <line x1="48" y1="20" x2="48" y2="44" stroke="#78716C" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="272" y1="20" x2="272" y2="44" stroke="#78716C" strokeWidth="0.8" strokeDasharray="2 2" />
          <text x="160" y="18" textAnchor="middle" className="fill-[#1C1917] font-mono text-[10px] font-medium">
            {suiteConfig !== 'none' && sideTableDims
              ? `Suite W: ${f(
                  suiteConfig === 'pair'
                    ? sideTableDims.totalSuiteWidthPairMm
                    : sideTableDims.totalSuiteWidthSingleMm
                )}`
              : `Overall W: ${f(dims.overallWidthMm)}`}
          </text>

          {suiteConfig !== 'none' && sideTableDims && tableWPx > 0 && (
            <>
              <rect
                x={48 - gapPx - tableWPx}
                y={78}
                width={tableWPx}
                height={tableDPx}
                rx="2"
                fill="#DFD6C8"
                stroke="#1C1917"
                strokeWidth="1"
              />
              {(suiteConfig === 'pair') && (
                <rect
                  x={272 + gapPx}
                  y={78}
                  width={tableWPx}
                  height={tableDPx}
                  rx="2"
                  fill="#DFD6C8"
                  stroke="#1C1917"
                  strokeWidth="1"
                />
              )}
            </>
          )}

          {/* Winged Headboard Crown */}
          <rect x="42" y="46" width="236" height="16" rx="2" fill="#E7E0D5" stroke="#1C1917" strokeWidth="1.4" />
          {/* Twin Reclined Cushions */}
          <rect x="56" y="62" width="100" height="12" rx="3" fill="#F3EFE8" stroke="#1C1917" strokeWidth="1" />
          <rect x="164" y="62" width="100" height="12" rx="3" fill="#F3EFE8" stroke="#1C1917" strokeWidth="1" />

          {/* Outer Solid Wood Frame */}
          <rect x="48" y="62" width="224" height="248" rx="3" fill="none" stroke="#1C1917" strokeWidth="1.6" />
          {/* Inner Mattress Cavity */}
          <rect x="57" y="74" width="206" height="227" fill="#F5F2EC" stroke="#1C1917" strokeWidth="1.1" />

          {/* Longitudinal & Transverse Cruciform (+) Storage Vault Dividers */}
          <rect x="157" y="74" width="6" height="227" fill="#DFD6C8" stroke="#1C1917" strokeWidth="0.9" />
          <rect x="57" y="184.5" width="206" height="6" fill="#DFD6C8" stroke="#1C1917" strokeWidth="0.9" />

          {/* 14 Hardwood Slats (semi-transparent to reveal 4 storage bays beneath) */}
          {Array.from({ length: dims.slatCount }).map((_, idx) => {
            const sy = 80 + idx * 15.6;
            return (
              <rect
                key={idx}
                x="59"
                y={sy}
                width="202"
                height="8"
                rx="1"
                fill="#EAE3D7"
                fillOpacity="0.65"
                stroke="#44403C"
                strokeWidth="0.6"
              />
            );
          })}

          {/* Inner Mattress & 760L Vault Callout */}
          <rect x="86" y="168" width="148" height="38" rx="4" fill="#FAF8F4" stroke="#1C1917" strokeWidth="0.9" />
          <text x="160" y="184" textAnchor="middle" className="fill-[#1C1917] font-mono text-[9.5px] font-medium">
            {dims.storageVolumeLitres}L · 4-Bay Vault
          </text>
          <text x="160" y="198" textAnchor="middle" className="fill-[#57534E] font-mono text-[9.5px]">
            {f(dims.mattressLengthMm)} × {f(dims.mattressWidthMm)}
          </text>

          {/* Overall Length Right Dimension */}
          <line x1="292" y1="46" x2="292" y2="310" stroke="#78716C" strokeWidth="1" />
          <line x1="274" y1="46" x2="298" y2="46" stroke="#78716C" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="274" y1="310" x2="298" y2="310" stroke="#78716C" strokeWidth="0.8" strokeDasharray="2 2" />
          <text
            x="306"
            y="178"
            textAnchor="middle"
            transform="rotate(90 306 178)"
            className="fill-[#1C1917] font-mono text-[10px] font-medium"
          >
            Overall L: {f(dims.overallLengthMm)}
          </text>
        </svg>

        <p className="mt-3 border-t border-[#E8E2D8] pt-3 font-mono text-[11px] text-[#57534E]">
          4 dust-sealed compartments · 4 removable floor boards · 14-slat hydraulic lift deck
        </p>
      </div>

      {/* 2. SIDE PROFILE ELEVATION */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#DFD9CE] bg-[#FAF8F4] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="font-mono text-[10px] tracking-widest text-[#78716C] uppercase">
              Drawing 02 · Side Elevation
            </span>
            <h4 className="font-serif text-xl font-medium text-[#1C1917]">
              Hydraulic Vault & 110 mm Clearance
            </h4>
          </div>
          <span className="rounded-md bg-[#EFEBE3] px-2 py-0.5 font-mono text-[11px] text-[#57534E]">
            36° Gas Lift
          </span>
        </div>

        <svg
          viewBox="0 0 360 270"
          className="mx-auto w-full max-w-[340px] text-[#1C1917]"
          aria-label="Side elevation orthographic drawing of Garud King Bed"
        >
          {/* Floor Baseline */}
          <line x1="28" y1="224" x2="336" y2="224" stroke="#1C1917" strokeWidth="1.4" />

          {/* Dashed 36-deg Hydraulic Lift Trajectory */}
          <line
            x1="92"
            y1="170"
            x2="262"
            y2="78"
            stroke="#8C623E"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <path
            d="M 286 168 A 185 185 0 0 0 258 84"
            fill="none"
            stroke="#8C623E"
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
          <text x="220" y="92" className="fill-[#8C623E] font-mono text-[8.5px] font-medium">
            36° Hydraulic Lift
          </text>

          {/* Reclined Headboard Post (6.5 deg tilt) */}
          <polygon
            points="66,210 52,72 64,72 78,210"
            fill="#E7E0D5"
            stroke="#1C1917"
            strokeWidth="1.4"
          />
          {/* Upholstered Headboard Cushion Profile */}
          <polygon
            points="77,172 66,86 78,85 89,170"
            fill="#F3EFE8"
            stroke="#1C1917"
            strokeWidth="1.1"
          />

          {/* Dashed Mattress Profile (10" recommended) */}
          <rect
            x="84"
            y="142"
            width="214"
            height="34"
            rx="5"
            fill="#F7F5F0"
            stroke="#78716C"
            strokeWidth="1.1"
            strokeDasharray="4 3"
          />
          <text x="191" y="161" textAnchor="middle" className="fill-[#57534E] font-mono text-[9.5px]">
            10" Mattress → {f(dims.sleepingSurfaceHeightMm)} Sleep H
          </text>

          {/* Deep Solid Wood Storage Vault Side Rail */}
          <rect
            x="66"
            y="170"
            width="238"
            height="38"
            rx="2"
            fill="#E7E0D5"
            stroke="#1C1917"
            strokeWidth="1.5"
          />
          <text x="185" y="193" textAnchor="middle" className="fill-[#44403C] font-mono text-[8.5px]">
            {f(dims.storageInternalDepthMm)} Deep Vault ({dims.storageVolumeLitres}L)
          </text>

          {/* Sweeper-Clearance Tapered Legs (Rear, Center Leveler, Front) */}
          <polygon points="76,208 86,208 84,224 78,224" fill="#DFD6C8" stroke="#1C1917" strokeWidth="1.2" />
          <polygon points="182,208 188,208 187,224 183,224" fill="#EFEBE3" stroke="#57534E" strokeWidth="1" />
          <polygon points="284,208 294,208 292,224 286,224" fill="#DFD6C8" stroke="#1C1917" strokeWidth="1.2" />

          {/* Headboard Height Dimension (Left) */}
          <line x1="34" y1="72" x2="34" y2="224" stroke="#78716C" strokeWidth="1" />
          <line x1="28" y1="72" x2="50" y2="72" stroke="#78716C" strokeWidth="0.8" strokeDasharray="2 2" />
          <text
            x="22"
            y="148"
            textAnchor="middle"
            transform="rotate(-90 22 148)"
            className="fill-[#1C1917] font-mono text-[10px] font-medium"
          >
            HB: {f(dims.headboardHeightMm)}
          </text>

          {/* Platform Height & Under-bed Clearance (Right) */}
          <line x1="320" y1="176" x2="320" y2="224" stroke="#78716C" strokeWidth="1" />
          <line x1="304" y1="176" x2="326" y2="176" stroke="#78716C" strokeWidth="0.8" strokeDasharray="2 2" />
          <text x="322" y="169" textAnchor="end" className="fill-[#1C1917] font-mono text-[9.5px] font-medium">
            Rail: {f(dims.platformTopHeightMm)}
          </text>
          <text x="322" y="214" textAnchor="end" className="fill-[#57534E] font-mono text-[9px]">
            Clearance: {f(dims.underbedClearanceMm)}
          </text>

          {/* Overall Length Bottom Dimension */}
          <line x1="52" y1="246" x2="304" y2="246" stroke="#78716C" strokeWidth="1" />
          <line x1="52" y1="226" x2="52" y2="252" stroke="#78716C" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="304" y1="226" x2="304" y2="252" stroke="#78716C" strokeWidth="0.8" strokeDasharray="2 2" />
          <text x="178" y="261" textAnchor="middle" className="fill-[#1C1917] font-mono text-[10px] font-medium">
            Total Depth: {f(dims.overallLengthMm)}
          </text>
        </svg>

        <p className="mt-3 border-t border-[#E8E2D8] pt-3 font-mono text-[11px] text-[#57534E]">
          {f(dims.mattressRecessDepthMm)} mattress capture lip · {f(dims.legInsetMm)} recessed toe-kick leg inset
        </p>
      </div>

      {/* 3. FRONT ELEVATION — GARUDA TWIN-WING PISTON LIFT */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#DFD9CE] bg-[#FAF8F4] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="font-mono text-[10px] tracking-widest text-[#78716C] uppercase">
              Drawing 03 · Front Elevation
            </span>
            <h4 className="font-serif text-xl font-medium text-[#1C1917]">
              Twin "Garuda Wing" Piston Lift
            </h4>
          </div>
          <span className="rounded-md bg-[#EFEBE3] px-2 py-0.5 font-mono text-[11px] text-[#57534E]">
            4 Gas Pistons
          </span>
        </div>

        <svg
          viewBox="0 0 340 270"
          className="mx-auto w-full max-w-[320px] text-[#1C1917]"
          aria-label="Front elevation orthographic drawing of Garud King Bed with Twin Wing Piston Lift"
        >
          {/* Floor Baseline */}
          <line x1="24" y1="224" x2="316" y2="224" stroke="#1C1917" strokeWidth="1.4" />

          {/* Winged Crown Top Bar */}
          <rect x="40" y="72" width="260" height="12" rx="2" fill="#E7E0D5" stroke="#1C1917" strokeWidth="1.4" />

          {/* Outer Vertical Stiles + Center Stile */}
          <rect x="46" y="84" width="12" height="114" fill="#E7E0D5" stroke="#1C1917" strokeWidth="1.2" />
          <rect x="282" y="84" width="12" height="114" fill="#E7E0D5" stroke="#1C1917" strokeWidth="1.2" />
          <rect x="165" y="84" width="10" height="92" fill="#E7E0D5" stroke="#1C1917" strokeWidth="1.1" />

          {/* Twin Upholstered Backrest Cushions + Leather Straps */}
          <rect x="61" y="88" width="101" height="72" rx="6" fill="#F3EFE8" stroke="#1C1917" strokeWidth="1.1" />
          <rect x="178" y="88" width="101" height="72" rx="6" fill="#F3EFE8" stroke="#1C1917" strokeWidth="1.1" />
          <rect x="86" y="71" width="6" height="19" rx="1" fill="#8C623E" />
          <rect x="132" y="71" width="6" height="19" rx="1" fill="#8C623E" />
          <rect x="202" y="71" width="6" height="19" rx="1" fill="#8C623E" />
          <rect x="248" y="71" width="6" height="19" rx="1" fill="#8C623E" />

          {/* Dashed Twin "Garuda Wings" Open Trajectory + Pistons */}
          <line x1="164" y1="168" x2="72" y2="104" stroke="#8C623E" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1="176" y1="168" x2="268" y2="104" stroke="#8C623E" strokeWidth="1.4" strokeDasharray="4 3" />
          {/* Left & Right Gas Pistons */}
          <line x1="138" y1="186" x2="106" y2="128" stroke="#1C1917" strokeWidth="1.6" />
          <line x1="202" y1="186" x2="234" y2="128" stroke="#1C1917" strokeWidth="1.6" />
          <text x="170" y="122" textAnchor="middle" className="fill-[#8C623E] font-mono text-[8.5px] font-semibold">
            2 Center-Hinged Wings (38°)
          </text>

          {/* Solid Deep Front Vault Rail */}
          <rect x="46" y="170" width="248" height="38" rx="2" fill="#DFD6C8" stroke="#1C1917" strokeWidth="1.5" />
          {/* Brass Tenon Pins */}
          <circle cx="53" cy="182" r="1.5" fill="#B59155" />
          <circle cx="53" cy="196" r="1.5" fill="#B59155" />
          <circle cx="287" cy="182" r="1.5" fill="#B59155" />
          <circle cx="287" cy="196" r="1.5" fill="#B59155" />

          {/* Sweeper-Clearance Tapered Legs + Center Spine Support Foot */}
          <polygon points="58,208 68,208 66,224 60,224" fill="#DFD6C8" stroke="#1C1917" strokeWidth="1.2" />
          <polygon points="167,208 173,208 172,224 168,224" fill="#EFEBE3" stroke="#57534E" strokeWidth="1" />
          <polygon points="272,208 282,208 280,224 274,224" fill="#DFD6C8" stroke="#1C1917" strokeWidth="1.2" />

          {/* Frame Width Dimension Bottom */}
          <line x1="46" y1="246" x2="294" y2="246" stroke="#78716C" strokeWidth="1" />
          <line x1="46" y1="226" x2="46" y2="252" stroke="#78716C" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="294" y1="226" x2="294" y2="252" stroke="#78716C" strokeWidth="0.8" strokeDasharray="2 2" />
          <text x="170" y="261" textAnchor="middle" className="fill-[#1C1917] font-mono text-[10px] font-medium">
            Frame Width: {f(dims.overallWidthMm)} · 2 × Half Wings
          </text>
        </svg>

        <p className="mt-3 border-t border-[#E8E2D8] pt-3 font-mono text-[11px] text-[#57534E]">
          2 independent piston-lifted wings · 4 × 650N gas springs · center hinge spine
        </p>
      </div>
    </div>
  );
};
