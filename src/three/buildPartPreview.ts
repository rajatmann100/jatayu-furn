import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { BedDimensionsMm, FinishVariant, SideTableDimensionsMm } from '../types/product';
import { WoodenPartSpec } from '../types/bom';
import { createWoodTextures } from './proceduralTextures';
import { buildKingBedModel } from './buildKingBed';
import { buildSideTablesSuite } from './buildSideTable';

export interface BuiltPartPreview {
  root: THREE.Group;
  recommendedCameraPos: THREE.Vector3;
  recommendedLookAt: THREE.Vector3;
  recommendedFov: number;
  dispose: () => void;
}

const mm = (v: number) => v / 1000;

/**
 * Builds a single isolated 3D wooden component with realistic joinery features
 * (tenon cheeks, mortise pockets, brass pin bores, lathe tapers, dovetail tails, cable slots)
 * and calculates an ideal oblique workbench camera angle so even long slender rails fill the frame.
 */
export function buildIsolatedWoodenPart(
  part: WoodenPartSpec,
  variant: FinishVariant
): BuiltPartPreview {
  const root = new THREE.Group();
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

  const isVertical = part.grainDirection === 'Vertical Straight-Grain';
  const woodMat = track(
    new THREE.MeshStandardMaterial({
      map: isVertical ? woodTex.verticalMap : woodTex.horizontalMap,
      bumpMap: isVertical ? woodTex.verticalBump : woodTex.horizontalBump,
      bumpScale: 0.0024,
      roughness: variant.woodPalette.roughness,
      metalness: 0.03,
    })
  );

  const endGrainMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(variant.woodPalette.grainDark),
      roughness: Math.min(0.85, variant.woodPalette.roughness + 0.14),
    })
  );

  const mortiseDarkMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1E150F'),
      roughness: 0.92,
    })
  );

  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(variant.brassHex),
      roughness: 0.25,
      metalness: 0.88,
    })
  );

  const steelMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#787572'),
      roughness: 0.35,
      metalness: 0.82,
    })
  );

  const L = mm(part.lengthMm);
  const W = mm(part.widthMm);
  const T = mm(part.thicknessMm);

  const enableShadows = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  const code = part.partCode;
  const isTurnedLeg =
    code === 'BED-SUP-01' || code === 'BED-SUP-03' || code === 'NST-LEG-01';

  let camPos = new THREE.Vector3(0.6, 0.45, 0.75);
  let lookAt = new THREE.Vector3(0, 0, 0);
  let fov = 32;

  if (isTurnedLeg) {
    // Stand turned tapered leg vertically on Y = 0
    const topR = W / 2;
    const botR =
      code === 'BED-SUP-01'
        ? mm(44) / 2
        : code === 'BED-SUP-03'
          ? mm(42) / 2
          : mm(28) / 2;

    const legGeo = track(new THREE.CylinderGeometry(topR, botR, L, 32));
    const legMesh = enableShadows(new THREE.Mesh(legGeo, woodMat));
    legMesh.position.y = L / 2 + 0.006;
    root.add(legMesh);

    // Top threaded hanger stud
    const studGeo = track(new THREE.CylinderGeometry(0.005, 0.005, 0.026, 16));
    const stud = enableShadows(new THREE.Mesh(studGeo, steelMat));
    stud.position.y = L + 0.019;
    root.add(stud);

    // Bottom brass floor glide pad
    const glideGeo = track(new THREE.CylinderGeometry(botR * 0.94, botR * 0.9, 0.006, 24));
    const glide = enableShadows(new THREE.Mesh(glideGeo, brassMat));
    glide.position.y = 0.003;
    root.add(glide);

    // Shelf stretcher mortise pocket at 110mm height on Side Table Leg
    if (code === 'NST-LEG-01') {
      const mortiseGeo = track(new THREE.BoxGeometry(0.012, 0.022, 0.012));
      const mortise = new THREE.Mesh(mortiseGeo, mortiseDarkMat);
      mortise.position.set(topR * 0.7, 0.116, 0);
      root.add(mortise);
    }

    const span = L + 0.04;
    lookAt = new THREE.Vector3(0, span * 0.48, 0);
    camPos = new THREE.Vector3(span * 1.15, span * 0.78, span * 1.25);
    fov = 30;
  } else {
    // Orient rectangular board resting cleanly on studio bench Y = 0
    // Place length along X, thickness/height along Y or Z depending on natural reading pose
    const standOnEdge =
      code.startsWith('BED-FRM-01') ||
      code.startsWith('BED-FRM-02') ||
      code.startsWith('BED-FRM-03') ||
      code === 'BED-VLT-01' ||
      code === 'BED-VLT-02' ||
      code === 'BED-LFT-01' ||
      code === 'BED-LFT-02' ||
      code === 'BED-HBD-03' ||
      code === 'BED-HBD-04' ||
      code === 'NST-CAS-03' ||
      code === 'NST-CAS-04' ||
      code === 'NST-DRW-01' ||
      code === 'NST-DRW-02' ||
      code === 'NST-DRW-03';

    const boxX = L;
    const boxY = standOnEdge ? W : T;
    const boxZ = standOnEdge ? T : W;

    const radius = Math.min(0.004, Math.min(boxY, boxZ) * 0.14);
    const bodyGeo = track(new RoundedBoxGeometry(boxX, boxY, boxZ, 4, radius));
    const bodyMesh = enableShadows(new THREE.Mesh(bodyGeo, woodMat));
    bodyMesh.position.y = boxY / 2;
    root.add(bodyMesh);

    // Add authentic joinery details per part code!
    if (
      code === 'BED-FRM-01' ||
      code === 'BED-HBD-04' ||
      code === 'BED-SUP-02' ||
      code === 'NST-SHF-01' ||
      code === 'BED-HBD-02' ||
      code === 'BED-HBD-05'
    ) {
      // Protruding machined tenon cheeks on both ends
      const tenonLen = Math.min(0.028, boxX * 0.08);
      const tenonGeo = track(
        new RoundedBoxGeometry(tenonLen, boxY * 0.58, boxZ * 0.52, 2, 0.0015)
      );
      for (const sx of [-1, 1]) {
        const tenon = enableShadows(new THREE.Mesh(tenonGeo, endGrainMat));
        tenon.position.set(sx * (boxX / 2 + tenonLen / 2 - 0.002), boxY / 2, 0);
        root.add(tenon);
      }
    }

    if (code === 'BED-FRM-02' || code === 'NST-CAS-03') {
      // Brass tenon joinery pins near both ends
      const pinGeo = track(new THREE.CylinderGeometry(0.004, 0.004, boxZ + 0.004, 16));
      pinGeo.rotateX(Math.PI / 2);
      for (const sx of [-1, 1]) {
        for (const sy of [-0.22, 0.22]) {
          const pin = new THREE.Mesh(pinGeo, brassMat);
          pin.position.set(sx * (boxX * 0.44), boxY * (0.5 + sy), 0);
          root.add(pin);
        }
      }
    }

    if (code === 'BED-FRM-03') {
      // Central spine beam housing pocket on top center
      const notchGeo = track(new THREE.BoxGeometry(0.068, 0.046, boxZ * 0.65));
      const notch = new THREE.Mesh(notchGeo, mortiseDarkMat);
      notch.position.set(0, boxY - 0.02, boxZ * 0.2);
      root.add(notch);
    }

    if (code === 'BED-HBD-01') {
      // Twin deep rail mortise slots along inner edge
      const mGeo = track(new THREE.BoxGeometry(0.055, 0.016, boxZ * 0.48));
      for (const xPos of [-boxX * 0.34, boxX * 0.41]) {
        const m = new THREE.Mesh(mGeo, mortiseDarkMat);
        m.position.set(xPos, boxY + 0.0005, 0);
        root.add(m);
      }
    }

    if (code === 'BED-HBD-03') {
      // 10 rear batten mortise pockets along underside/top edge
      const bPocketGeo = track(new THREE.BoxGeometry(0.036, 0.012, 0.016));
      for (const side of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          const pocket = new THREE.Mesh(bPocketGeo, mortiseDarkMat);
          pocket.position.set(side * (0.15 + i * 0.17), 0.006, -boxZ * 0.22);
          root.add(pocket);
        }
      }
    }

    if (code === 'BED-SUP-04' || code === 'BED-FRM-04') {
      // Locator dowel / countersunk screw bores
      const holeGeo = track(new THREE.CylinderGeometry(0.0045, 0.0045, boxY + 0.002, 14));
      const count = code === 'BED-FRM-04' ? 6 : 2;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1) - 0.5;
        const hole = new THREE.Mesh(holeGeo, mortiseDarkMat);
        hole.position.set(t * boxX * 0.88, boxY / 2, 0);
        root.add(hole);
      }
    }

    if (code === 'BED-VLT-01') {
      // Center cross-halving notch for the 4-quadrant transverse dividers
      const notchGeo = track(new THREE.BoxGeometry(0.028, boxY * 0.54, boxZ + 0.003));
      const notch = new THREE.Mesh(notchGeo, mortiseDarkMat);
      notch.position.set(0, boxY * 0.73, 0);
      root.add(notch);
    }

    if (code === 'BED-VLT-02' || code === 'BED-LFT-02') {
      // End tenons into center divider / lift carrier stiles
      const tenonLen = 0.018;
      const tGeo = track(new RoundedBoxGeometry(tenonLen, boxY * 0.62, boxZ * 0.56, 2, 0.0015));
      for (const sx of [-1, 1]) {
        const tMesh = enableShadows(new THREE.Mesh(tGeo, endGrainMat));
        tMesh.position.set(sx * (boxX / 2 + tenonLen / 2 - 0.002), boxY / 2, 0);
        root.add(tMesh);
      }
    }

    if (code === 'BED-VLT-03') {
      // Recessed solid brass finger-lift ring on removable vault floor panel
      const ringGeo = track(new THREE.RingGeometry(0.012, 0.02, 24));
      ringGeo.rotateX(-Math.PI / 2);
      const ring = new THREE.Mesh(ringGeo, brassMat);
      ring.position.set(boxX * 0.34, boxY + 0.001, 0);
      root.add(ring);
    }

    if (code === 'BED-LFT-01') {
      // 14 slat housing pockets along top edge + brass gas-strut ball stud
      const slatPocketGeo = track(new THREE.BoxGeometry(0.072, 0.016, boxZ * 0.6));
      for (let i = 0; i < 14; i++) {
        const frac = i / 13 - 0.5;
        const p = new THREE.Mesh(slatPocketGeo, mortiseDarkMat);
        p.position.set(frac * (boxX - 0.16), boxY - 0.007, 0);
        root.add(p);
      }
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.009, 14, 14), brassMat);
      stud.position.set(-boxX * 0.18, boxY * 0.45, boxZ / 2 + 0.008);
      root.add(stud);
    }

    if (code === 'BED-LFT-02') {
      // Brass gas-piston ball-stud mounted on wing end cross-rail
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.009, 14, 14), brassMat);
      stud.position.set(boxX * 0.12, boxY * 0.38, boxZ / 2 + 0.008);
      root.add(stud);
    }

    if (code === 'NST-CAS-04') {
      // CNC milled bedside charging cable oval slot
      const slotGeo = track(new RoundedBoxGeometry(0.085, 0.024, boxZ + 0.003, 4, 0.01));
      const slot = new THREE.Mesh(slotGeo, mortiseDarkMat);
      slot.position.set(0, boxY * 0.36, 0);
      root.add(slot);
    }

    if (code === 'NST-DRW-01') {
      // Center M4 brass pull bore + T-bar pull preview
      const boreGeo = track(new THREE.CylinderGeometry(0.004, 0.004, boxZ + 0.003, 16));
      boreGeo.rotateX(Math.PI / 2);
      const bore = new THREE.Mesh(boreGeo, brassMat);
      bore.position.set(0, boxY * 0.55, 0);
      root.add(bore);
    }

    if (code === 'NST-DRW-02' || code === 'NST-DRW-03') {
      // Visible trapezoidal dovetail tails along both ends
      const tailGeo = track(new THREE.BoxGeometry(0.014, boxY * 0.22, boxZ + 0.001));
      for (const sx of [-1, 1]) {
        for (const ty of [-0.28, 0, 0.28]) {
          const tail = enableShadows(new THREE.Mesh(tailGeo, endGrainMat));
          tail.position.set(sx * (boxX / 2 + 0.006), boxY * (0.5 + ty), 0);
          root.add(tail);
        }
      }
    }

    // Smart aspect-aware oblique framing so long slender parts fill the card clearly!
    const aspectRatio = boxX / Math.max(boxY, boxZ);
    lookAt = new THREE.Vector3(0, boxY * 0.45, 0);

    if (aspectRatio > 12) {
      // Long rail, spine, cleat, or slat -> foreshortened 3/4 bench perspective!
      const dist = boxX * 0.62;
      camPos = new THREE.Vector3(dist * 0.72, Math.max(boxY * 2.8, dist * 0.36), dist * 0.56);
      fov = 30;
    } else if (aspectRatio > 4) {
      const dist = boxX * 0.88;
      camPos = new THREE.Vector3(dist * 0.72, Math.max(boxY * 2.2, dist * 0.48), dist * 0.78);
      fov = 31;
    } else {
      // Panel or compact side table board
      const maxSpan = Math.max(boxX, boxY, boxZ);
      const dist = maxSpan * 1.48;
      camPos = new THREE.Vector3(dist * 0.74, dist * 0.68, dist * 0.88);
      fov = 32;
    }
  }

  return {
    root,
    recommendedCameraPos: camPos,
    recommendedLookAt: lookAt,
    recommendedFov: fov,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}

