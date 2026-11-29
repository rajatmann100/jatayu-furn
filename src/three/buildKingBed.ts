import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { BedDimensionsMm, FinishVariant } from '../types/product';
import { createFabricBumpTexture, createWoodTextures } from './proceduralTextures';

export interface BuiltKingBed {
  root: THREE.Group;
  beddingGroup: THREE.Group;
  vaultContentsGroup: THREE.Group;
  structureGroup: THREE.Group;
  liftDeckGroup: THREE.Group;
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

  const liftDeckGroup = new THREE.Group();
  liftDeckGroup.name = 'HydraulicLiftDeckGroup';

  const beddingGroup = new THREE.Group();
  beddingGroup.name = 'StyledBeddingGroup';
  beddingGroup.visible = showBedding;

  const vaultContentsGroup = new THREE.Group();
  vaultContentsGroup.name = 'VaultStoredItemsGroup';
  vaultContentsGroup.visible = showBedding;

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Generate procedural PBR textures for current finish
  const woodTex = createWoodTextures(variant);
  track(woodTex.horizontalMap);
  track(woodTex.verticalMap);
  track(woodTex.horizontalBump);
  track(woodTex.verticalBump);

  const fabricBump = track(createFabricBumpTexture(150));
  const throwBump = track(createFabricBumpTexture(85));

  // Materials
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
      roughness: Math.min(0.72, variant.woodPalette.roughness + 0.08),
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
      color: new THREE.Color('#D8D5CE'),
      roughness: 0.18,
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

  // Coordinate system:
  // Bed centered around X = 0, Z = 0, floor at Y = 0
  // Headboard at negative Z, Footboard at positive Z
  const overallW = mm(dims.overallWidthMm);
  const overallL = mm(dims.overallLengthMm);
  const railT = mm(dims.railThicknessMm);
  const railH = mm(dims.railHeightMm); // 0.270m deep vault perimeter
  const clearanceY = mm(dims.underbedClearanceMm); // 0.110m sweeper/robot-vac clearance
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

  // Brass tenon joinery pins on foot rail outer face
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

  // Center Vault Leveling Legs beneath longitudinal divider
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
  // 3. 4-QUADRANT DUST-SEALED SOLID-WOOD STORAGE VAULT INTERIOR
  // ===========================================================================
  const floorPanelT = 0.016;
  const floorTopY = clearanceY + 0.012 + floorPanelT; // ~0.138m
  const dividerTopY = slatTopY - 0.054; // ~0.281m (clears hydraulic carrier underside)
  const dividerH = dividerTopY - clearanceY - 0.006; // ~0.165-0.195m
  const dividerCenterY = clearanceY + 0.006 + dividerH / 2;

  // Longitudinal center divider wall (BED-VLT-01)
  const centerDivT = 0.028;
  const centerDivGeo = track(
    new RoundedBoxGeometry(centerDivT, dividerH, cavityL - 0.006, 3, 0.003)
  );
  const centerDivider = tagPart(new THREE.Mesh(centerDivGeo, woodHorizontalMat), 'BED-VLT-01');
  centerDivider.position.set(0, dividerCenterY, zCavityCenter);
  structureGroup.add(centerDivider);

