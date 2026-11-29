import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { BedDimensionsMm, FinishVariant } from '../types/product';
import { createFabricBumpTexture, createWoodTextures } from './proceduralTextures';

export interface BuiltKingBed {
  root: THREE.Group;
  beddingGroup: THREE.Group;
  structureGroup: THREE.Group;
  dispose: () => void;
}

const mm = (val: number) => val / 1000;

export function buildKingBedModel(
  dims: BedDimensionsMm,
  variant: FinishVariant,
  showBedding: boolean
): BuiltKingBed {
  const root = new THREE.Group();
  root.name = 'JatayuGarudKingBed';

  const beddingGroup = new THREE.Group();
  beddingGroup.name = 'StyledBeddingGroup';
  beddingGroup.visible = showBedding;

  const structureGroup = new THREE.Group();
  structureGroup.name = 'TimberStructureGroup';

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

  const acousticFeltMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2B2825'),
      roughness: 0.92,
      metalness: 0.0,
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

  // Coordinate system:
  // Bed centered around X = 0, Z = 0, floor at Y = 0
  // Headboard at negative Z, Footboard at positive Z
  const overallW = mm(dims.overallWidthMm);
  const overallL = mm(dims.overallLengthMm);
  const railT = mm(dims.railThicknessMm);
  const railH = mm(dims.railHeightMm);
  const clearanceY = mm(dims.underbedClearanceMm);
  const platformTopY = mm(dims.platformTopHeightMm);
  const cavityW = mm(dims.cavityWidthMm);
  const cavityL = mm(dims.cavityLengthMm);
  const headboardDepth = mm(dims.headboardDepthMm);
  const headboardH = mm(dims.headboardHeightMm);
  const slatTopY = mm(dims.slatTopHeightMm);
  const slatT = mm(dims.slatThicknessMm);
  const slatW = mm(dims.slatWidthMm);

  const zBackOuter = -overallL / 2;
  const zFrontOuter = overallL / 2;
  const zCavityStart = zBackOuter + headboardDepth; // Front face of headboard assembly
  const zCavityEnd = zFrontOuter - railT; // Inner face of foot rail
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

  // 1. Perimeter Solid Hardwood Frame Rails
  const sideRailLength = cavityL + railT; // Mitered cleanly into foot rail and rear rail
  const sideRailGeo = track(new RoundedBoxGeometry(railT, railH, sideRailLength, 4, 0.005));

  const leftRail = tagPart(new THREE.Mesh(sideRailGeo, woodHorizontalMat), 'BED-FRM-01');
  leftRail.position.set(-(cavityW / 2 + railT / 2), railCenterY, zCavityCenter);
  structureGroup.add(leftRail);

  const rightRail = tagPart(new THREE.Mesh(sideRailGeo, woodHorizontalMat), 'BED-FRM-01');
  rightRail.position.set(cavityW / 2 + railT / 2, railCenterY, zCavityCenter);
  structureGroup.add(rightRail);

  // Foot rail & rear structural cross rail
  const crossRailGeo = track(new RoundedBoxGeometry(overallW, railH, railT, 4, 0.005));
  const footRail = tagPart(new THREE.Mesh(crossRailGeo, woodHorizontalMat), 'BED-FRM-02');
  footRail.position.set(0, railCenterY, zFrontOuter - railT / 2);
  structureGroup.add(footRail);

  const rearFrameRail = tagPart(new THREE.Mesh(crossRailGeo, woodHorizontalMat), 'BED-FRM-03');
  rearFrameRail.position.set(0, railCenterY, zCavityStart - railT / 2);
  structureGroup.add(rearFrameRail);

  // Brass tenon joinery pins on foot rail outer face (2 per corner)
  const pinGeo = track(new THREE.CylinderGeometry(0.0038, 0.0038, 0.006, 16));
  pinGeo.rotateX(Math.PI / 2);
  for (const side of [-1, 1]) {
    for (const dy of [-0.032, 0.032]) {
      const pin = new THREE.Mesh(pinGeo, brassMat);
      pin.position.set(
        side * (overallW / 2 - railT / 2),
        railCenterY + dy,
        zFrontOuter + 0.001
      );
      structureGroup.add(pin);
    }
  }

  // 2. Four Sculpted Tapered Inset Corner Legs + Brass Floor Glides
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

  const legCoords: Array<[number, number]> = [
    [-legX, legZFront],
    [legX, legZFront],
    [-legX, legZRear],
    [legX, legZRear],
  ];

  for (const [lx, lz] of legCoords) {
    const leg = tagPart(new THREE.Mesh(legGeo, woodVerticalMat), 'BED-SUP-01');
    leg.position.set(lx, glideH + legHeight / 2, lz);
    structureGroup.add(leg);

    const glide = enableShadows(new THREE.Mesh(glideGeo, brassMat));
    glide.position.set(lx, glideH / 2, lz);
    structureGroup.add(glide);
  }

  // 3. Internal Ledger Cleats, Longitudinal Center Spine & 14 Hardwood Slats
  const cleatSize = 0.026;
  const cleatY = slatTopY - slatT - cleatSize / 2;
  const cleatGeo = track(new RoundedBoxGeometry(cleatSize, cleatSize, cavityL - 0.04, 2, 0.002));

  for (const side of [-1, 1]) {
    const cleat = tagPart(new THREE.Mesh(cleatGeo, woodHorizontalMat), 'BED-FRM-04');
    cleat.position.set(side * (cavityW / 2 - cleatSize / 2), cleatY, zCavityCenter);
    structureGroup.add(cleat);

    // Acoustic EPDM felt isolation strip atop cleat
    const feltGeo = track(new THREE.BoxGeometry(cleatSize * 0.85, 0.003, cavityL - 0.05));
    const felt = new THREE.Mesh(feltGeo, acousticFeltMat);
    felt.position.set(side * (cavityW / 2 - cleatSize / 2), slatTopY - slatT + 0.001, zCavityCenter);
    structureGroup.add(felt);
  }

  // Central Longitudinal Spine Beam + 2 Adjustable Leveling Legs
  const spineW = 0.065;
  const spineH = 0.045;
  const spineY = slatTopY - slatT - spineH / 2;
  const spineGeo = track(new RoundedBoxGeometry(spineW, spineH, cavityL, 3, 0.003));
  const spineMesh = tagPart(new THREE.Mesh(spineGeo, woodHorizontalMat), 'BED-SUP-02');
  spineMesh.position.set(0, spineY, zCavityCenter);
  structureGroup.add(spineMesh);

  const centerLegH = spineY - spineH / 2 - glideH;
  const centerLegGeo = track(new THREE.CylinderGeometry(0.024, 0.02, centerLegH, 16));
  const centerGlideGeo = track(new THREE.CylinderGeometry(0.022, 0.024, glideH, 16));
  for (const zOffset of [-cavityL * 0.24, cavityL * 0.24]) {
    const cLeg = tagPart(new THREE.Mesh(centerLegGeo, woodVerticalMat), 'BED-SUP-03');
    cLeg.position.set(0, glideH + centerLegH / 2, zCavityCenter + zOffset);
    structureGroup.add(cLeg);

    const cGlide = new THREE.Mesh(centerGlideGeo, brassMat);
    cGlide.position.set(0, glideH / 2, zCavityCenter + zOffset);
    structureGroup.add(cGlide);
  }

  // 14 Solid Hardwood Slats
  const slatSpanX = cavityW - 0.008;
  const slatGeo = track(new RoundedBoxGeometry(slatSpanX, slatT, slatW, 3, 0.003));
  const firstSlatZ = zCavityStart + 0.065;
  const lastSlatZ = zCavityEnd - 0.065;
  const slatStep = (lastSlatZ - firstSlatZ) / (dims.slatCount - 1);

  for (let i = 0; i < dims.slatCount; i++) {
    const slat = tagPart(new THREE.Mesh(slatGeo, slatWoodMat), 'BED-SUP-04');
    slat.position.set(0, slatTopY - slatT / 2, firstSlatZ + i * slatStep);
    structureGroup.add(slat);
  }

  // 4. The "Garud" Winged Reclined Headboard Assembly
  const headboardPivot = new THREE.Group();
  // Anchor headboard base at rear rail height and tilt backwards by headboardReclineDeg
  const hbBaseY = clearanceY;
  const hbSpanH = headboardH - hbBaseY;
  const reclineRad = THREE.MathUtils.degToRad(dims.headboardReclineDeg);

  // Position pivot so back of crown stays aligned near zBackOuter
  const hbPivotZ = zCavityStart - railT * 0.42;
  headboardPivot.position.set(0, hbBaseY, hbPivotZ);
  headboardPivot.rotation.x = -reclineRad;

  const stileW = 0.062;
  const stileD = 0.044;
  const wingOverhang = 0.024; // Subtle Jatayu winged crown extension
  const hbTotalW = overallW + wingOverhang * 2;

  const outerStileGeo = track(new RoundedBoxGeometry(stileW, hbSpanH, stileD, 4, 0.005));
  for (const side of [-1, 1]) {
    const stile = tagPart(new THREE.Mesh(outerStileGeo, woodVerticalMat), 'BED-HBD-01');
    stile.position.set(side * (overallW / 2 - stileW / 2), hbSpanH / 2, 0);
    headboardPivot.add(stile);
  }

  // Central vertical mullion stile
  const centerStileGeo = track(new RoundedBoxGeometry(stileW * 0.85, hbSpanH - 0.12, stileD * 0.9, 3, 0.004));
  const centerStile = tagPart(new THREE.Mesh(centerStileGeo, woodVerticalMat), 'BED-HBD-02');
  centerStile.position.set(0, hbSpanH / 2, 0);
  headboardPivot.add(centerStile);

  // Crown top rail (winged overhang) & lower backrest rail
  const crownRailH = 0.076;
  const crownRailGeo = track(new RoundedBoxGeometry(hbTotalW, crownRailH, stileD * 1.06, 4, 0.006));
  const crownRail = tagPart(new THREE.Mesh(crownRailGeo, woodHorizontalMat), 'BED-HBD-03');
  crownRail.position.set(0, hbSpanH - crownRailH / 2, 0);
  headboardPivot.add(crownRail);

  const lowerHbRailH = 0.064;
  const lowerHbRailGeo = track(new RoundedBoxGeometry(overallW, lowerHbRailH, stileD, 4, 0.005));
  const lowerHbRail = tagPart(new THREE.Mesh(lowerHbRailGeo, woodHorizontalMat), 'BED-HBD-04');
  lowerHbRail.position.set(0, 0.16, 0);
  headboardPivot.add(lowerHbRail);

  // Exposed brass tenon pins on headboard crown corners
  for (const side of [-1, 1]) {
    const hbPin = new THREE.Mesh(pinGeo, brassMat);
    hbPin.position.set(side * (overallW / 2 - stileW / 2), hbSpanH - crownRailH / 2, stileD * 0.54);
    headboardPivot.add(hbPin);
  }

  // Architectural vertical slatted rear support battens (visible in 360° back view)
  const battenGeo = track(new RoundedBoxGeometry(0.038, hbSpanH - crownRailH - 0.18, 0.016, 2, 0.002));
  for (const side of [-1, 1]) {
    for (let b = 0; b < 5; b++) {
      const bx = side * (0.15 + b * 0.175);
      const batten = tagPart(new THREE.Mesh(battenGeo, woodVerticalMat), 'BED-HBD-05');
      batten.position.set(bx, (hbSpanH - crownRailH + 0.18) / 2, -0.008);
      headboardPivot.add(batten);
    }
  }

  // Twin Upholstered Headboard Backrest Cushions + Saddle Leather Loops
  const cushionW = overallW / 2 - stileW * 1.35;
  const cushionH = hbSpanH - crownRailH - 0.22;
  const cushionD = 0.076;
  const cushionGeo = track(new RoundedBoxGeometry(cushionW, cushionH, cushionD, 6, 0.026));
  const strapGeo = track(new RoundedBoxGeometry(0.034, crownRailH + 0.042, stileD + 0.036, 3, 0.006));

  for (const side of [-1, 1]) {
    const cx = side * (overallW / 4 - stileW * 0.12);
    const cy = 0.22 + cushionH / 2;
    const cushion = enableShadows(new THREE.Mesh(cushionGeo, upholsteryMat));
    cushion.position.set(cx, cy, stileD * 0.45 + cushionD * 0.36);
    headboardPivot.add(cushion);

    // Twin leather loop straps anchoring each cushion to the crown rail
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

  // 5. Styled King Mattress, Duvet, Throw Blanket & Tailored Pillows (Toggleable!)
  const matW = mm(dims.mattressWidthMm);
  const matL = mm(dims.mattressLengthMm);
  const matH = mm(dims.recommendedMattressHeightMm);
  const matCenterY = slatTopY + matH / 2;

  const mattressGeo = track(new RoundedBoxGeometry(matW, matH, matL, 6, 0.032));
  const mattressMesh = enableShadows(new THREE.Mesh(mattressGeo, sheetMat));
  mattressMesh.position.set(0, matCenterY, zCavityCenter);
  beddingGroup.add(mattressMesh);

  // Tailored organic percale duvet draped across lower 74% of mattress
  const duvetL = matL * 0.74;
  const duvetW = matW + 0.026;
  const duvetH = matH * 0.76;
  const duvetGeo = track(new RoundedBoxGeometry(duvetW, duvetH, duvetL, 6, 0.038));
  const duvetMesh = enableShadows(new THREE.Mesh(duvetGeo, sheetMat));
  duvetMesh.position.set(
    0,
    platformTopY + (matH - mm(dims.mattressRecessDepthMm)) - duvetH * 0.42 + 0.022,
    zCavityEnd - duvetL / 2 + 0.008
  );
  beddingGroup.add(duvetMesh);

  // Textured woven foot-end throw blanket
  const throwL = 0.54;
  const throwW = duvetW + 0.018;
  const throwH = duvetH + 0.018;
  const throwGeo = track(new RoundedBoxGeometry(throwW, throwH, throwL, 6, 0.03));
  const throwMesh = enableShadows(new THREE.Mesh(throwGeo, throwMat));
  throwMesh.position.set(0, duvetMesh.position.y + 0.006, zCavityEnd - throwL / 2 - 0.14);
  beddingGroup.add(throwMesh);

  // Two King Sleeping Pillows + Two Accent Bolster Cushions
  const sleepingTopY = slatTopY + matH;
  const kingPillowGeo = track(new RoundedBoxGeometry(0.78, 0.155, 0.44, 6, 0.062));
  const accentPillowGeo = track(new RoundedBoxGeometry(0.56, 0.135, 0.32, 6, 0.052));

  for (const side of [-1, 1]) {
    const px = side * 0.44;
    const backPillow = enableShadows(new THREE.Mesh(kingPillowGeo, sheetMat));
    backPillow.position.set(px, sleepingTopY + 0.072, zCavityStart + 0.24);
    backPillow.rotation.x = -0.26;
    beddingGroup.add(backPillow);

    const frontPillow = enableShadows(new THREE.Mesh(accentPillowGeo, throwMat));
    frontPillow.position.set(px, sleepingTopY + 0.062, zCavityStart + 0.47);
    frontPillow.rotation.x = -0.18;
    beddingGroup.add(frontPillow);
  }

  root.add(beddingGroup);

  return {
    root,
    beddingGroup,
    structureGroup,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
