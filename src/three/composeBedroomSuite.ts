import * as THREE from 'three';
import {
  BedDimensionsMm,
  FinishVariant,
  SideTableConfig,
  SideTableDimensionsMm,
} from '../types/product';
import { buildKingBedModel, BuiltKingBed } from './buildKingBed';
import { buildSideTablesSuite, BuiltSideTablesSuite } from './buildSideTable';

export interface BuiltBedroomSuite {
  root: THREE.Group;
  bed: BuiltKingBed;
  sideTables: BuiltSideTablesSuite;
  dispose: () => void;
}

export function composeBedroomSuite(
  bedDims: BedDimensionsMm,
  tableDims: SideTableDimensionsMm,
  variant: FinishVariant,
  showBedding: boolean,
  suiteConfig: SideTableConfig,
  showAccessories: boolean,
  initialLiftProgress = 0
): BuiltBedroomSuite {
  const root = new THREE.Group();
  root.name = 'JatayuGarudKingBedroomSuite';

  const bed = buildKingBedModel(bedDims, variant, showBedding, initialLiftProgress);
  const sideTables = buildSideTablesSuite(
    bedDims,
    tableDims,
    variant,
    suiteConfig,
    showAccessories
  );

  root.add(bed.root);
  root.add(sideTables.root);

  return {
    root,
    bed,
    sideTables,
    dispose: () => {
      bed.dispose();
      sideTables.dispose();
    },
  };
}