  // Left & Right transverse cross-dividers (BED-VLT-02) forming 4 compartments
  const crossDivT = 0.026;
  const baySpanX = (cavityW - centerDivT) / 2;
  const crossDivGeo = track(
    new RoundedBoxGeometry(baySpanX - 0.004, dividerH, crossDivT, 3, 0.003)
  );
  for (const sx of [-1, 1]) {
    const crossDiv = tagPart(new THREE.Mesh(crossDivGeo, woodHorizontalMat), 'BED-VLT-02');
    crossDiv.position.set(sx * (centerDivT / 2 + baySpanX / 2), dividerCenterY, zCavityCenter);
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
      const bx = sx * (centerDivT / 2 + baySpanX / 2);
      const bz = zCavityCenter + sz * (crossDivT / 2 + baySpanZ / 2);

      const floorPanel = tagPart(new THREE.Mesh(floorPanelGeo, woodHorizontalMat), 'BED-VLT-03');
      floorPanel.position.set(bx, floorTopY - floorPanelT / 2, bz);
      structureGroup.add(floorPanel);

      const ring = new THREE.Mesh(liftRingGeo, brassMat);
      ring.position.set(bx, floorTopY + 0.001, bz + sz * (baySpanZ * 0.34));
      structureGroup.add(ring);
    }
  }

  // ===========================================================================
  // 4. CURATED STORED HOUSEHOLD ITEMS INSIDE THE 4 VAULT BAYS (INTUITIVE SCALE!)
  // ===========================================================================
  const bayX = centerDivT / 2 + baySpanX / 2;
  const bayZRear = zCavityCenter - (crossDivT / 2 + baySpanZ / 2);
  const bayZFront = zCavityCenter + (crossDivT / 2 + baySpanZ / 2);

  // Bay 1 (Rear-Left): Two thick folded winter Razai / Quilts tied with ribbon
  const quiltGeo = track(new RoundedBoxGeometry(0.68, 0.068, 0.74, 5, 0.024));
  for (let q = 0; q < 2; q++) {
    const quilt = enableShadows(
      new THREE.Mesh(quiltGeo, q === 0 ? upholsteryMat : sheetMat)
    );
    quilt.position.set(-bayX, floorTopY + 0.036 + q * 0.068, bayZRear);
    quilt.rotation.y = q === 0 ? 0.02 : -0.03;
    vaultContentsGroup.add(quilt);
  }
  const ribbonGeo = track(new RoundedBoxGeometry(0.69, 0.142, 0.036, 2, 0.005));
  const ribbon = new THREE.Mesh(ribbonGeo, leatherStrapMat);
  ribbon.position.set(-bayX, floorTopY + 0.071, bayZRear);
  vaultContentsGroup.add(ribbon);

  // Bay 2 (Rear-Right): Hard-Shell Cabin/Medium Travel Suitcase + Brass Clasps
  const suitcaseW = 0.48;
  const suitcaseH = 0.135;
  const suitcaseL = 0.72;
  const suitcaseGeo = track(new RoundedBoxGeometry(suitcaseW, suitcaseH, suitcaseL, 5, 0.022));
  const suitcase = enableShadows(new THREE.Mesh(suitcaseGeo, luggageShellMat));
  suitcase.position.set(bayX - 0.04, floorTopY + suitcaseH / 2 + 0.002, bayZRear);
  suitcase.rotation.y = -0.04;
  vaultContentsGroup.add(suitcase);

  const suitBandGeo = track(new RoundedBoxGeometry(suitcaseW + 0.006, 0.008, suitcaseL + 0.006, 3, 0.002));
  const suitBand = new THREE.Mesh(suitBandGeo, brassMat);
  suitBand.position.set(bayX - 0.04, floorTopY + suitcaseH / 2 + 0.002, bayZRear);
  suitBand.rotation.y = -0.04;
  vaultContentsGroup.add(suitBand);

  // Bay 3 (Front-Left): Two Spare Guest Pillows + Folded Throw Blanket
  const sparePillowGeo = track(new RoundedBoxGeometry(0.64, 0.095, 0.4, 5, 0.04));
  for (const dz of [-0.2, 0.21]) {
    const sp = enableShadows(new THREE.Mesh(sparePillowGeo, sheetMat));
    sp.position.set(-bayX + 0.02, floorTopY + 0.05, bayZFront + dz);
    vaultContentsGroup.add(sp);
  }
  const foldedBlanketGeo = track(new RoundedBoxGeometry(0.54, 0.048, 0.36, 4, 0.018));
  const foldedBlanket = enableShadows(new THREE.Mesh(foldedBlanketGeo, throwMat));
  foldedBlanket.position.set(-bayX + 0.02, floorTopY + 0.12, bayZFront - 0.19);
  vaultContentsGroup.add(foldedBlanket);

  // Bay 4 (Front-Right): Two Tailored Linen Organizer Cubes with Leather Pull Tabs
  const cubeGeo = track(new RoundedBoxGeometry(0.58, 0.125, 0.38, 3, 0.01));
  const tabGeo = track(new RoundedBoxGeometry(0.065, 0.02, 0.012, 2, 0.003));
  for (const dz of [-0.21, 0.21]) {
    const cube = enableShadows(new THREE.Mesh(cubeGeo, linenOrganizerMat));
    cube.position.set(bayX, floorTopY + 0.064, bayZFront + dz);
    vaultContentsGroup.add(cube);

    const pullTab = new THREE.Mesh(tabGeo, leatherStrapMat);
    pullTab.position.set(bayX, floorTopY + 0.07, bayZFront + dz + 0.194);
    vaultContentsGroup.add(pullTab);
  }

  structureGroup.add(vaultContentsGroup);

  // ===========================================================================
  // 5. HINGED HYDRAULIC LIFT CARRIER + 14 HARDWOOD SLATS + MATTRESS DECK
  // ===========================================================================
  // Pivot near head of cavity; pantograph motion shifts slightly +Z/+Y as it opens
  // so the mattress clears the reclined headboard cushions cleanly!
  const pivotBaseY = slatTopY - slatT; // 0.315m
  const pivotBaseZ = zCavityStart + 0.025;
  liftDeckGroup.position.set(0, pivotBaseY, pivotBaseZ);

  const localZ = (worldZ: number) => worldZ - pivotBaseZ;
  const localY = (worldY: number) => worldY - pivotBaseY;

  const carrierT = 0.032;
  const carrierH = 0.052;
  const carrierLenZ = cavityL - 0.024;
  const carrierSpanX = cavityW - 0.02;

  const carrierStileGeo = track(
    new RoundedBoxGeometry(carrierT, carrierH, carrierLenZ, 3, 0.003)
  );
  for (const sx of [-1, 1]) {
    const cStile = tagPart(new THREE.Mesh(carrierStileGeo, woodHorizontalMat), 'BED-LFT-01');
    cStile.position.set(
      sx * (carrierSpanX / 2 - carrierT / 2),
      localY(slatTopY - carrierH / 2 - 0.002),
      localZ(zCavityCenter)
    );
    liftDeckGroup.add(cStile);
  }

  const carrierCrossGeo = track(
    new RoundedBoxGeometry(carrierSpanX - carrierT * 2, carrierH, carrierT, 3, 0.003)
  );
  for (const wz of [zCavityStart + 0.028, zCavityEnd - 0.028]) {
    const cCross = tagPart(new THREE.Mesh(carrierCrossGeo, woodHorizontalMat), 'BED-LFT-02');
    cCross.position.set(0, localY(slatTopY - carrierH / 2 - 0.002), localZ(wz));
    liftDeckGroup.add(cCross);
  }

  // Foot-end saddle-leather hydraulic lift pull handle strap
  const liftPullGeo = track(new RoundedBoxGeometry(0.13, 0.012, 0.075, 3, 0.005));
  const liftPull = enableShadows(new THREE.Mesh(liftPullGeo, leatherStrapMat));
  liftPull.position.set(0, localY(slatTopY + 0.004), localZ(zCavityEnd - 0.005));
  liftDeckGroup.add(liftPull);

  // 14 Breathable Solid Hardwood Slats housed into the Hydraulic Lift Carrier
  const slatSpanX = carrierSpanX - 0.006;
  const slatGeo = track(new RoundedBoxGeometry(slatSpanX, slatT, slatW, 3, 0.003));
  const firstSlatZ = zCavityStart + 0.075;
  const lastSlatZ = zCavityEnd - 0.075;
  const slatStep = (lastSlatZ - firstSlatZ) / (dims.slatCount - 1);

  for (let i = 0; i < dims.slatCount; i++) {
    const slat = tagPart(new THREE.Mesh(slatGeo, slatWoodMat), 'BED-SUP-04');
    slat.position.set(
      0,
      localY(slatTopY - slatT / 2),
      localZ(firstSlatZ + i * slatStep)
    );
    liftDeckGroup.add(slat);
  }

  // Styled King Mattress, Duvet, Throw & Pillows ride directly on liftDeckGroup!
  const matW = mm(dims.mattressWidthMm);
  const matL = mm(dims.mattressLengthMm);
  const matH = mm(dims.recommendedMattressHeightMm);
  const matCenterY = slatTopY + matH / 2;

  const mattressGeo = track(new RoundedBoxGeometry(matW, matH, matL, 6, 0.032));
  const mattressMesh = enableShadows(new THREE.Mesh(mattressGeo, sheetMat));
  mattressMesh.position.set(0, localY(matCenterY), localZ(zCavityCenter));
  beddingGroup.add(mattressMesh);

  const duvetL = matL * 0.74;
  const duvetW = matW + 0.026;
  const duvetH = matH * 0.76;
  const duvetGeo = track(new RoundedBoxGeometry(duvetW, duvetH, duvetL, 6, 0.038));
  const duvetMesh = enableShadows(new THREE.Mesh(duvetGeo, sheetMat));
  const duvetWorldY =
    platformTopY + (matH - mm(dims.mattressRecessDepthMm)) - duvetH * 0.42 + 0.022;
  duvetMesh.position.set(
    0,
    localY(duvetWorldY),
    localZ(zCavityEnd - duvetL / 2 + 0.008)
  );
  beddingGroup.add(duvetMesh);

  const throwL = 0.54;
  const throwW = duvetW + 0.018;
  const throwH = duvetH + 0.018;
  const throwGeo = track(new RoundedBoxGeometry(throwW, throwH, throwL, 6, 0.03));
  const throwMesh = enableShadows(new THREE.Mesh(throwGeo, throwMat));
  throwMesh.position.set(
    0,
    localY(duvetWorldY + 0.006),
    localZ(zCavityEnd - throwL / 2 - 0.14)
  );
  beddingGroup.add(throwMesh);

  const sleepingTopY = slatTopY + matH;
  const kingPillowGeo = track(new RoundedBoxGeometry(0.78, 0.155, 0.44, 6, 0.062));
  const accentPillowGeo = track(new RoundedBoxGeometry(0.56, 0.135, 0.32, 6, 0.052));

  for (const side of [-1, 1]) {
    const px = side * 0.44;
    const backPillow = enableShadows(new THREE.Mesh(kingPillowGeo, sheetMat));
    backPillow.position.set(px, localY(sleepingTopY + 0.072), localZ(zCavityStart + 0.24));
    backPillow.rotation.x = -0.26;
    beddingGroup.add(backPillow);

    const frontPillow = enableShadows(new THREE.Mesh(accentPillowGeo, throwMat));
    frontPillow.position.set(px, localY(sleepingTopY + 0.062), localZ(zCavityStart + 0.47));
    frontPillow.rotation.x = -0.18;
    beddingGroup.add(frontPillow);
  }

  liftDeckGroup.add(beddingGroup);
  structureGroup.add(liftDeckGroup);

  // ===========================================================================
  // 6. TELESCOPING TWIN 1200N HYDRAULIC GAS STRUTS (LEFT & RIGHT)
  // ===========================================================================
  const cylLen = 0.38;
  const rodLen = 0.38;
  // Orient cylinder & rod along +Z so .lookAt() aims them directly at opposite ball stud!
  const gasCylinderGeo = track(new THREE.CylinderGeometry(0.012, 0.012, cylLen, 16));
  gasCylinderGeo.rotateX(Math.PI / 2);
  gasCylinderGeo.translate(0, 0, cylLen / 2);

  const gasRodGeo = track(new THREE.CylinderGeometry(0.006, 0.006, rodLen, 14));
  gasRodGeo.rotateX(Math.PI / 2);
  gasRodGeo.translate(0, 0, rodLen / 2);

  const bracketGeo = track(new RoundedBoxGeometry(0.01, 0.036, 0.075, 2, 0.002));
  const ballStudGeo = track(new THREE.SphereGeometry(0.009, 14, 14));

  interface StrutRig {
    lowerWorld: THREE.Vector3;
    upperAnchor: THREE.Object3D;
    cylinderMesh: THREE.Mesh;
    rodMesh: THREE.Mesh;
  }
  const strutRigs: StrutRig[] = [];

  for (const sx of [-1, 1]) {
    const strutX = sx * (cavityW / 2 - 0.022);
    const lowerPos = new THREE.Vector3(strutX, clearanceY + 0.068, zCavityStart + 0.36);

    const lowerBracket = new THREE.Mesh(bracketGeo, matteSteelMat);
    lowerBracket.position.copy(lowerPos);
    structureGroup.add(lowerBracket);

    const lowerStud = new THREE.Mesh(ballStudGeo, brassMat);
    lowerStud.position.copy(lowerPos);
    structureGroup.add(lowerStud);

    const upperAnchor = new THREE.Object3D();
    upperAnchor.position.set(
      sx * (carrierSpanX / 2 - carrierT - 0.008),
      localY(slatTopY - carrierH * 0.65),
      localZ(zCavityStart + 0.72)
    );
    liftDeckGroup.add(upperAnchor);

    const upperStud = new THREE.Mesh(ballStudGeo, brassMat);
    upperAnchor.add(upperStud);

    const cylinderMesh = enableShadows(new THREE.Mesh(gasCylinderGeo, matteSteelMat));
    cylinderMesh.position.copy(lowerPos);
    structureGroup.add(cylinderMesh);

    const rodMesh = enableShadows(new THREE.Mesh(gasRodGeo, chromeRodMat));
    structureGroup.add(rodMesh);

    strutRigs.push({
      lowerWorld: lowerPos,
      upperAnchor,
      cylinderMesh,
      rodMesh,
    });
  }

  // ===========================================================================
  // 7. THE "GARUD" WINGED RECLINED HEADBOARD ASSEMBLY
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
  // 8. LIVE HYDRAULIC KINEMATICS UPDATER (0 = closed, 1 = 36° open)
  // ===========================================================================
  const tmpUpperLocal = new THREE.Vector3();
  const maxLiftRad = THREE.MathUtils.degToRad(dims.hydraulicLiftAngleDeg || 36);

  const setLiftProgress = (rawProgress: number) => {
    const t = Math.max(0, Math.min(1, rawProgress));
    // Pantograph linkage shifts hinge gently +Z and +Y while tilting foot end upward (-X rotation)
    liftDeckGroup.position.set(0, pivotBaseY + 0.045 * t, pivotBaseZ + 0.135 * t);
    liftDeckGroup.rotation.x = -t * maxLiftRad;
    root.updateMatrixWorld(true);

    for (const rig of strutRigs) {
      rig.upperAnchor.getWorldPosition(tmpUpperLocal);
      // Convert world position into structureGroup local space (root/structureGroup are identity, safe either way)
      structureGroup.worldToLocal(tmpUpperLocal);

      const dist = rig.lowerWorld.distanceTo(tmpUpperLocal);
      const scaleLen = Math.min(1, (dist * 0.58) / cylLen);
      rig.cylinderMesh.scale.set(1, 1, scaleLen);
      rig.cylinderMesh.lookAt(
        structureGroup.localToWorld(tmpUpperLocal.clone())
      );

      rig.rodMesh.position.copy(tmpUpperLocal);
      rig.rodMesh.scale.set(1, 1, Math.min(1, (dist * 0.62) / rodLen));
      rig.rodMesh.lookAt(
        structureGroup.localToWorld(rig.lowerWorld.clone())
      );
    }
  };

  setLiftProgress(initialLiftProgress);

  return {
    root,
    beddingGroup,
    vaultContentsGroup,
    structureGroup,
    liftDeckGroup,
    setLiftProgress,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
