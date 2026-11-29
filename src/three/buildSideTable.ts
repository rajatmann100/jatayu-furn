import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  BedDimensionsMm,
  FinishVariant,
  SideTableConfig,
  SideTableDimensionsMm,
} from '../types/product';
import { createWoodTextures } from './proceduralTextures';

export interface BuiltSideTablesSuite {
  root: THREE.Group;
  accessoriesGroup: THREE.Group;
  dispose: () => void;
}

const mm = (v: number) => v / 1000;

export function buildSideTablesSuite(
  bedDims: BedDimensionsMm,
  tableDims: SideTableDimensionsMm,
  variant: FinishVariant,
  config: SideTableConfig,
  showAccessories: boolean
): BuiltSideTablesSuite {
  const root = new THREE.Group();
  root.name = 'GarudSideTablesSuite';

  const accessoriesGroup = new THREE.Group();
  accessoriesGroup.name = 'BedsideAccessoriesGroup';
  accessoriesGroup.visible = showAccessories;
  root.add(accessoriesGroup);

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  if (config === 'none') {
    return {
      root,
      accessoriesGroup,
      dispose: () => {},
    };
  }

  const woodTex = createWoodTextures(variant);
  track(woodTex.horizontalMap);
  track(woodTex.verticalMap);
  track(woodTex.horizontalBump);
  track(woodTex.verticalBump);

  const woodHMat = track(
    new THREE.MeshStandardMaterial({
      map: woodTex.horizontalMap,
      bumpMap: woodTex.horizontalBump,
      bumpScale: 0.002,
      roughness: variant.woodPalette.roughness,
      metalness: 0.03,
    })
  );

  const woodVMat = track(
    new THREE.MeshStandardMaterial({
      map: woodTex.verticalMap,
      bumpMap: woodTex.verticalBump,
      bumpScale: 0.002,
      roughness: variant.woodPalette.roughness,
      metalness: 0.03,
    })
  );

  const shadowRevealMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1B1410'),
      roughness: 0.9,
    })
  );

  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(variant.brassHex),
      roughness: 0.26,
      metalness: 0.88,
    })
  );

  const ceramicCreamMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(variant.id === 'light' ? '#EAE4DA' : '#EFECE6'),
      roughness: 0.68,
      metalness: 0.02,
    })
  );

  const ceramicTerracottaMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(variant.id === 'light' ? '#9C7B63' : '#7A6352'),
      roughness: 0.72,
      metalness: 0.02,
    })
  );

  const bookCoverLightMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D8D0C3'),
      roughness: 0.85,
    })
  );

  const bookCoverDarkMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3A3531'),
      roughness: 0.82,
    })
  );

  const bookPagesMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F5F1E8'),
      roughness: 0.9,
    })
  );

  const lampGlobeMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFF9EE'),
      emissive: new THREE.Color('#FFE2B3'),
      emissiveIntensity: 0.75,
      roughness: 0.32,
    })
  );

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

  // Dimensions in meters
  const w = mm(tableDims.widthMm); // 0.500
  const d = mm(tableDims.depthMm); // 0.420
  const h = mm(tableDims.heightMm); // 0.535
  const lipH = mm(tableDims.trayLipHeightMm); // 0.012
  const caseH = mm(tableDims.drawerCaseHeightMm); // 0.148
  const shelfY = mm(tableDims.lowerShelfHeightMm); // 0.190 — matches bed clearance!
  const legTopR = mm(tableDims.legTopWidthMm) / 2; // 0.022
  const legBotR = mm(tableDims.legBottomWidthMm) / 2; // 0.014
  const glideH = 0.005;

  const bedOverallW = mm(bedDims.overallWidthMm);
  const bedOverallL = mm(bedDims.overallLengthMm);
  const gap = mm(tableDims.bedsideGapMm);

  const centerOffsetX = bedOverallW / 2 + gap + w / 2;
  const centerZ = -bedOverallL / 2 + 0.045 + d / 2;

  // Shared Geometries for Side Table
  const legH = h - 0.018 - glideH;
  const legGeo = track(new THREE.CylinderGeometry(legTopR, legBotR, legH, 20));
  const glideGeo = track(new THREE.CylinderGeometry(legBotR * 0.95, legBotR * 0.92, glideH, 20));

  const panelT = 0.02;
  const caseTopGeo = track(new RoundedBoxGeometry(w, panelT, d, 4, 0.004));
  const caseBottomGeo = track(new RoundedBoxGeometry(w - 0.008, panelT * 0.9, d - 0.008, 3, 0.003));
  const caseSideGeo = track(
    new RoundedBoxGeometry(panelT, caseH - panelT * 1.9, d - 0.006, 3, 0.003)
  );
  const caseBackGeo = track(
    new RoundedBoxGeometry(w - panelT * 2, caseH - panelT * 1.9, panelT * 0.8, 2, 0.002)
  );

  // Gallery Tray Rim (3-sided raised chamfered lip along back, left, right)
  const rimT = 0.014;
  const sideRimGeo = track(new RoundedBoxGeometry(rimT, lipH, d, 3, 0.003));
  const backRimGeo = track(new RoundedBoxGeometry(w - rimT * 2, lipH, rimT, 3, 0.003));

  // Drawer Shadow Box & Flush Solid Wood Drawer Front
  const recessBoxGeo = track(
    new THREE.BoxGeometry(w - panelT * 2, caseH - panelT * 1.9, 0.015)
  );
  const drawerGap = 0.0035;
  const drawerFrontW = w - panelT * 2 - drawerGap * 2;
  const drawerFrontH = caseH - panelT * 1.9 - drawerGap * 2;
  const drawerFrontGeo = track(
    new RoundedBoxGeometry(drawerFrontW, drawerFrontH, 0.02, 3, 0.003)
  );
  const drawerSideGeo = track(new RoundedBoxGeometry(0.014, 0.092, 0.36, 2, 0.002));
  const drawerBackGeo = track(new RoundedBoxGeometry(0.425, 0.084, 0.014, 2, 0.002));
  const drawerBottomGeo = track(new THREE.BoxGeometry(0.433, 0.008, 0.348));

  // Brass cylindrical drawer pull + stem
  const pullStemGeo = track(new THREE.CylinderGeometry(0.004, 0.004, 0.016, 16));
  pullStemGeo.rotateX(Math.PI / 2);
  const pullBarGeo = track(new THREE.CylinderGeometry(0.0055, 0.0055, 0.068, 18));
  pullBarGeo.rotateZ(Math.PI / 2);

  // Brass tenon joinery pins
  const pinGeo = track(new THREE.CylinderGeometry(0.003, 0.003, 0.005, 14));
  pinGeo.rotateZ(Math.PI / 2);

  // Lower Slatted Shelf Stretchers & 5 Hardwood Slats (at y = 190mm datum)
  const stretcherH = 0.024;
  const stretcherT = 0.02;
  const legInset = 0.028;
  const legX = w / 2 - legInset;
  const legZ = d / 2 - legInset;

  const sideStretcherGeo = track(
    new RoundedBoxGeometry(stretcherT, stretcherH, legZ * 2, 2, 0.002)
  );
  const shelfSlatCount = 5;
  const shelfSlatW = 0.048;
  const shelfSlatT = 0.013;
  const shelfSlatSpanX = legX * 2 - stretcherT * 0.5;
  const shelfSlatGeo = track(
    new RoundedBoxGeometry(shelfSlatSpanX, shelfSlatT, shelfSlatW, 2, 0.002)
  );

  const createTableInstance = (side: -1 | 1) => {
    const tableGroup = new THREE.Group();
    tableGroup.name = side === -1 ? 'GarudSideTableLeft' : 'GarudSideTableRight';
    tableGroup.position.set(side * centerOffsetX, 0, centerZ);

    // 4 Tapered Legs + Brass Glides
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = tagPart(new THREE.Mesh(legGeo, woodVMat), 'NST-LEG-01');
        leg.position.set(sx * legX, glideH + legH / 2, sz * legZ);
        tableGroup.add(leg);

        const glide = new THREE.Mesh(glideGeo, brassMat);
        glide.position.set(sx * legX, glideH / 2, sz * legZ);
        tableGroup.add(glide);
      }
    }

    // Lower Slatted Shelf at exact 190mm bed clearance datum
    for (const sx of [-1, 1]) {
      const stretcher = tagPart(new THREE.Mesh(sideStretcherGeo, woodHMat), 'NST-SHF-01');
      stretcher.position.set(sx * legX, shelfY + stretcherH / 2, 0);
      tableGroup.add(stretcher);
    }

    const firstSlatZ = -(legZ - 0.042);
    const lastSlatZ = legZ - 0.042;
    const slatStep = (lastSlatZ - firstSlatZ) / (shelfSlatCount - 1);
    for (let i = 0; i < shelfSlatCount; i++) {
      const slat = tagPart(new THREE.Mesh(shelfSlatGeo, woodHMat), 'NST-SHF-02');
      slat.position.set(0, shelfY + stretcherH - shelfSlatT / 2 + 0.002, firstSlatZ + i * slatStep);
      tableGroup.add(slat);
    }

    // Upper Floating Drawer Case
    const caseTopY = h - panelT / 2;
    const caseBotY = h - caseH + (panelT * 0.9) / 2;
    const caseMidY = (caseTopY + caseBotY) / 2;

    const topPanel = tagPart(new THREE.Mesh(caseTopGeo, woodHMat), 'NST-CAS-01');
    topPanel.position.set(0, caseTopY, 0);
    tableGroup.add(topPanel);

    const botPanel = tagPart(new THREE.Mesh(caseBottomGeo, woodHMat), 'NST-CAS-02');
    botPanel.position.set(0, caseBotY, 0);
    tableGroup.add(botPanel);

    for (const sx of [-1, 1]) {
      const sidePanel = tagPart(new THREE.Mesh(caseSideGeo, woodVMat), 'NST-CAS-03');
      sidePanel.position.set(sx * (w / 2 - panelT / 2), caseMidY, 0);
      tableGroup.add(sidePanel);

      // Exposed brass tenon joinery pins on outer cheeks
      for (const dz of [-0.11, 0.11]) {
        const pin = new THREE.Mesh(pinGeo, brassMat);
        pin.position.set(sx * (w / 2 + 0.001), caseMidY, dz);
        tableGroup.add(pin);
      }
    }

    const backPanel = tagPart(new THREE.Mesh(caseBackGeo, woodHMat), 'NST-CAS-04');
    backPanel.position.set(0, caseMidY, -(d / 2 - panelT * 0.5));
    tableGroup.add(backPanel);

    // 3-Sided Raised Gallery Tray Lip
    const lipCenterY = h + lipH / 2 - 0.001;
    for (const sx of [-1, 1]) {
      const sRim = tagPart(new THREE.Mesh(sideRimGeo, woodHMat), 'NST-TRY-01');
      sRim.position.set(sx * (w / 2 - rimT / 2), lipCenterY, 0);
      tableGroup.add(sRim);
    }
    const bRim = tagPart(new THREE.Mesh(backRimGeo, woodHMat), 'NST-TRY-02');
    bRim.position.set(0, lipCenterY, -(d / 2 - rimT / 2));
    tableGroup.add(bRim);

    // Shadow reveal & Flush Solid Timber Drawer Front + Internal Dovetail Box
    const shadowRecess = new THREE.Mesh(recessBoxGeo, shadowRevealMat);
    shadowRecess.position.set(0, caseMidY, d / 2 - 0.016);
    tableGroup.add(shadowRecess);

    const drawerFront = tagPart(new THREE.Mesh(drawerFrontGeo, woodHMat), 'NST-DRW-01');
    drawerFront.position.set(0, caseMidY, d / 2 - 0.012);
    tableGroup.add(drawerFront);

    for (const sx of [-1, 1]) {
      const dSide = tagPart(new THREE.Mesh(drawerSideGeo, woodHMat), 'NST-DRW-02');
      dSide.position.set(sx * 0.212, caseMidY - 0.004, 0.01);
      tableGroup.add(dSide);
    }

    const dBack = tagPart(new THREE.Mesh(drawerBackGeo, woodHMat), 'NST-DRW-03');
    dBack.position.set(0, caseMidY - 0.006, -0.163);
    tableGroup.add(dBack);

    const dBottom = tagPart(new THREE.Mesh(drawerBottomGeo, woodHMat), 'NST-DRW-04');
    dBottom.position.set(0, caseMidY - 0.04, 0.01);
    tableGroup.add(dBottom);

    const pullStem = enableShadows(new THREE.Mesh(pullStemGeo, brassMat));
    pullStem.position.set(0, caseMidY + 0.008, d / 2 + 0.005);
    tableGroup.add(pullStem);

    const pullBar = enableShadows(new THREE.Mesh(pullBarGeo, brassMat));
    pullBar.position.set(0, caseMidY + 0.008, d / 2 + 0.014);
    tableGroup.add(pullBar);

    root.add(tableGroup);

    // Curated Bedside Styling Objects
    const accSubGroup = new THREE.Group();
    accSubGroup.position.set(side * centerOffsetX, 0, centerZ);

    if (side === -1) {
      // LEFT TABLE: Sculptural Alabaster Globe Lamp + Hardcover Book Stack
      const lampX = -0.065;
      const lampZ = -0.035;

      const baseGeo = track(new THREE.CylinderGeometry(0.058, 0.068, 0.022, 28));
      const baseMesh = enableShadows(new THREE.Mesh(baseGeo, brassMat));
      baseMesh.position.set(lampX, h + 0.011, lampZ);
      accSubGroup.add(baseMesh);

      const stemGeo = track(new THREE.CylinderGeometry(0.008, 0.01, 0.13, 20));
      const stemMesh = enableShadows(new THREE.Mesh(stemGeo, brassMat));
      stemMesh.position.set(lampX, h + 0.085, lampZ);
      accSubGroup.add(stemMesh);

      const globeGeo = track(new THREE.SphereGeometry(0.092, 32, 32));
      const globeMesh = new THREE.Mesh(globeGeo, lampGlobeMat);
      globeMesh.position.set(lampX, h + 0.21, lampZ);
      accSubGroup.add(globeMesh);

      const warmLampPoint = new THREE.PointLight('#FFE2B0', 0.38, 1.9);
      warmLampPoint.position.set(lampX, h + 0.24, lampZ + 0.04);
      accSubGroup.add(warmLampPoint);

      // Small hardcover monograph beside lamp
      const topBookCoverGeo = track(new RoundedBoxGeometry(0.165, 0.024, 0.225, 2, 0.003));
      const topBook = enableShadows(new THREE.Mesh(topBookCoverGeo, bookCoverDarkMat));
      topBook.position.set(0.095, h + 0.012, 0.035);
      topBook.rotation.y = 0.09;
      accSubGroup.add(topBook);

      // Brass reading glasses / bookmark accent atop book
      const markGeo = track(new RoundedBoxGeometry(0.09, 0.003, 0.018, 1, 0.001));
      const mark = new THREE.Mesh(markGeo, brassMat);
      mark.position.set(0.095, h + 0.0255, 0.035);
      mark.rotation.y = 0.34;
      accSubGroup.add(mark);

      // Two stacked architecture books on the 190mm slatted lower shelf
      const shelfSurfaceY = shelfY + stretcherH + 0.002;
      const b1Geo = track(new RoundedBoxGeometry(0.24, 0.028, 0.185, 2, 0.003));
      const b1 = enableShadows(new THREE.Mesh(b1Geo, bookCoverLightMat));
      b1.position.set(0.01, shelfSurfaceY + 0.014, 0.01);
      b1.rotation.y = -0.05;
      accSubGroup.add(b1);

      const b2Geo = track(new RoundedBoxGeometry(0.215, 0.022, 0.168, 2, 0.003));
      const b2 = enableShadows(new THREE.Mesh(b2Geo, bookPagesMat));
      b2.position.set(0.01, shelfSurfaceY + 0.039, 0.01);
      b2.rotation.y = 0.06;
      accSubGroup.add(b2);
    } else {
      // RIGHT TABLE: Lathe-turned Stoneware Water Carafe, Tumbler & Brass Catchall Tray
      const trayGeo = track(new THREE.CylinderGeometry(0.115, 0.11, 0.009, 36));
      const tray = enableShadows(new THREE.Mesh(trayGeo, brassMat));
      tray.position.set(-0.04, h + 0.0045, -0.01);
      accSubGroup.add(tray);

      // Sculptural Stoneware Carafe via LatheGeometry
      const carafePoints = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.042, 0.0),
        new THREE.Vector2(0.052, 0.045),
        new THREE.Vector2(0.048, 0.105),
        new THREE.Vector2(0.026, 0.155),
        new THREE.Vector2(0.03, 0.195),
        new THREE.Vector2(0.026, 0.197),
        new THREE.Vector2(0.022, 0.155),
      ];
      const carafeGeo = track(new THREE.LatheGeometry(carafePoints, 28));
      const carafe = enableShadows(new THREE.Mesh(carafeGeo, ceramicCreamMat));
      carafe.position.set(-0.068, h + 0.009, -0.025);
      accSubGroup.add(carafe);

      // Matching Stoneware Tumbler Cup
      const cupGeo = track(new THREE.CylinderGeometry(0.029, 0.024, 0.068, 24));
      const cup = enableShadows(new THREE.Mesh(cupGeo, ceramicTerracottaMat));
      cup.position.set(0.005, h + 0.043, 0.025);
      accSubGroup.add(cup);

      // Linen Magazine Stack on lower slatted shelf
      const shelfSurfaceY = shelfY + stretcherH + 0.002;
      const magGeo = track(new RoundedBoxGeometry(0.235, 0.024, 0.18, 2, 0.003));
      const mag = enableShadows(new THREE.Mesh(magGeo, bookCoverDarkMat));
      mag.position.set(-0.015, shelfSurfaceY + 0.012, 0);
      mag.rotation.y = 0.04;
      accSubGroup.add(mag);
    }

    accessoriesGroup.add(accSubGroup);
  };

  if (config === 'pair') {
    createTableInstance(-1);
    createTableInstance(1);
  } else if (config === 'single') {
    createTableInstance(-1);
  }

  return {
    root,
    accessoriesGroup,
    dispose: () => {
      for (const dItem of disposables) {
        dItem.dispose();
      }
    },
  };
}
