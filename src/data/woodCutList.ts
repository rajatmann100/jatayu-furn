import { BedDimensionsMm, SideTableConfig, SideTableDimensionsMm } from '../types/product';
import { WoodenPartSpec } from '../types/bom';

/**
 * Generates the exact millimeter-accurate wooden parts Bill of Materials (Cut List)
 * directly from the parametric Garud Hydraulic Storage King Bed and Companion Side Table specs.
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
  ); // 280 mm
  const centerLegLen = Math.max(80, bedDims.underbedClearanceMm - legGlideMm); // 104 mm
  const vaultDividerH = bedDims.railHeightMm - 55; // 215 mm center hinge spine
  const centerSpineThick = 42;
  const crossDividerLen = Math.round((bedDims.cavityWidthMm - centerSpineThick) / 2); // 897 mm
  const floorPanelLen = Math.round((bedDims.cavityLengthMm - 26) / 2 - 6); // 975 mm
  const floorPanelWid = Math.round((bedDims.cavityWidthMm - centerSpineThick) / 2 - 8); // 889 mm
  const wingWidthMm = Math.round((bedDims.cavityWidthMm - centerSpineThick) / 2 - 6); // 891 mm

  const hbStileLen = bedDims.headboardHeightMm - bedDims.underbedClearanceMm; // 950 mm
  const hbCrownLen = bedDims.overallWidthMm + 24 * 2; // 1988 mm (24mm winged overhang each side)
  const hbBattenLen = hbStileLen - 76 - 180; // 694 mm

  const tableLegLen = tableDims.heightMm - 18 - 5; // 537 mm
  const tableStretcherLen = tableDims.depthMm - 28 * 2; // 364 mm
  const tableShelfSlatLen = tableDims.widthMm - 28 * 2 - 10; // 434 mm
  const tableCaseInnerH = tableDims.drawerCaseHeightMm - Math.round(20 * 1.9); // 110 mm

  return [
    // =========================================================================
    // SUB-ASSEMBLY 1: KING BED DEEP VAULT PERIMETER FRAME
    // =========================================================================
    {
      partCode: 'BED-FRM-01',
      name: 'Vault Left & Right Side Rails',
      subAssembly: 'bed_frame',
      subAssemblyLabel: 'King Bed · Vault Perimeter',
      appliesTo: 'bed',
      qtyPerUnit: 2,
      lengthMm: sideRailLen,
      widthMm: bedDims.railHeightMm,
      thicknessMm: bedDims.railThicknessMm,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations:
        'Mitered corner shoulders, 1200N gas-strut pivot plates, R5 chamfered arris',
      assemblyStep: 2,
    },
    {
      partCode: 'BED-FRM-02',
      name: 'Vault Front Foot Rail',
      subAssembly: 'bed_frame',
      subAssemblyLabel: 'King Bed · Vault Perimeter',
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
      name: 'Vault Rear Structural Cross-Rail',
      subAssembly: 'bed_frame',
      subAssemblyLabel: 'King Bed · Vault Perimeter',
      appliesTo: 'bed',
      qtyPerUnit: 1,
      lengthMm: bedDims.overallWidthMm,
      widthMm: bedDims.railHeightMm,
      thicknessMm: bedDims.railThicknessMm,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations:
        'M8 headboard upright inserts + hydraulic rear hinge mounts + center divider housing',
      assemblyStep: 1,
    },
    {
      partCode: 'BED-FRM-04',
      name: 'Vault Lower Floor Bearers',
      subAssembly: 'bed_frame',
      subAssemblyLabel: 'King Bed · Vault Perimeter',
      appliesTo: 'bed',
      qtyPerUnit: 2,
      lengthMm: bedDims.cavityLengthMm - 40,
      widthMm: 28,
      thicknessMm: 28,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations:
        'Countersunk screw & glue-block bores along lower inside of vault side rails',
      assemblyStep: 2,
    },

    // =========================================================================
    // SUB-ASSEMBLY 2: TWIN-WING PISTON STORAGE VAULT & LIFT FRAMES
    // =========================================================================
    {
      partCode: 'BED-VLT-01',
      name: 'Center Hinge Spine & Vault Divider',
      subAssembly: 'bed_storage',
      subAssemblyLabel: 'King Bed · Twin-Wing Storage Vault',
      appliesTo: 'bed',
      qtyPerUnit: 1,
      lengthMm: bedDims.cavityLengthMm,
      widthMm: vaultDividerH,
      thicknessMm: centerSpineThick,
      grainDirection: 'Quarter/Rift-Sawn',
      joineryOperations:
        'Top twin wing-hinge mortises + center cross-divider dado + lower floor rabbet',
      assemblyStep: 3,
    },
    {
      partCode: 'BED-VLT-02',
      name: 'Vault Transverse Cross-Dividers',
      subAssembly: 'bed_storage',
      subAssemblyLabel: 'King Bed · Twin-Wing Storage Vault',
      appliesTo: 'bed',
      qtyPerUnit: 2,
      lengthMm: crossDividerLen,
      widthMm: vaultDividerH - 20,
      thicknessMm: 26,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations:
        'Stopped dado joinery forming 4 dust-sealed luggage & razai compartments',
      assemblyStep: 3,
    },
    {
      partCode: 'BED-VLT-03',
      name: 'Removable Vault Floor Panels',
      subAssembly: 'bed_storage',
      subAssemblyLabel: 'King Bed · Twin-Wing Storage Vault',
      appliesTo: 'bed',
      qtyPerUnit: 4,
      lengthMm: floorPanelLen,
      widthMm: floorPanelWid,
      thicknessMm: 16,
      profileNote: 'Ø32 mm brass finger-lift ring',
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations:
        'Edge-glued T&G solid hardwood panels; lifts out for deep floor access',
      assemblyStep: 3,
    },
    {
      partCode: 'BED-LFT-01',
      name: 'Wing Lift Longitudinal Stiles (2 Wings)',
      subAssembly: 'bed_storage',
      subAssemblyLabel: 'King Bed · Twin-Wing Storage Vault',
      appliesTo: 'bed',
      qtyPerUnit: 4,
      lengthMm: bedDims.cavityLengthMm - 20,
      widthMm: 54,
      thicknessMm: 32,
      grainDirection: 'Quarter/Rift-Sawn',
      joineryOperations:
        '2 inner hinge stiles + 2 outer lift stiles with 14 slat pockets & leather pull loops',
      assemblyStep: 4,
    },
    {
      partCode: 'BED-LFT-02',
      name: 'Wing Lift End Cross-Rails (Piston Mounts)',
      subAssembly: 'bed_storage',
      subAssemblyLabel: 'King Bed · Twin-Wing Storage Vault',
      appliesTo: 'bed',
      qtyPerUnit: 4,
      lengthMm: wingWidthMm - 64,
      widthMm: 54,
      thicknessMm: 32,
      grainDirection: 'Quarter/Rift-Sawn',
      joineryOperations:
        'Front & rear rails for Left & Right wings + M8 ball-stud plates for 4 gas pistons',
      assemblyStep: 4,
    },

    // =========================================================================
    // SUB-ASSEMBLY 3: SWEEPER-CLEARANCE LEGS & 14 DECK SLATS
    // =========================================================================
    {
      partCode: 'BED-SUP-01',
      name: 'Tapered Corner Vault Legs',
      subAssembly: 'bed_support',
      subAssemblyLabel: 'King Bed · Legs & 14-Slat Deck',
      appliesTo: 'bed',
      qtyPerUnit: 4,
      lengthMm: cornerLegLen,
      widthMm: bedDims.legTopWidthMm,
      thicknessMm: bedDims.legTopWidthMm,
      profileNote: `Lathe tapered Ø${bedDims.legTopWidthMm} → Ø${bedDims.legBottomWidthMm} mm`,
      grainDirection: 'Vertical Straight-Grain',
      joineryOperations:
        '110 mm sweeper/robot-vac floor clearance + top M10 hanger stud + brass glide',
      assemblyStep: 1,
    },
    {
      partCode: 'BED-SUP-03',
      name: 'Center Vault Leveling Legs',
      subAssembly: 'bed_support',
      subAssemblyLabel: 'King Bed · Legs & 14-Slat Deck',
      appliesTo: 'bed',
      qtyPerUnit: 2,
      lengthMm: centerLegLen,
      widthMm: 52,
      thicknessMm: 52,
      profileNote: 'Lathe tapered Ø52 → Ø42 mm',
      grainDirection: 'Vertical Straight-Grain',
      joineryOperations:
        'Supports 160 kg vault payload beneath center divider + adjustable brass leveler',
      assemblyStep: 3,
    },
    {
      partCode: 'BED-SUP-04',
      name: 'Half-Span Wing Deck Slats (14 per Wing)',
      subAssembly: 'bed_support',
      subAssemblyLabel: 'King Bed · Legs & 28 Wing Slats',
      appliesTo: 'bed',
      qtyPerUnit: bedDims.slatCount * 2, // 28 pcs (14 Left Wing + 14 Right Wing)
      lengthMm: wingWidthMm - 24,
      widthMm: bedDims.slatWidthMm,
      thicknessMm: bedDims.slatThicknessMm,
      grainDirection: 'Quarter/Rift-Sawn',
      joineryOperations:
        'Short 867 mm half-span slats mortised into Left & Right Garuda Wing lift frames',
      assemblyStep: 4,
    },

    // =========================================================================
    // SUB-ASSEMBLY 4: WINGED "GARUD" RECLINED HEADBOARD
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
    // SUB-ASSEMBLY 5: COMPANION GARUD BEDSIDE TABLE (SCALED BY 0 / 1 / 2)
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
        'Turned from 50×50 blank, mortised at 110 mm datum for shelf stretchers + brass glide foot',
      assemblyStep: 5,
    },
    {
      partCode: 'NST-SHF-01',
      name: 'Lower Shelf Side Stretchers (110 mm Datum)',
      subAssembly: 'side_table',
      subAssemblyLabel: 'Companion · Garud Side Table',
      appliesTo: 'side_table',
      qtyPerUnit: 2,
      lengthMm: tableStretcherLen,
      widthMm: 24,
      thicknessMm: 20,
      grainDirection: 'Horizontal Long-Grain',
      joineryOperations: 'Round-shoulder tenons into tapered legs at exact 110 mm bed clearance datum',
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
  return `${import.meta.env.BASE_URL}renders/parts/${partCode.toLowerCase()}-${finish}.png`;
}

export function getPartXRayImageSrc(partCode: string, finish: 'light' | 'dark'): string {
  return `${import.meta.env.BASE_URL}renders/parts/${partCode.toLowerCase()}-xray-${finish}.png`;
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
