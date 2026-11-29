import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { BedDimensionsMm, FinishVariant } from '../types/product';
import { createFabricBumpTexture, createWoodTextures } from './proceduralTextures';

export interface BuiltKingBed {
  root: THREE.Group;
  beddingGroup: THREE.Group;
  vaultContentsGroup: THREE.Group;
  structureGroup: THREE.Group;
  leftWingGroup: THREE.Group;
  rightWingGroup: THREE.Group;
  setWingLiftProgress: (leftProgress: number, rightProgress?: number) => void;
  setLiftProgress: (progress: number) => void;
  dispose: () => void;
}

const mm = (val: number) => val / 1000;

export function buildKingBedModel(
  dims: BedDimensionsMm,
  variant: FinishVariant,
  showBedding: boolean,
  initialLiftProgress = 0
): BuiltKingBed {
  const root = new THREE.Group();
  root.name = 'JatayuGarudKingBed';

  const structureGroup = new THREE.Group();
  structureGroup.name = 'TimberStructureGroup';

  const leftWingGroup = new THREE.Group();
  leftWingGroup.name = 'GarudaLeftWingGroup';

  const rightWingGroup = new THREE.Group();
  rightWingGroup.name = 'GarudaRightWingGroup';

  const beddingGroup = new THREE.Group();
  beddingGroup.name = 'StyledBeddingStateProxy';
  beddingGroup.visible = showBedding;
  const beddingMeshes: THREE.Object3D[] = [];

  const vaultContentsGroup = new THREE.Group();
  vaultContentsGroup.name = 'VaultStoredItemsGroup';
  vaultContentsGroup.visible = showBedding;

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const woodTex = createWoodTextures(variant);
  track(woodTex.horizontalMap);
  track(woodTex.verticalMap);
  track(woodTex.horizontalBump);
  track(woodTex.verticalBump);

  const fabricBump = track(createFabricBumpTexture(150));
  const throwBump = track(createFabricBumpTexture(85));

  const woodHorizontalMat = track(
    new THREE.MeshStandardMaterial({
      map: woodTex.horizontalMap,
      bumpMap: woodTex.horizontalBump,
      bumpScale: 0.0022,
      roughness: variant.woodPalette.roughness,
      metalness: 0.03,
    })
  );

  const woodVerticalMat = track(
    new THREE.MeshStandardMaterial({
      map: woodTex.verticalMap,
      bumpMap: woodTex.verticalBump,
      bumpScale: 0.0022,
      roughness: variant.woodPalette.roughness,
      metalness: 0.03,
    })
  );

  const slatWoodMat = track(
    new THREE.MeshStandardMaterial({
      map: woodTex.horizontalMap,
      bumpMap: woodTex.horizontalBump,
      bumpScale: 0.0018,
      roughness: Math.min(0.74, variant.woodPalette.roughness + 0.1),
      metalness: 0.02,
    })
  );

  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(variant.brassHex),
      roughness: 0.28,
      metalness: 0.88,
    })
  );

  const matteSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#22201E'),
      roughness: 0.42,
      metalness: 0.78,
    })
  );

  const chromeRodMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#DCD9D2'),
      roughness: 0.16,
      metalness: 0.94,
    })
  );

  const upholsteryMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(variant.upholsteryHex),
      bumpMap: fabricBump,
      bumpScale: 0.0028,
      roughness: 0.86,
      metalness: 0.0,
      sheen: 0.42,
      sheenRoughness: 0.78,
      sheenColor: new THREE.Color('#FFFDF9'),
    })
  );

  const sheetMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(variant.sheetHex),
      bumpMap: fabricBump,
      bumpScale: 0.0014,
      roughness: 0.82,
      metalness: 0.0,
      sheen: 0.28,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color('#FFFFFF'),
    })
  );

  const throwMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(variant.throwHex),
      bumpMap: throwBump,
      bumpScale: 0.0038,
      roughness: 0.88,
      metalness: 0.0,
      sheen: 0.48,
      sheenRoughness: 0.75,
      sheenColor: new THREE.Color('#EDE6DC'),
    })
  );

  const leatherStrapMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(variant.id === 'light' ? '#8C623E' : '#332016'),
      roughness: 0.48,
      metalness: 0.05,
    })
  );

  const luggageShellMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(variant.id === 'light' ? '#4F4942' : '#36322E'),
      roughness: 0.46,
      metalness: 0.18,
    })
  );

  const linenOrganizerMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E3DCD0'),
      bumpMap: fabricBump,
      bumpScale: 0.002,
      roughness: 0.9,
    })
  );

  const overallW = mm(dims.overallWidthMm);
  const overallL = mm(dims.overallLengthMm);
  const railT = mm(dims.railThicknessMm);
  const railH = mm(dims.railHeightMm); // 0.270m
  const clearanceY = mm(dims.underbedClearanceMm); // 0.110m
  const platformTopY = mm(dims.platformTopHeightMm); // 0.380m
  const cavityW = mm(dims.cavityWidthMm);
  const cavityL = mm(dims.cavityLengthMm);
  const headboardDepth = mm(dims.headboardDepthMm);
  const headboardH = mm(dims.headboardHeightMm);
  const slatTopY = mm(dims.slatTopHeightMm); // 0.335m
  const slatT = mm(dims.slatThicknessMm);
  const slatW = mm(dims.slatWidthMm);

  const zBackOuter = -overallL / 2;
  const zFrontOuter = overallL / 2;
  const zCavityStart = zBackOuter + headboardDepth;
  const zCavityEnd = zFrontOuter - railT;
  const zCavityCenter = (zCavityStart + zCavityEnd) / 2;
  const railCenterY = clearanceY + railH / 2;

  const tagPart = (mesh: THREE.Mesh, partCode: string) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.partCode = partCode;
    return mesh;
  };

  const enableShadows = (mesh: THREE.Mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // ===========================================================================
  // 1. DEEP SOLID-WOOD VAULT PERIMETER FRAME (FLOATING 110mm ABOVE FLOOR)
  // ===========================================================================
  const sideRailLength = cavityL + railT;
  const sideRailGeo = track(new RoundedBoxGeometry(railT, railH, sideRailLength, 4, 0.005));

  const leftRail = tagPart(new THREE.Mesh(sideRailGeo, woodHorizontalMat), 'BED-FRM-01');
  leftRail.position.set(-(cavityW / 2 + railT / 2), railCenterY, zCavityCenter);
  structureGroup.add(leftRail);

  const rightRail = tagPart(new THREE.Mesh(sideRailGeo, woodHorizontalMat), 'BED-FRM-01');
  rightRail.position.set(cavityW / 2 + railT / 2, railCenterY, zCavityCenter);
  structureGroup.add(rightRail);

  const crossRailGeo = track(new RoundedBoxGeometry(overallW, railH, railT, 4, 0.005));
  const footRail = tagPart(new THREE.Mesh(crossRailGeo, woodHorizontalMat), 'BED-FRM-02');
  footRail.position.set(0, railCenterY, zFrontOuter - railT / 2);
  structureGroup.add(footRail);

  const rearFrameRail = tagPart(new THREE.Mesh(crossRailGeo, woodHorizontalMat), 'BED-FRM-03');
  rearFrameRail.position.set(0, railCenterY, zCavityStart - railT / 2);
  structureGroup.add(rearFrameRail);

  const pinGeo = track(new THREE.CylinderGeometry(0.0038, 0.0038, 0.006, 16));
  pinGeo.rotateX(Math.PI / 2);
  for (const side of [-1, 1]) {
    for (const dy of [-0.055, 0.055]) {
      const pin = new THREE.Mesh(pinGeo, brassMat);
      pin.position.set(
        side * (overallW / 2 - railT / 2),
        railCenterY + dy,
        zFrontOuter + 0.001
      );
      structureGroup.add(pin);
    }
  }

  // Lower Vault Floor Bearers along inner bottom edge of side rails
  const bearerSize = 0.028;
  const bearerGeo = track(new RoundedBoxGeometry(bearerSize, bearerSize, cavityL - 0.04, 2, 0.002));
  for (const side of [-1, 1]) {
    const bearer = tagPart(new THREE.Mesh(bearerGeo, woodHorizontalMat), 'BED-FRM-04');
    bearer.position.set(
      side * (cavityW / 2 - bearerSize / 2),
      clearanceY + 0.004 + bearerSize / 2,
      zCavityCenter
    );
    structureGroup.add(bearer);
  }

  // ===========================================================================
  // 2. SWEEPER-FRIENDLY TAPERED CORNER & CENTER VAULT LEGS (110mm CLEARANCE)
  // ===========================================================================
  const legTopR = mm(dims.legTopWidthMm) / 2;
  const legBotR = mm(dims.legBottomWidthMm) / 2;
  const glideH = 0.006;
  const legHeight = clearanceY + railH * 0.65 - glideH;
  const legGeo = track(new THREE.CylinderGeometry(legTopR, legBotR, legHeight, 24));
  const glideGeo = track(new THREE.CylinderGeometry(legBotR * 0.96, legBotR * 0.92, glideH, 24));

  const legInset = mm(dims.legInsetMm);
  const legX = overallW / 2 - legInset - legTopR;
  const legZFront = zFrontOuter - legInset - legTopR;
  const legZRear = zCavityStart - railT + legInset + legTopR;

  for (const [lx, lz] of [
    [-legX, legZFront],
    [legX, legZFront],
    [-legX, legZRear],
    [legX, legZRear],
  ] as Array<[number, number]>) {
    const leg = tagPart(new THREE.Mesh(legGeo, woodVerticalMat), 'BED-SUP-01');
    leg.position.set(lx, glideH + legHeight / 2, lz);
    structureGroup.add(leg);

    const glide = enableShadows(new THREE.Mesh(glideGeo, brassMat));
    glide.position.set(lx, glideH / 2, lz);
    structureGroup.add(glide);
  }

  const centerLegH = clearanceY - glideH;
  const centerLegGeo = track(new THREE.CylinderGeometry(0.026, 0.021, centerLegH, 18));
  const centerGlideGeo = track(new THREE.CylinderGeometry(0.022, 0.024, glideH, 18));
  for (const zOffset of [-cavityL * 0.24, cavityL * 0.24]) {
    const cLeg = tagPart(new THREE.Mesh(centerLegGeo, woodVerticalMat), 'BED-SUP-03');
    cLeg.position.set(0, glideH + centerLegH / 2, zCavityCenter + zOffset);
    structureGroup.add(cLeg);

    const cGlide = new THREE.Mesh(centerGlideGeo, brassMat);
    cGlide.position.set(0, glideH / 2, zCavityCenter + zOffset);
    structureGroup.add(cGlide);
  }

  // ===========================================================================
  // 3. CENTER HINGE SPINE & 4-QUADRANT VAULT INTERIOR
  // ===========================================================================
  const floorPanelT = 0.016;
  const floorTopY = clearanceY + 0.012 + floorPanelT; // ~0.138m
  const centerSpineT = 0.042; // 42mm heavy center hinge spine!
  const spineTopY = slatTopY - 0.018;
  const spineH = spineTopY - (clearanceY + 0.006);
  const spineCenterY = clearanceY + 0.006 + spineH / 2;

  // Center Hinge Spine & Vault Divider (BED-VLT-01)
  const centerSpineGeo = track(
    new RoundedBoxGeometry(centerSpineT, spineH, cavityL - 0.006, 3, 0.003)
  );
  const centerSpine = tagPart(new THREE.Mesh(centerSpineGeo, woodHorizontalMat), 'BED-VLT-01');
  centerSpine.position.set(0, spineCenterY, zCavityCenter);
  structureGroup.add(centerSpine);

  // Brass center knuckle hinges along the Center Spine top edge
  const hingeBarrelGeo = track(new THREE.CylinderGeometry(0.0055, 0.0055, 0.068, 14));
  hingeBarrelGeo.rotateX(Math.PI / 2);
  for (const side of [-1, 1]) {
    for (const zFrac of [-0.36, 0, 0.36]) {
      const hBarrel = new THREE.Mesh(hingeBarrelGeo, brassMat);
      hBarrel.position.set(side * (centerSpineT / 2 + 0.002), spineTopY, zCavityCenter + cavityL * zFrac);
      structureGroup.add(hBarrel);
    }
  }

  // Left & Right transverse cross-dividers (BED-VLT-02) forming 4 compartments
  const crossDivT = 0.026;
  const crossDivH = spineH - 0.028;
  const baySpanX = (cavityW - centerSpineT) / 2;
  const crossDivGeo = track(
    new RoundedBoxGeometry(baySpanX - 0.004, crossDivH, crossDivT, 3, 0.003)
  );
  for (const sx of [-1, 1]) {
    const crossDiv = tagPart(new THREE.Mesh(crossDivGeo, woodHorizontalMat), 'BED-VLT-02');
    crossDiv.position.set(
      sx * (centerSpineT / 2 + baySpanX / 2),
      clearanceY + 0.006 + crossDivH / 2,
      zCavityCenter
    );
    structureGroup.add(crossDiv);
  }

  // 4 Removable Solid Hardwood Floor Panels (BED-VLT-03) + Brass Finger-Lift Rings
  const baySpanZ = (cavityL - crossDivT) / 2;
  const floorPanelGeo = track(
    new RoundedBoxGeometry(baySpanX - 0.012, floorPanelT, baySpanZ - 0.012, 2, 0.002)
  );
  const liftRingGeo = track(new THREE.RingGeometry(0.009, 0.015, 24));
  liftRingGeo.rotateX(-Math.PI / 2);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = sx * (centerSpineT / 2 + baySpanX / 2);
      const bz = zCavityCenter + sz * (crossDivT / 2 + baySpanZ / 2);

      const floorPanel = tagPart(new THREE.Mesh(floorPanelGeo, slatWoodMat), 'BED-VLT-03');
      floorPanel.position.set(bx, floorTopY - floorPanelT / 2, bz);
      structureGroup.add(floorPanel);

      const ring = new THREE.Mesh(liftRingGeo, brassMat);
      ring.position.set(bx + sx * (baySpanX * 0.28), floorTopY + 0.001, bz);
      structureGroup.add(ring);
    }
  }

  // ===========================================================================
  // 4. CURATED STORED ITEMS INSIDE THE 4 VAULT BAYS
  // ===========================================================================
  const bayX = centerSpineT / 2 + baySpanX / 2;
  const bayZRear = zCavityCenter - (crossDivT / 2 + baySpanZ / 2);
  const bayZFront = zCavityCenter + (crossDivT / 2 + baySpanZ / 2);

  // Bay 1 (Rear-Left): Folded Winter Razai / Quilts
  const quiltGeo = track(new RoundedBoxGeometry(0.66, 0.065, 0.72, 5, 0.024));
  for (let q = 0; q < 2; q++) {
    const quilt = enableShadows(
      new THREE.Mesh(quiltGeo, q === 0 ? upholsteryMat : sheetMat)
    );
    quilt.position.set(-bayX, floorTopY + 0.035 + q * 0.066, bayZRear);
    quilt.rotation.y = q === 0 ? 0.02 : -0.03;
    vaultContentsGroup.add(quilt);
  }
  const ribbonGeo = track(new RoundedBoxGeometry(0.67, 0.136, 0.036, 2, 0.005));
  const ribbon = new THREE.Mesh(ribbonGeo, leatherStrapMat);
  ribbon.position.set(-bayX, floorTopY + 0.068, bayZRear);
  vaultContentsGroup.add(ribbon);

  // Bay 2 (Rear-Right): Hard-Shell Travel Suitcase
  const suitcaseW = 0.48;
  const suitcaseH = 0.135;
  const suitcaseL = 0.72;
  const suitcaseGeo = track(new RoundedBoxGeometry(suitcaseW, suitcaseH, suitcaseL, 5, 0.022));
  const suitcase = enableShadows(new THREE.Mesh(suitcaseGeo, luggageShellMat));
  suitcase.position.set(bayX, floorTopY + suitcaseH / 2 + 0.002, bayZRear);
  suitcase.rotation.y = -0.04;
  vaultContentsGroup.add(suitcase);

  const suitBandGeo = track(
    new RoundedBoxGeometry(suitcaseW + 0.006, 0.008, suitcaseL + 0.006, 3, 0.002)
  );
  const suitBand = new THREE.Mesh(suitBandGeo, brassMat);
  suitBand.position.set(bayX, floorTopY + suitcaseH / 2 + 0.002, bayZRear);
  suitBand.rotation.y = -0.04;
  vaultContentsGroup.add(suitBand);

  // Bay 3 (Front-Left): Spare Guest Pillows + Folded Blanket
  const sparePillowGeo = track(new RoundedBoxGeometry(0.62, 0.092, 0.39, 5, 0.038));
  for (const dz of [-0.2, 0.21]) {
    const sp = enableShadows(new THREE.Mesh(sparePillowGeo, sheetMat));
    sp.position.set(-bayX, floorTopY + 0.048, bayZFront + dz);
    vaultContentsGroup.add(sp);
  }
  const foldedBlanketGeo = track(new RoundedBoxGeometry(0.52, 0.046, 0.35, 4, 0.018));
  const foldedBlanket = enableShadows(new THREE.Mesh(foldedBlanketGeo, throwMat));
  foldedBlanket.position.set(-bayX, floorTopY + 0.116, bayZFront - 0.19);
  vaultContentsGroup.add(foldedBlanket);

  // Bay 4 (Front-Right): Two Tailored Linen Organizer Boxes
  const cubeGeo = track(new RoundedBoxGeometry(0.56, 0.122, 0.37, 3, 0.01));
  const tabGeo = track(new RoundedBoxGeometry(0.012, 0.02, 0.065, 2, 0.003));
  for (const dz of [-0.21, 0.21]) {
    const cube = enableShadows(new THREE.Mesh(cubeGeo, linenOrganizerMat));
    cube.position.set(bayX, floorTopY + 0.062, bayZFront + dz);
    vaultContentsGroup.add(cube);

    const pullTab = new THREE.Mesh(tabGeo, leatherStrapMat);
    pullTab.position.set(bayX + 0.284, floorTopY + 0.068, bayZFront + dz);
    vaultContentsGroup.add(pullTab);
  }

  structureGroup.add(vaultContentsGroup);

  // ===========================================================================
  // 5. TWO "GARUDA WING" LIFTING HALVES (CENTER-HINGED ALONG X=0 + 4 PISTONS)
  // ===========================================================================
  const wingBasePivotX = centerSpineT / 2 + 0.003; // 0.024m from center X=0
  const wingBasePivotY = slatTopY - slatT; // 0.315m
  const wingWidth = baySpanX - 0.008; // ~0.889m per wing
  const wingLenZ = cavityL - 0.022;
  const wingStileT = 0.032;
  const wingStileH = 0.052;

  const wingStileGeo = track(
    new RoundedBoxGeometry(wingStileT, wingStileH, wingLenZ, 3, 0.003)
  );
  const wingCrossGeo = track(
    new RoundedBoxGeometry(wingWidth - wingStileT * 2, wingStileH, wingStileT, 3, 0.003)
  );
  const halfSlatSpanX = wingWidth - 0.012;
  const halfSlatGeo = track(new RoundedBoxGeometry(halfSlatSpanX, slatT, slatW, 3, 0.003));
  const sidePullLoopGeo = track(new RoundedBoxGeometry(0.065, 0.012, 0.12, 3, 0.005));

  // Split-King Half-Mattresses & Tailored Bedding riding on each Garuda Wing!
  const halfMatW = mm(dims.mattressWidthMm) / 2 - 0.003;
  const matL = mm(dims.mattressLengthMm);
  const matH = mm(dims.recommendedMattressHeightMm);
  const halfMattressGeo = track(new RoundedBoxGeometry(halfMatW, matH, matL, 6, 0.028));

  const duvetL = matL * 0.74;
  const halfDuvetW = halfMatW + 0.012;
  const duvetH = matH * 0.76;
  const halfDuvetGeo = track(new RoundedBoxGeometry(halfDuvetW, duvetH, duvetL, 6, 0.032));

  const throwL = 0.54;
  const halfThrowW = halfDuvetW + 0.008;
  const throwH = duvetH + 0.018;
  const halfThrowGeo = track(new RoundedBoxGeometry(halfThrowW, throwH, throwL, 6, 0.026));

  const kingPillowGeo = track(new RoundedBoxGeometry(0.76, 0.155, 0.44, 6, 0.062));
  const accentPillowGeo = track(new RoundedBoxGeometry(0.56, 0.135, 0.32, 6, 0.052));

  // Rigid-body telescoping 650N Gas Pistons (2 per wing = 4 total)
  const cylLen = 0.33;
  const rodLen = 0.33;
  const gasCylinderGeo = track(new THREE.CylinderGeometry(0.011, 0.011, cylLen, 16));
  gasCylinderGeo.rotateX(Math.PI / 2);
  gasCylinderGeo.translate(0, 0, cylLen / 2);

  const gasRodGeo = track(new THREE.CylinderGeometry(0.0055, 0.0055, rodLen, 14));
  gasRodGeo.rotateX(Math.PI / 2);
  gasRodGeo.translate(0, 0, rodLen / 2);

  const bracketGeo = track(new RoundedBoxGeometry(0.068, 0.034, 0.01, 2, 0.002));
  const ballStudGeo = track(new THREE.SphereGeometry(0.0085, 14, 14));

  interface WingPistonRig {
    side: -1 | 1;
    lowerWorld: THREE.Vector3;
    upperAnchor: THREE.Object3D;
    cylinderMesh: THREE.Mesh;
    rodMesh: THREE.Mesh;
  }
  const pistonRigs: WingPistonRig[] = [];

  const buildWingHalf = (side: -1 | 1, wingGroup: THREE.Group) => {
    wingGroup.position.set(side * wingBasePivotX, wingBasePivotY, zCavityCenter);

    const localY = (worldY: number) => worldY - wingBasePivotY;
    const localZ = (worldZ: number) => worldZ - zCavityCenter;
    // Outward X inside wingGroup runs from 0 to side * wingWidth
    const centerLocalX = side * (wingWidth / 2);

    // Inner hinge stile + Outer lift stile (BED-LFT-01)
    const innerStile = tagPart(new THREE.Mesh(wingStileGeo, woodHorizontalMat), 'BED-LFT-01');
    innerStile.position.set(
      side * (wingStileT / 2),
      localY(slatTopY - wingStileH / 2 - 0.002),
      0
    );
    wingGroup.add(innerStile);

    const outerStile = tagPart(new THREE.Mesh(wingStileGeo, woodHorizontalMat), 'BED-LFT-01');
    outerStile.position.set(
      side * (wingWidth - wingStileT / 2),
      localY(slatTopY - wingStileH / 2 - 0.002),
      0
    );
    wingGroup.add(outerStile);

    // Front & Rear Wing Cross-Rails with Piston Mounts (BED-LFT-02)
    for (const wz of [zCavityStart + 0.028, zCavityEnd - 0.028]) {
      const wCross = tagPart(new THREE.Mesh(wingCrossGeo, woodHorizontalMat), 'BED-LFT-02');
      wCross.position.set(
        centerLocalX,
        localY(slatTopY - wingStileH / 2 - 0.002),
        localZ(wz)
      );
      wingGroup.add(wCross);
    }

    // Side-edge saddle-leather lift pull strap (grabbed from left/right bedside!)
    const pullLoop = enableShadows(new THREE.Mesh(sidePullLoopGeo, leatherStrapMat));
    pullLoop.position.set(
      side * (wingWidth - 0.008),
      localY(slatTopY + 0.004),
      localZ(zCavityCenter + 0.24)
    );
    wingGroup.add(pullLoop);

    // 14 Half-Span Hardwood Deck Slats on this Wing (BED-SUP-04)
    const firstSlatZ = zCavityStart + 0.075;
    const lastSlatZ = zCavityEnd - 0.075;
    const slatStep = (lastSlatZ - firstSlatZ) / (dims.slatCount - 1);

    for (let i = 0; i < dims.slatCount; i++) {
      const slat = tagPart(new THREE.Mesh(halfSlatGeo, slatWoodMat), 'BED-SUP-04');
      slat.position.set(
        centerLocalX,
        localY(slatTopY - slatT / 2),
        localZ(firstSlatZ + i * slatStep)
      );
      wingGroup.add(slat);
    }

    // 2 Gas Pistons on this Wing (1 at Head End Wall + 1 at Foot End Wall)
    for (const endSign of [-1, 1]) {
      const pistonWorldZ =
        endSign === -1 ? zCavityStart + 0.042 : zCavityEnd - 0.042;
      const lowerPos = new THREE.Vector3(
        side * 0.22,
        clearanceY + 0.068,
        pistonWorldZ
      );

      const lowerBracket = new THREE.Mesh(bracketGeo, matteSteelMat);
      lowerBracket.position.copy(lowerPos);
      structureGroup.add(lowerBracket);

      const lowerStud = new THREE.Mesh(ballStudGeo, brassMat);
      lowerStud.position.copy(lowerPos);
      structureGroup.add(lowerStud);

      const upperAnchor = new THREE.Object3D();
      upperAnchor.position.set(
        side * 0.54,
        localY(slatTopY - wingStileH * 0.65),
        localZ(pistonWorldZ)
      );
      wingGroup.add(upperAnchor);

      const upperStud = new THREE.Mesh(ballStudGeo, brassMat);
      upperAnchor.add(upperStud);

      const cylinderMesh = enableShadows(new THREE.Mesh(gasCylinderGeo, matteSteelMat));
      cylinderMesh.position.copy(lowerPos);
      structureGroup.add(cylinderMesh);

      const rodMesh = enableShadows(new THREE.Mesh(gasRodGeo, chromeRodMat));
      structureGroup.add(rodMesh);

      pistonRigs.push({
        side,
        lowerWorld: lowerPos,
        upperAnchor,
        cylinderMesh,
        rodMesh,
      });
    }

    // Tailored Split-King Half-Mattress, Duvet, Throw & Pillows riding on this Wing
    const wingBedding = new THREE.Group();
    wingBedding.visible = showBedding;
    beddingMeshes.push(wingBedding);

    const matCenterY = slatTopY + matH / 2;
    const matLocalX = side * (halfMatW / 2 + 0.001);
    const matMesh = enableShadows(new THREE.Mesh(halfMattressGeo, sheetMat));
    matMesh.position.set(matLocalX, localY(matCenterY), 0);
    wingBedding.add(matMesh);

    const duvetWorldY =
      platformTopY + (matH - mm(dims.mattressRecessDepthMm)) - duvetH * 0.42 + 0.022;
    const duvetMesh = enableShadows(new THREE.Mesh(halfDuvetGeo, sheetMat));
    duvetMesh.position.set(
      side * (halfDuvetW / 2 + 0.001),
      localY(duvetWorldY),
      localZ(zCavityEnd - duvetL / 2 + 0.008)
    );
    wingBedding.add(duvetMesh);

    const throwMesh = enableShadows(new THREE.Mesh(halfThrowGeo, throwMat));
    throwMesh.position.set(
      side * (halfThrowW / 2 + 0.001),
      localY(duvetWorldY + 0.006),
      localZ(zCavityEnd - throwL / 2 - 0.14)
    );
    wingBedding.add(throwMesh);

    const sleepingTopY = slatTopY + matH;
    const pillowLocalX = side * 0.435;
    const backPillow = enableShadows(new THREE.Mesh(kingPillowGeo, sheetMat));
    backPillow.position.set(
      pillowLocalX,
      localY(sleepingTopY + 0.072),
      localZ(zCavityStart + 0.24)
    );
    backPillow.rotation.x = -0.26;
    wingBedding.add(backPillow);

    const frontPillow = enableShadows(new THREE.Mesh(accentPillowGeo, throwMat));
    frontPillow.position.set(
      pillowLocalX,
      localY(sleepingTopY + 0.062),
      localZ(zCavityStart + 0.47)
    );
    frontPillow.rotation.x = -0.18;
    wingBedding.add(frontPillow);

    wingGroup.add(wingBedding);
    structureGroup.add(wingGroup);
  };

  buildWingHalf(-1, leftWingGroup);
  buildWingHalf(1, rightWingGroup);

  // Sync beddingGroup.visible proxy to both wing bedding sub-groups via onBeforeRender / setter
  Object.defineProperty(beddingGroup, 'visible', {
    get: () => beddingMeshes[0]?.visible ?? showBedding,
    set: (v: boolean) => {
      for (const bm of beddingMeshes) {
        bm.visible = v;
      }
    },
  });

  // ===========================================================================
  // 6. THE "GARUD" WINGED RECLINED HEADBOARD ASSEMBLY
  // ===========================================================================
  const headboardPivot = new THREE.Group();
  const hbBaseY = clearanceY;
  const hbSpanH = headboardH - hbBaseY;
  const reclineRad = THREE.MathUtils.degToRad(dims.headboardReclineDeg);

  const hbPivotZ = zCavityStart - railT * 0.42;
  headboardPivot.position.set(0, hbBaseY, hbPivotZ);
  headboardPivot.rotation.x = -reclineRad;

  const stileW = 0.062;
  const stileD = 0.044;
  const wingOverhang = 0.024;
  const hbTotalW = overallW + wingOverhang * 2;

  const outerStileGeo = track(new RoundedBoxGeometry(stileW, hbSpanH, stileD, 4, 0.005));
  for (const side of [-1, 1]) {
    const stile = tagPart(new THREE.Mesh(outerStileGeo, woodVerticalMat), 'BED-HBD-01');
    stile.position.set(side * (overallW / 2 - stileW / 2), hbSpanH / 2, 0);
    headboardPivot.add(stile);
  }

  const centerStileGeo = track(
    new RoundedBoxGeometry(stileW * 0.85, hbSpanH - 0.12, stileD * 0.9, 3, 0.004)
  );
  const centerStile = tagPart(new THREE.Mesh(centerStileGeo, woodVerticalMat), 'BED-HBD-02');
  centerStile.position.set(0, hbSpanH / 2, 0);
  headboardPivot.add(centerStile);

  const crownRailH = 0.076;
  const crownRailGeo = track(
    new RoundedBoxGeometry(hbTotalW, crownRailH, stileD * 1.06, 4, 0.006)
  );
  const crownRail = tagPart(new THREE.Mesh(crownRailGeo, woodHorizontalMat), 'BED-HBD-03');
  crownRail.position.set(0, hbSpanH - crownRailH / 2, 0);
  headboardPivot.add(crownRail);

  const lowerHbRailH = 0.064;
  const lowerHbRailGeo = track(new RoundedBoxGeometry(overallW, lowerHbRailH, stileD, 4, 0.005));
  const lowerHbRail = tagPart(new THREE.Mesh(lowerHbRailGeo, woodHorizontalMat), 'BED-HBD-04');
  lowerHbRail.position.set(0, railH - 0.02, 0);
  headboardPivot.add(lowerHbRail);

  for (const side of [-1, 1]) {
    const hbPin = new THREE.Mesh(pinGeo, brassMat);
    hbPin.position.set(
      side * (overallW / 2 - stileW / 2),
      hbSpanH - crownRailH / 2,
      stileD * 0.54
    );
    headboardPivot.add(hbPin);
  }

  const battenH = hbSpanH - crownRailH - (railH - 0.02);
  const battenGeo = track(new RoundedBoxGeometry(0.038, battenH, 0.016, 2, 0.002));
  for (const side of [-1, 1]) {
    for (let b = 0; b < 5; b++) {
      const bx = side * (0.15 + b * 0.175);
      const batten = tagPart(new THREE.Mesh(battenGeo, woodVerticalMat), 'BED-HBD-05');
      batten.position.set(bx, railH - 0.02 + battenH / 2, -0.008);
      headboardPivot.add(batten);
    }
  }

  const cushionW = overallW / 2 - stileW * 1.35;
  const cushionH = hbSpanH - crownRailH - (railH + 0.02);
  const cushionD = 0.076;
  const cushionGeo = track(new RoundedBoxGeometry(cushionW, cushionH, cushionD, 6, 0.026));
  const strapGeo = track(
    new RoundedBoxGeometry(0.034, crownRailH + 0.042, stileD + 0.036, 3, 0.006)
  );

  for (const side of [-1, 1]) {
    const cx = side * (overallW / 4 - stileW * 0.12);
    const cy = railH + 0.02 + cushionH / 2;
    const cushion = enableShadows(new THREE.Mesh(cushionGeo, upholsteryMat));
    cushion.position.set(cx, cy, stileD * 0.45 + cushionD * 0.36);
    headboardPivot.add(cushion);

    for (const strapOffset of [-cushionW * 0.3, cushionW * 0.3]) {
      const strap = enableShadows(new THREE.Mesh(strapGeo, leatherStrapMat));
      strap.position.set(cx + strapOffset, hbSpanH - crownRailH / 2 + 0.003, 0.008);
      headboardPivot.add(strap);

      const stud = new THREE.Mesh(pinGeo, brassMat);
      stud.position.set(cx + strapOffset, hbSpanH - crownRailH + 0.014, stileD * 0.5 + 0.021);
      headboardPivot.add(stud);
    }
  }

  structureGroup.add(headboardPivot);
  root.add(structureGroup);

  // ===========================================================================
  // 7. LIVE TWIN-WING ("GARUDA WINGS") KINEMATICS & 4 TELESCOPING PISTONS
  // ===========================================================================
  const tmpUpperLocal = new THREE.Vector3();
  const maxWingRad = THREE.MathUtils.degToRad(dims.hydraulicLiftAngleDeg || 38);

  const setWingLiftProgress = (rawLeft: number, rawRight?: number) => {
    const tL = Math.max(0, Math.min(1, rawLeft));
    const tR = Math.max(0, Math.min(1, rawRight ?? rawLeft));

    // Pantograph hinge shifts gently outward & upward so both split mattresses form a clean V-wingspan!
    leftWingGroup.position.set(
      -(wingBasePivotX + 0.155 * tL),
      wingBasePivotY + 0.055 * tL,
      zCavityCenter
    );
    leftWingGroup.rotation.z = -tL * maxWingRad;

    rightWingGroup.position.set(
      wingBasePivotX + 0.155 * tR,
      wingBasePivotY + 0.055 * tR,
      zCavityCenter
    );
    rightWingGroup.rotation.z = tR * maxWingRad;

    root.updateMatrixWorld(true);

    for (const rig of pistonRigs) {
      rig.upperAnchor.getWorldPosition(tmpUpperLocal);
      structureGroup.worldToLocal(tmpUpperLocal);

      rig.cylinderMesh.lookAt(structureGroup.localToWorld(tmpUpperLocal.clone()));
      rig.rodMesh.position.copy(tmpUpperLocal);
      rig.rodMesh.lookAt(structureGroup.localToWorld(rig.lowerWorld.clone()));
    }
  };

  const setLiftProgress = (progress: number) => {
    setWingLiftProgress(progress, progress);
  };

  setLiftProgress(initialLiftProgress);

  return {
    root,
    beddingGroup,
    vaultContentsGroup,
    structureGroup,
    leftWingGroup,
    rightWingGroup,
    setWingLiftProgress,
    setLiftProgress,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
