import { KING_BED_SPEC } from './kingBedSpec';
import { generateWoodenCutList } from './woodCutList';
import { FinishId } from '../types/product';

/**
 * Storefront catalog.
 *
 * To add a piece: append one object to CATALOG (name, price, photos, four short
 * specs, and which cut-list family supplies its parts).
 * To rename a part on the Parts tab, add a line to PART_LABELS. Parts missing
 * from that map still show, using their engineering name.
 */

export type SpecIcon = 'ruler' | 'bed' | 'archive' | 'clearance' | 'height' | 'drawer';

export interface CatalogSpec {
  icon: SpecIcon;
  label: string;
  value: string;
}

export interface CatalogPhoto {
  id: string;
  label: string;
  srcByFinish: Record<FinishId, string>;
}

export interface CatalogItem {
  id: string;
  name: string;
  kind: string;
  priceINR: number;
  photos: CatalogPhoto[];
  specs: CatalogSpec[];
  /** Cut-list family shown on the Parts tab. */
  partFamily: 'bed' | 'side_table';
}

export interface CatalogPartView {
  code: string;
  name: string;
  group: string;
  qty: number;
  size: string;
}

export interface FinishOption {
  id: FinishId;
  label: string;
  hex: string;
}

const bedPhotos = Object.fromEntries(KING_BED_SPEC.renderedPhotos.map((photo) => [photo.angleKey, photo]));

const bed = KING_BED_SPEC.dimensionsMm;
const table = KING_BED_SPEC.companionSideTable.dimensionsMm;

function cm(mm: number): number {
  return Math.round(mm / 10);
}

function pair(aMm: number, bMm: number): string {
  return `${cm(aMm)} × ${cm(bMm)} cm`;
}

export const FINISHES: FinishOption[] = [
  { id: 'light', label: 'Ash', hex: KING_BED_SPEC.finishes.light.swatchHex },
  { id: 'dark', label: 'Teak', hex: KING_BED_SPEC.finishes.dark.swatchHex },
];

export const CATALOG: CatalogItem[] = [
  {
    id: 'garud-king-bed',
    name: 'Garud King Bed',
    kind: 'Bed',
    priceINR: KING_BED_SPEC.commerce.indicativePriceINR,
    partFamily: 'bed',
    photos: [
      { id: 'suite', label: 'Suite', srcByFinish: bedPhotos.hero.srcByFinish },
      { id: 'profile', label: 'Profile', srcByFinish: bedPhotos.profile.srcByFinish },
      { id: 'headboard', label: 'Headboard', srcByFinish: bedPhotos.headboard.srcByFinish },
      { id: 'wings', label: 'Wings', srcByFinish: bedPhotos.structure.srcByFinish },
    ],
    specs: [
      { icon: 'ruler', label: 'Size', value: pair(bed.overallLengthMm, bed.overallWidthMm) },
      { icon: 'bed', label: 'Mattress', value: 'King' },
      { icon: 'archive', label: 'Vault', value: `${bed.storageVolumeLitres} L` },
      { icon: 'clearance', label: 'Floor', value: `${cm(bed.underbedClearanceMm)} cm` },
    ],
  },
  {
    id: 'garud-bedside',
    name: 'Garud Bedside',
    kind: 'Table',
    priceINR: KING_BED_SPEC.companionSideTable.singlePriceINR,
    partFamily: 'side_table',
    photos: [{ id: 'table', label: 'Table', srcByFinish: bedPhotos.sidetable.srcByFinish }],
    specs: [
      { icon: 'ruler', label: 'Top', value: pair(table.widthMm, table.depthMm) },
      { icon: 'height', label: 'Height', value: `${cm(table.heightMm)} cm` },
      { icon: 'drawer', label: 'Drawer', value: 'Soft-close' },
      { icon: 'clearance', label: 'Shelf', value: `${cm(table.lowerShelfHeightMm)} cm` },
    ],
  },
];

