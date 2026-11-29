import * as THREE from 'three';
import {
  BedDimensionsMm,
  SideTableConfig,
  SideTableDimensionsMm,
} from '../types/product';

export interface DimensionAnchor {
  id: string;
  labelKey: string;
  mmValue: number;
  secondaryMmValue?: number;
  worldMidpoint: THREE.Vector3;
}

const mm = (v: number) => v / 1000;

export interface DimensionLineOptions {
  suiteConfig?: SideTableConfig;
  tableDims?: SideTableDimensionsMm;
}

export function buildDimensionLinesGroup(
  dims: BedDimensionsMm,
  options: DimensionLineOptions = {}
): {
  group: THREE.Group;
  anchors: DimensionAnchor[];
  dispose: () => void;
} {
  const group = new THREE.Group();
  group.name = 'ArchitecturalDimensions';

  const suiteConfig = options.suiteConfig ?? 'none';
  const tableDims = options.tableDims;

  const overallW = mm(dims.overallWidthMm);
  const overallL = mm(dims.overallLengthMm);
  const headboardH = mm(dims.headboardHeightMm);
  const platformH = mm(dims.platformTopHeightMm);
  const clearanceH = mm(dims.underbedClearanceMm);

  let suiteWidthMm = dims.overallWidthMm;
  if (tableDims && suiteConfig === 'pair') {
    suiteWidthMm = tableDims.totalSuiteWidthPairMm;
  } else if (tableDims && suiteConfig === 'single') {
    suiteWidthMm = tableDims.totalSuiteWidthSingleMm;
  }
  const suiteW = mm(suiteWidthMm);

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

    points.push(aStart, aEnd, bStart, bEnd);
    points.push(dimA, dimB);

    return dimA.clone().lerp(dimB, 0.5);
  };

  const useSuiteSpan = suiteConfig !== 'none' && tableDims;
  const widthSpan = useSuiteSpan ? suiteW : overallW;

  const widthMid = addDimensionSegment(
    new THREE.Vector3(-widthSpan / 2, 0.008, overallL / 2),
    new THREE.Vector3(widthSpan / 2, 0.008, overallL / 2),
    new THREE.Vector3(0, 0, 1),
    useSuiteSpan ? 0.28 : 0.22
  );

  const lengthMid = addDimensionSegment(
    new THREE.Vector3(overallW / 2, 0.008, -overallL / 2),
    new THREE.Vector3(overallW / 2, 0.008, overallL / 2),
    new THREE.Vector3(1, 0, 0),
    0.24
  );

  const hbMid = addDimensionSegment(
    new THREE.Vector3(-overallW / 2, 0, -overallL / 2),
    new THREE.Vector3(-overallW / 2, headboardH, -overallL / 2),
    new THREE.Vector3(-1, 0, 0),
    0.22
  );

  const platformMid = addDimensionSegment(
    new THREE.Vector3(-overallW / 2, 0, overallL / 2 - 0.12),
    new THREE.Vector3(-overallW / 2, platformH, overallL / 2 - 0.12),
    new THREE.Vector3(-1, 0, 0),
    0.2
  );

  const clearanceMid = addDimensionSegment(
    new THREE.Vector3(overallW / 2, 0, overallL / 2 - 0.25),
    new THREE.Vector3(overallW / 2, clearanceH, overallL / 2 - 0.25),
    new THREE.Vector3(1, 0, 0),
    0.12
  );

  let nightstandHMid: THREE.Vector3 | null = null;
  if (useSuiteSpan && tableDims) {
    const tableH = mm(tableDims.heightMm);
    const sideCenterX =
      mm(dims.overallWidthMm) / 2 + mm(tableDims.bedsideGapMm) + mm(tableDims.widthMm) / 2;
    const sideCenterZ = -overallL / 2 + 0.045 + mm(tableDims.depthMm) / 2;
    nightstandHMid = addDimensionSegment(
      new THREE.Vector3(-sideCenterX, 0, sideCenterZ),
      new THREE.Vector3(-sideCenterX, tableH, sideCenterZ),
      new THREE.Vector3(-1, 0, 0),
      0.14
    );
  }

  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const lineSegments = new THREE.LineSegments(geo, lineMat);
  group.add(lineSegments);

  const anchors: DimensionAnchor[] = [
    {
      id: useSuiteSpan ? 'suite-width' : 'overall-width',
      labelKey: useSuiteSpan ? 'Suite W' : 'Width',
      mmValue: suiteWidthMm,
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

  if (useSuiteSpan && tableDims) {
    anchors.push({
      id: 'overall-width',
      labelKey: 'Bed W',
      mmValue: dims.overallWidthMm,
      worldMidpoint: new THREE.Vector3(0, 0.02, overallL / 2 + 0.14),
    });
  }

  if (nightstandHMid && tableDims) {
    anchors.push({
      id: 'nightstand-height',
      labelKey: 'Nightstand',
      mmValue: tableDims.heightMm,
      worldMidpoint: nightstandHMid,
    });
  }

  return {
    group,
    anchors,
    dispose: () => {
      geo.dispose();
      lineMat.dispose();
    },
  };
}