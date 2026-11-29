import * as THREE from 'three';
import { BedDimensionsMm } from '../types/product';

export interface DimensionAnchor {
  id: string;
  labelKey: string;
  mmValue: number;
  secondaryMmValue?: number;
  worldMidpoint: THREE.Vector3;
}

const mm = (v: number) => v / 1000;

export function buildDimensionLinesGroup(dims: BedDimensionsMm): {
  group: THREE.Group;
  anchors: DimensionAnchor[];
  dispose: () => void;
} {
  const group = new THREE.Group();
  group.name = 'ArchitecturalDimensions';

  const overallW = mm(dims.overallWidthMm);
  const overallL = mm(dims.overallLengthMm);
  const headboardH = mm(dims.headboardHeightMm);
  const platformH = mm(dims.platformTopHeightMm);
  const clearanceH = mm(dims.underbedClearanceMm);

  const lineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#1C1917'),
    transparent: true,
    opacity: 0.65,
  });

  const points: THREE.Vector3[] = [];
  const addDimensionSegment = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    extDir: THREE.Vector3,
    extLen: number
  ) => {
    const aStart = a.clone().addScaledVector(extDir, 0.03);
    const aEnd = a.clone().addScaledVector(extDir, extLen + 0.04);
    const bStart = b.clone().addScaledVector(extDir, 0.03);
    const bEnd = b.clone().addScaledVector(extDir, extLen + 0.04);

    const dimA = a.clone().addScaledVector(extDir, extLen);
    const dimB = b.clone().addScaledVector(extDir, extLen);

    // Extension lines
    points.push(aStart, aEnd, bStart, bEnd);
    // Main dimension line
    points.push(dimA, dimB);

    return dimA.clone().lerp(dimB, 0.5);
  };

  // 1. Overall Width along front foot rail floor
  const widthMid = addDimensionSegment(
    new THREE.Vector3(-overallW / 2, 0.008, overallL / 2),
    new THREE.Vector3(overallW / 2, 0.008, overallL / 2),
    new THREE.Vector3(0, 0, 1),
    0.22
  );

  // 2. Overall Length along right side floor
  const lengthMid = addDimensionSegment(
    new THREE.Vector3(overallW / 2, 0.008, -overallL / 2),
    new THREE.Vector3(overallW / 2, 0.008, overallL / 2),
    new THREE.Vector3(1, 0, 0),
    0.24
  );

  // 3. Headboard Height on back-left
  const hbMid = addDimensionSegment(
    new THREE.Vector3(-overallW / 2, 0, -overallL / 2),
    new THREE.Vector3(-overallW / 2, headboardH, -overallL / 2),
    new THREE.Vector3(-1, 0, 0),
    0.22
  );

  // 4. Platform Height on front-left corner
  const platformMid = addDimensionSegment(
    new THREE.Vector3(-overallW / 2, 0, overallL / 2 - 0.12),
    new THREE.Vector3(-overallW / 2, platformH, overallL / 2 - 0.12),
    new THREE.Vector3(-1, 0, 0),
    0.2
  );

  // 5. Under-bed Clearance on front-right rail
  const clearanceMid = addDimensionSegment(
    new THREE.Vector3(overallW / 2, 0, overallL / 2 - 0.25),
    new THREE.Vector3(overallW / 2, clearanceH, overallL / 2 - 0.25),
    new THREE.Vector3(1, 0, 0),
    0.12
  );

  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const lineSegments = new THREE.LineSegments(geo, lineMat);
  group.add(lineSegments);

  const anchors: DimensionAnchor[] = [
    {
      id: 'overall-width',
      labelKey: 'Width',
      mmValue: dims.overallWidthMm,
      worldMidpoint: widthMid,
    },
    {
      id: 'overall-length',
      labelKey: 'Length',
      mmValue: dims.overallLengthMm,
      worldMidpoint: lengthMid,
    },
    {
      id: 'headboard-height',
      labelKey: 'Headboard',
      mmValue: dims.headboardHeightMm,
      worldMidpoint: hbMid,
    },
    {
      id: 'platform-height',
      labelKey: 'Platform',
      mmValue: dims.platformTopHeightMm,
      worldMidpoint: platformMid,
    },
    {
      id: 'clearance',
      labelKey: 'Clearance',
      mmValue: dims.underbedClearanceMm,
      worldMidpoint: clearanceMid,
    },
  ];

  return {
    group,
    anchors,
    dispose: () => {
      geo.dispose();
      lineMat.dispose();
    },
  };
}