/**
 * Builds an Assembly X-Ray Locator scene where the entire King Bed or Companion Side Table
 * is rendered in translucent frosted clay while EVERY instance of `part.partCode`
 * glows in solid timber with crisp architectural edge outlines!
 */
export function buildAssemblyXRayScene(
  part: WoodenPartSpec,
  bedDims: BedDimensionsMm,
  tableDims: SideTableDimensionsMm,
  variant: FinishVariant
): BuiltPartPreview {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const ghostMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#CFC8BC'),
      roughness: 0.9,
      metalness: 0.0,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );

  const highlightEdgeMat = track(
    new THREE.LineBasicMaterial({
      color: new THREE.Color(variant.id === 'dark' ? '#D99B4E' : '#8C4A1C'),
      transparent: true,
      opacity: 0.85,
    })
  );

  const ghostEdgeMat = track(
    new THREE.LineBasicMaterial({
      color: new THREE.Color('#9E9589'),
      transparent: true,
      opacity: 0.22,
    })
  );

  let camPos: THREE.Vector3;
  let lookAt: THREE.Vector3;
  let fov = 34;

  if (part.appliesTo === 'bed') {
    const showLiftedVault =
      part.subAssembly === 'bed_storage' ||
      part.partCode === 'BED-SUP-04' ||
      part.partCode === 'BED-FRM-04';
    const bed = buildKingBedModel(bedDims, variant, false, showLiftedVault ? 0.88 : 0);
    disposables.push({ dispose: () => bed.dispose() });
    root.add(bed.root);

    // Camera tailored to sub-assembly for maximum clarity
    if (part.subAssembly === 'bed_headboard') {
      camPos = new THREE.Vector3(1.55, 1.28, 1.15);
      lookAt = new THREE.Vector3(0, 0.56, -0.82);
      fov = 34;
    } else if (showLiftedVault) {
      camPos = new THREE.Vector3(2.38, 1.56, 2.58);
      lookAt = new THREE.Vector3(0, 0.48, 0.04);
      fov = 36;
    } else {
      camPos = new THREE.Vector3(2.25, 1.58, 2.52);
      lookAt = new THREE.Vector3(0, 0.34, -0.05);
      fov = 35;
    }
  } else {
    // Build a single companion Side Table and re-center it at X=0, Z=0 for crisp close-up X-Ray!
    const suite = buildSideTablesSuite(bedDims, tableDims, variant, 'single', false);
    disposables.push({ dispose: () => suite.dispose() });
    const leftTable = suite.root.getObjectByName('GarudSideTableLeft');
    if (leftTable) {
      leftTable.position.set(0, 0, 0);
    }
    root.add(suite.root);

    camPos = new THREE.Vector3(0.68, 0.56, 0.78);
    lookAt = new THREE.Vector3(0, 0.28, 0);
    fov = 33;
  }

  // Convert non-matching meshes to translucent X-Ray ghost and add edge highlights to matching meshes
  const meshes: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      meshes.push(obj);
    }
  });

  for (const mesh of meshes) {
    const isTarget = mesh.userData.partCode === part.partCode;
    if (isTarget) {
      mesh.renderOrder = 2;
      const edgesGeo = track(new THREE.EdgesGeometry(mesh.geometry, 28));
      const edges = new THREE.LineSegments(edgesGeo, highlightEdgeMat);
      mesh.add(edges);
    } else {
      mesh.material = ghostMat;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.renderOrder = 1;
      const edgesGeo = track(new THREE.EdgesGeometry(mesh.geometry, 40));
      const edges = new THREE.LineSegments(edgesGeo, ghostEdgeMat);
      mesh.add(edges);
    }
  }

  return {
    root,
    recommendedCameraPos: camPos,
    recommendedLookAt: lookAt,
    recommendedFov: fov,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
