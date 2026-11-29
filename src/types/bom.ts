export type ProductionStage =
  | 'queued'
  | 'milled'
  | 'joinery'
  | 'sanded_oiled'
  | 'qc_ready';

export type SubAssemblyId =
  | 'bed_frame'
  | 'bed_storage'
  | 'bed_support'
  | 'bed_headboard'
  | 'side_table';

export interface WoodenPartSpec {
  partCode: string;
  name: string;
  subAssembly: SubAssemblyId;
  subAssemblyLabel: string;
  appliesTo: 'bed' | 'side_table';
  /** Quantity required per single furniture unit (per 1 King Bed, or per 1 Side Table) */
  qtyPerUnit: number;
  /** Finished milled length in mm (along grain) */
  lengthMm: number;
  /** Finished milled width (or max turned diameter) in mm */
  widthMm: number;
  /** Finished milled thickness (or rough square blank thickness for turned parts) in mm */
  thicknessMm: number;
  /** Optional profile note e.g. turned taper Ø68 → Ø44 mm */
  profileNote?: string;
  grainDirection: 'Horizontal Long-Grain' | 'Vertical Straight-Grain' | 'Quarter/Rift-Sawn';
  joineryOperations: string;
  assemblyStep: number;
}

export interface PartTrackingRecord {
  stage: ProductionStage;
  completedQty: number;
  notes?: string;
}

export const PRODUCTION_STAGES: Array<{
  id: ProductionStage;
  label: string;
  shortLabel: string;
  progressWeight: number;
}> = [
  { id: 'queued', label: '1 · Queued (Rough Stock)', shortLabel: 'Queued', progressWeight: 0 },
  { id: 'milled', label: '2 · Cut & Milled (S4S)', shortLabel: 'Milled', progressWeight: 0.35 },
  { id: 'joinery', label: '3 · Mortise & Tenon / Lathe', shortLabel: 'Joinery', progressWeight: 0.65 },
  { id: 'sanded_oiled', label: '4 · Sanded & Hardwax Oiled', shortLabel: 'Oiled', progressWeight: 0.9 },
  { id: 'qc_ready', label: '5 · QC Passed · Assembly Ready', shortLabel: 'QC Ready', progressWeight: 1 },
];
