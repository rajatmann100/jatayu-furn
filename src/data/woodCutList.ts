import { BedDimensionsMm, SideTableConfig, SideTableDimensionsMm } from '../types/product';
import { WoodenPartSpec } from '../types/bom';

/**
 * Generates the exact millimeter-accurate wooden parts Bill of Materials (Cut List)
 * directly from the parametric King Bed and Companion Side Table specifications.
 * Every wooden mesh built in `buildKingBed.ts` and `buildSideTable.ts` is represented here.
 */
export function generateWoodenCutList(
  bedDims: BedDimensionsMm,
  tableDims: SideTableDimensionsMm
): WoodenPartSpec[] {
  const sideRailLen = bedDims.cavityLengthMm + bedDims.railThicknessMm; // 2040 mm
  const legGlideMm = 6;
  const cornerLegLen = Math.round(
    bedDims.underbedClearanceMm + bedDims.railHeightMm * 0.65 - legGlideMm
  ); // 288 mm
  const spineYCenter = bedDims.slatTopHeightMm - bedDims.slatThicknessMm - 45 / 2;
  const centerLegLen = Math.round(spineYCenter - 45 / 2 - legGlideMm); // 234 mm
  const hbStileLen = bedDims.headboardHeightMm - bedDims.underbedClearanceMm; // 850 mm
  const hbCrownLen = bedDims.overallWidthMm + 24 * 2; // 1988 mm (24mm winged overhang each side)
  const hbBattenLen = hbStileLen - 76 - 180; // 594 mm

  const tableLegLen = tableDims.heightMm - 18 - 5; // 512 mm
  const tableStretcherLen = tableDims.depthMm - 28 * 2; // 364 mm
  const tableShelfSlatLen = tableDims.widthMm - 28 * 2 - 10; // 434 mm
  const tableCaseInnerH = tableDims.drawerCaseHeightMm - Math.round(20 * 1.9); // 110 mm

  return [
    // =========================================================================
    // SUB-ASSEMBLY 1: KING BED PERIMETER PLATFORM FRAME
    // =========================================================================
    {
      partCode: 'BED-FRM-01',
      name: 'Perimeter Left & Right Side Rails',
      subAssembly: 'bed_frame',
      subAssemblyLabel: 'King Bed · Perimeter Frame',
      appliesTo: 'bed',
      qtyPerUnit: 2,
      lengthMm: sideRailLen,
      widthMm: bedDims.railHeightMm,
      thicknessMm: bedDims.railThicknessMm,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations:
        'Mitered corner shoulders, concealed steel bed-bolt housings, R5 chamfered arris',
      assemblyStep: 2,
    },
    {
      partCode: 'BED-FRM-02',
      name: 'Front Foot Rail',
      subAssembly: 'bed_frame',
      subAssemblyLabel: 'King Bed · Perimeter Frame',
      appliesTo: 'bed',
      qtyPerUnit: 1,
      lengthMm: bedDims.overallWidthMm,
      widthMm: bedDims.railHeightMm,
      thicknessMm: bedDims.railThicknessMm,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations:
        'Corner mortise-and-tenon cheeks + 4 × Ø7.6 mm through-bores for solid brass tenon pins',
      assemblyStep: 2,
    },
    {
      partCode: 'BED-FRM-03',
      name: 'Rear Structural Cross-Rail',
      subAssembly: 'bed_frame',
      subAssemblyLabel: 'King Bed · Perimeter Frame',
      appliesTo: 'bed',
      qtyPerUnit: 1,
      lengthMm: bedDims.overallWidthMm,
      widthMm: bedDims.railHeightMm,
      thicknessMm: bedDims.railThicknessMm,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations:
        'M8 threaded insert bores for headboard uprights + central spine beam housing',
      assemblyStep: 1,
    },
    {
      partCode: 'BED-FRM-04',
      name: 'Inner Slat Ledger Cleats',
      subAssembly: 'bed_frame',
      subAssemblyLabel: 'King Bed · Perimeter Frame',
      appliesTo: 'bed',
      qtyPerUnit: 2,
      lengthMm: bedDims.cavityLengthMm - 40,
      widthMm: 26,
      thicknessMm: 26,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations:
        'Countersunk screw & glue-block bores along side rails + top EPDM felt seat',
      assemblyStep: 2,
    },

    // =========================================================================
    // SUB-ASSEMBLY 2: KING BED LEGS, SPINE & 14-SLAT DECK
    // =========================================================================
    {
      partCode: 'BED-SUP-01',
      name: 'Tapered Inset Corner Legs',
      subAssembly: 'bed_support',
      subAssemblyLabel: 'King Bed · Legs, Spine & Slat Deck',
      appliesTo: 'bed',
      qtyPerUnit: 4,
      lengthMm: cornerLegLen,
      widthMm: bedDims.legTopWidthMm,
      thicknessMm: bedDims.legTopWidthMm,
      profileNote: `Lathe tapered Ø${bedDims.legTopWidthMm} → Ø${bedDims.legBottomWidthMm} mm`,
      grainDirection: 'Vertical Straight-Grain',
      joineryOperations:
        'CNC lathe taper from 75×75 blank, top M10 hanger stud, bottom Ø42 mm brass glide recess',
      assemblyStep: 1,
    },
    {
      partCode: 'BED-SUP-02',
      name: 'Central Longitudinal Spine Beam',
      subAssembly: 'bed_support',
      subAssemblyLabel: 'King Bed · Legs, Spine & Slat Deck',
      appliesTo: 'bed',
      qtyPerUnit: 1,
      lengthMm: bedDims.cavityLengthMm,
      widthMm: 65,
      thicknessMm: 45,
      grainDirection: 'Quarter/Rift-Sawn',
      joineryOperations:
        'End dovetail tenons into front/rear cross-rails + 2 underside M8 support leg inserts',
      assemblyStep: 3,
    },
    {
      partCode: 'BED-SUP-03',
      name: 'Center Spine Leveling Legs',
      subAssembly: 'bed_support',
      subAssemblyLabel: 'King Bed · Legs, Spine & Slat Deck',
      appliesTo: 'bed',
      qtyPerUnit: 2,
      lengthMm: centerLegLen,
      widthMm: 48,
      thicknessMm: 48,
      profileNote: 'Lathe tapered Ø48 → Ø40 mm',
      grainDirection: 'Vertical Straight-Grain',
      joineryOperations:
        'Turned cylinder taper + top M8 mounting stud + bottom adjustable brass leveler thread',
      assemblyStep: 3,
    },
    {
      partCode: 'BED-SUP-04',
      name: 'Breathable Hardwood Deck Slats',
      subAssembly: 'bed_support',
      subAssemblyLabel: 'King Bed · Legs, Spine & Slat Deck',
      appliesTo: 'bed',
      qtyPerUnit: bedDims.slatCount, // 14 pcs
      lengthMm: bedDims.cavityWidthMm - 8,
      widthMm: bedDims.slatWidthMm,
      thicknessMm: bedDims.slatThicknessMm,
      grainDirection: 'Quarter/Rift-Sawn',
      joineryOperations:
        'S4S planed, R3 eased top/bottom edges, end locator dowel bores (72 mm spacing)',
      assemblyStep: 4,
    },

    // =========================================================================
    // SUB-ASSEMBLY 3: WINGED "GARUD" RECLINED HEADBOARD
    // =========================================================================
    {
      partCode: 'BED-HBD-01',
      name: 'Outer Reclined Headboard Stiles',
      subAssembly: 'bed_headboard',
      subAssemblyLabel: 'King Bed · Winged Headboard',
      appliesTo: 'bed',
      qtyPerUnit: 2,
      lengthMm: hbStileLen,
      widthMm: 62,
      thicknessMm: 44,
      profileNote: `${bedDims.headboardReclineDeg}° angled base shoulder`,
      grainDirection: 'Vertical Straight-Grain',
      joineryOperations:
        '6.5° canted base tenon + twin deep mortises for crown & lower rails + brass pin bores',
      assemblyStep: 1,
    },
    {
      partCode: 'BED-HBD-02',
      name: 'Center Headboard Mullion Stile',
      subAssembly: 'bed_headboard',
      subAssemblyLabel: 'King Bed · Winged Headboard',
      appliesTo: 'bed',
      qtyPerUnit: 1,
      lengthMm: hbStileLen - 120,
      widthMm: 53,
      thicknessMm: 40,
      grainDirection: 'Vertical Straight-Grain',
      joineryOperations: 'Twin stub tenons into crown rail underside and lower backrest rail',
      assemblyStep: 1,
    },
    {
      partCode: 'BED-HBD-03',
      name: 'Winged Crown Top Rail',
      subAssembly: 'bed_headboard',
      subAssemblyLabel: 'King Bed · Winged Headboard',
      appliesTo: 'bed',
      qtyPerUnit: 1,
      lengthMm: hbCrownLen,
      widthMm: 76,
      thicknessMm: 47,
      profileNote: '24 mm winged overhang left & right',
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations:
        'Haunched mortise-and-tenon joints, 10 rear batten mortises, R6 sculpted wing ends',
      assemblyStep: 1,
    },
    {
      partCode: 'BED-HBD-04',
      name: 'Lower Backrest Cross-Rail',
      subAssembly: 'bed_headboard',
      subAssemblyLabel: 'King Bed · Winged Headboard',
      appliesTo: 'bed',
      qtyPerUnit: 1,
      lengthMm: bedDims.overallWidthMm,
      widthMm: 64,
      thicknessMm: 44,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations: 'Twin tenons into outer stiles + 10 top housing mortises for rear battens',
      assemblyStep: 1,
    },
    {
      partCode: 'BED-HBD-05',
      name: 'Rear Cushion Support Battens',
      subAssembly: 'bed_headboard',
      subAssemblyLabel: 'King Bed · Winged Headboard',
      appliesTo: 'bed',
      qtyPerUnit: 10,
      lengthMm: hbBattenLen,
      widthMm: 38,
      thicknessMm: 16,
      grainDirection: 'Vertical Straight-Grain',
      joineryOperations: 'S4S milled slats with 12 mm end stub tenons; glue-free expansion fit',
      assemblyStep: 1,
    },

    // =========================================================================
    // SUB-ASSEMBLY 4: COMPANION GARUD BEDSIDE TABLE (SCALED BY 0 / 1 / 2)
    // =========================================================================
    {
      partCode: 'NST-CAS-01',
      name: 'Side Table Top Tray Deck',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 1,
      lengthMm: tableDims.widthMm,
      widthMm: tableDims.depthMm,
      thicknessMm: 20,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations: 'Book-matched 2-board solid glue-up, rabbeted perimeter for gallery lip',
      assemblyStep: 5,
    },
    {
      partCode: 'NST-CAS-02',
      name: 'Side Table Case Bottom Panel',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 1,
      lengthMm: tableDims.widthMm - 8,
      widthMm: tableDims.depthMm - 8,
      thicknessMm: 18,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations: 'Stopped dado joinery into side cheeks + 4 corner leg socket seats',
      assemblyStep: 5,
    },
    {
      partCode: 'NST-CAS-03',
      name: 'Side Table Case Cheeks (Left & Right)',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 2,
      lengthMm: tableDims.depthMm - 6,
      widthMm: tableCaseInnerH,
      thicknessMm: 20,
      grainDirection: 'Vertical Straight-Grain',
      joineryOperations: 'Through-pinned brass tenon joints + soft-close runner mounting bores',
      assemblyStep: 5,
    },
    {
      partCode: 'NST-CAS-04',
      name: 'Side Table Rear Case Panel',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 1,
      lengthMm: tableDims.widthMm - 40,
      widthMm: tableCaseInnerH,
      thicknessMm: 16,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations: 'Rabbeted back fit + CNC milled bedside charging cable slot',
      assemblyStep: 5,
    },
    {
      partCode: 'NST-TRY-01',
      name: 'Gallery Tray Side Rim Strips',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 2,
      lengthMm: tableDims.depthMm,
      widthMm: 14,
      thicknessMm: tableDims.trayLipHeightMm,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations: '45° rear miter + gentle eased front finger-entry taper',
      assemblyStep: 5,
    },
    {
      partCode: 'NST-TRY-02',
      name: 'Gallery Tray Rear Rim Strip',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 1,
      lengthMm: tableDims.widthMm - 28,
      widthMm: 14,
      thicknessMm: tableDims.trayLipHeightMm,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations: '45° mitered ends, R3 chamfered top edge',
      assemblyStep: 5,
    },
    {
      partCode: 'NST-DRW-01',
      name: 'Flush Solid Timber Drawer Front',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 1,
      lengthMm: tableDims.widthMm - 47,
      widthMm: tableCaseInnerH - 7,
      thicknessMm: 20,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations:
        'Half-blind dovetail sockets + center M4 bore for solid brass T-bar pull (3.5 mm reveal)',
      assemblyStep: 6,
    },
    {
      partCode: 'NST-DRW-02',
      name: 'Dovetail Drawer Box Sides',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 2,
      lengthMm: 360,
      widthMm: 92,
      thicknessMm: 14,
      grainDirection: 'Quarter/Rift-Sawn',
      joineryOperations: 'Front half-blind dovetail tails, rear through-dovetails, bottom groove',
      assemblyStep: 6,
    },
    {
      partCode: 'NST-DRW-03',
      name: 'Dovetail Drawer Box Back',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 1,
      lengthMm: 425,
      widthMm: 84,
      thicknessMm: 14,
      grainDirection: 'Quarter/Rift-Sawn',
      joineryOperations: 'Through-dovetail pins + undermount soft-close catch notches',
      assemblyStep: 6,
    },
    {
      partCode: 'NST-DRW-04',
      name: 'Solid Hardwood Drawer Bottom Panel',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 1,
      lengthMm: 433,
      widthMm: 348,
      thicknessMm: 8,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations: 'Resawn solid panel with raised bevel edges for seasonal wood movement',
      assemblyStep: 6,
    },
    {
      partCode: 'NST-LEG-01',
      name: 'Tapered Side Table Legs',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 4,
      lengthMm: tableLegLen,
      widthMm: tableDims.legTopWidthMm,
      thicknessMm: tableDims.legTopWidthMm,
      profileNote: `Lathe tapered Ø${tableDims.legTopWidthMm} → Ø${tableDims.legBottomWidthMm} mm`,
      grainDirection: 'Vertical Straight-Grain',
      joineryOperations:
        'Turned from 50×50 blank, mortised at 190 mm datum for shelf stretchers + brass glide foot',
      assemblyStep: 5,
    },
    {
      partCode: 'NST-SHF-01',
      name: 'Lower Shelf Side Stretchers (190 mm Datum)',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 2,
      lengthMm: tableStretcherLen,
      widthMm: 24,
      thicknessMm: 20,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations: 'Round-shoulder tenons into tapered legs at exact 190 mm bed rail datum',
      assemblyStep: 5,
    },
    {
      partCode: 'NST-SHF-02',
      name: 'Lower Book-Deck Hardwood Slats',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 5,
      lengthMm: tableShelfSlatLen,
      widthMm: 48,
      thicknessMm: 13,
      grainDirection: 'Quarter/Rift-Sawn',
      joineryOperations: 'S4S planed battens housed into lower stretchers',
      assemblyStep: 5,
    },
  ];
}

export function getPartImageSrc(partCode: string, finish: 'light' | 'dark'): string {
  return `/renders/parts/${partCode.toLowerCase()}-${finish}.png`;
}

export function getPartXRayImageSrc(partCode: string, finish: 'light' | 'dark'): string {
  return `/renders/parts/${partCode.toLowerCase()}-xray-${finish}.png`;
}

export function getRequiredPartQty(
  part: WoodenPartSpec,
  sideTableConfig: SideTableConfig,
  batchCount: number
): number {
  if (part.appliesTo === 'bed') {
    return part.qtyPerUnit * batchCount;
  }
  const tableMultiplier =
    sideTableConfig === 'pair' ? 2 : sideTableConfig === 'single' ? 1 : 0;
  return part.qtyPerUnit * tableMultiplier * batchCount;
}
