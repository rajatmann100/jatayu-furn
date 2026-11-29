export type FinishId = 'light' | 'dark';

export type MeasurementUnit = 'in' | 'cm' | 'mm';

export type CommerceMode = 'brochure' | 'instagram_shop' | 'direct_checkout';

export type SideTableConfig = 'pair' | 'single' | 'none';

export interface FinishVariant {
  id: FinishId;
  name: string;
  shortLabel: string;
  tagline: string;
  timberSpecies: string;
  oilFinish: string;
  upholsteryName: string;
  swatchHex: string;
  secondarySwatchHex: string;
  woodPalette: {
    base: string;
    grainDark: string;
    grainLight: string;
    roughness: number;
  };
  upholsteryHex: string;
  sheetHex: string;
  throwHex: string;
  brassHex: string;
  sku: string;
  sideTableSku: string;
  metaRetailerItemId: string;
}

export interface RenderedPhoto {
  id: string;
  angleKey: 'hero' | 'sidetable' | 'headboard' | 'profile' | 'structure';
  title: string;
  caption: string;
  cameraSpec: string;
  srcByFinish: Record<FinishId, string>;
}

export interface SideTableDimensionsMm {
  widthMm: number;
  depthMm: number;
  heightMm: number;
  trayLipHeightMm: number;
  drawerCaseHeightMm: number;
  lowerShelfHeightMm: number; // Matches bed underbedClearanceMm (190mm) for continuous shadow datum!
  legTopWidthMm: number;
  legBottomWidthMm: number;
  bedsideGapMm: number;
  totalSuiteWidthSingleMm: number;
  totalSuiteWidthPairMm: number;
}

export interface BedDimensionsMm {
  overallLengthMm: number;
  overallWidthMm: number;
  headboardHeightMm: number;
  platformTopHeightMm: number;
  underbedClearanceMm: number;
  railHeightMm: number;
  railThicknessMm: number;
  headboardDepthMm: number;
  headboardReclineDeg: number;
  mattressLengthMm: number;
  mattressWidthMm: number;
  recommendedMattressHeightMm: number;
  mattressRecessDepthMm: number;
  cavityLengthMm: number;
  cavityWidthMm: number;
  slatTopHeightMm: number;
  sleepingSurfaceHeightMm: number;
  slatCount: number;
  slatWidthMm: number;
  slatThicknessMm: number;
  slatGapMm: number;
  legInsetMm: number;
  legTopWidthMm: number;
  legBottomWidthMm: number;
  storageInternalDepthMm: number;
  storageVolumeLitres: number;
  hydraulicLiftAngleDeg: number;
}

export interface SpecItem {
  label: string;
  value: string;
  detail?: string;
}

export interface CompanionSideTableSpec {
  name: string;
  subtitle: string;
  summary: string;
  dimensionsMm: SideTableDimensionsMm;
  singlePriceINR: number;
  pairPriceINR: number;
  weightKg: {
    light: number;
    dark: number;
  };
  specs: SpecItem[];
}

export interface ProductBrochureSpec {
  id: string;
  editionNumber: string;
  collectionName: string;
  name: string;
  subtitle: string;
  category: string;
  summary: string;
  story: string;
  dimensionsMm: BedDimensionsMm;
  companionSideTable: CompanionSideTableSpec;
  finishes: Record<FinishId, FinishVariant>;
  renderedPhotos: RenderedPhoto[];
  engineeringSpecs: {
    structure: SpecItem[];
    materialsAndCraft: SpecItem[];
    mattressAndErgonomics: SpecItem[];
    deliveryAndAssembly: SpecItem[];
  };
  commerce: {
    mode: CommerceMode;
    indicativePriceINR: number;
    indicativePriceUSD: number;
    leadTimeWeeks: string;
    warrantyYears: number;
    madeToOrderLocation: string;
    instagramHandle: string;
    metaCatalogReady: boolean;
  };
}