const PART_LABELS: Record<string, { name: string; group: string }> = {
  'BED-FRM-01': { name: 'Side rails', group: 'Frame' },
  'BED-FRM-02': { name: 'Foot rail', group: 'Frame' },
  'BED-FRM-03': { name: 'Rear rail', group: 'Frame' },
  'BED-FRM-04': { name: 'Floor bearers', group: 'Frame' },
  'BED-VLT-01': { name: 'Center spine', group: 'Vault' },
  'BED-VLT-02': { name: 'Cross dividers', group: 'Vault' },
  'BED-VLT-03': { name: 'Floor panels', group: 'Vault' },
  'BED-LFT-01': { name: 'Wing stiles', group: 'Wings' },
  'BED-LFT-02': { name: 'Wing rails', group: 'Wings' },
  'BED-SUP-01': { name: 'Corner legs', group: 'Deck' },
  'BED-SUP-03': { name: 'Center legs', group: 'Deck' },
  'BED-SUP-04': { name: 'Deck slats', group: 'Deck' },
  'BED-HBD-01': { name: 'Outer stiles', group: 'Headboard' },
  'BED-HBD-02': { name: 'Center stile', group: 'Headboard' },
  'BED-HBD-03': { name: 'Crown rail', group: 'Headboard' },
  'BED-HBD-04': { name: 'Backrest rail', group: 'Headboard' },
  'BED-HBD-05': { name: 'Cushion battens', group: 'Headboard' },
  'NST-CAS-01': { name: 'Tray top', group: 'Case' },
  'NST-CAS-02': { name: 'Case bottom', group: 'Case' },
  'NST-CAS-03': { name: 'Case sides', group: 'Case' },
  'NST-CAS-04': { name: 'Rear panel', group: 'Case' },
  'NST-TRY-01': { name: 'Tray sides', group: 'Case' },
  'NST-TRY-02': { name: 'Tray back', group: 'Case' },
  'NST-DRW-01': { name: 'Drawer front', group: 'Drawer' },
  'NST-DRW-02': { name: 'Drawer sides', group: 'Drawer' },
  'NST-DRW-03': { name: 'Drawer back', group: 'Drawer' },
  'NST-DRW-04': { name: 'Drawer bottom', group: 'Drawer' },
  'NST-LEG-01': { name: 'Legs', group: 'Base' },
  'NST-SHF-01': { name: 'Shelf stretchers', group: 'Base' },
  'NST-SHF-02': { name: 'Shelf slats', group: 'Base' },
};

const GROUP_ORDER = ['Frame', 'Vault', 'Wings', 'Deck', 'Headboard', 'Case', 'Drawer', 'Base'];

export function getCatalogItem(id: string | null): CatalogItem | undefined {
  if (!id) return undefined;
  return CATALOG.find((item) => item.id === id);
}

export function getItemParts(item: CatalogItem): CatalogPartView[] {
  const cut = generateWoodenCutList(bed, table);
  return cut
    .map((part, index) => ({ part, index }))
    .filter(({ part }) => part.appliesTo === item.partFamily)
    .map(({ part, index }) => {
      const label = PART_LABELS[part.partCode];
      return {
        index,
        code: part.partCode,
        name: label?.name ?? part.name,
        group: label?.group ?? part.subAssemblyLabel,
        qty: part.qtyPerUnit,
        size: `${part.lengthMm} × ${part.widthMm} × ${part.thicknessMm}`,
      };
    })
    .sort((a, b) => {
      const ga = GROUP_ORDER.indexOf(a.group);
      const gb = GROUP_ORDER.indexOf(b.group);
      const groupDelta = (ga === -1 ? 99 : ga) - (gb === -1 ? 99 : gb);
      if (groupDelta !== 0) return groupDelta;
      return a.index - b.index;
    })
    .map(({ index: _index, ...part }) => part);
}

export function groupParts(parts: CatalogPartView[]): Array<{ name: string; parts: CatalogPartView[] }> {
  const groups: Array<{ name: string; parts: CatalogPartView[] }> = [];
  for (const part of parts) {
    const last = groups[groups.length - 1];
    if (last && last.name === part.group) last.parts.push(part);
    else groups.push({ name: part.group, parts: [part] });
  }
  return groups;
}
