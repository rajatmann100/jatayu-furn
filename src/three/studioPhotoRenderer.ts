import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { KING_BED_SPEC } from '../data/kingBedSpec';
import { FinishId, SideTableConfig } from '../types/product';
import { composeBedroomSuite } from './composeBedroomSuite';
import { createFabricBumpTexture } from './proceduralTextures';

interface RenderShotSpec {
  filename: string;
  finish: FinishId;
  showBedding: boolean;
  liftProgress?: number;
  suiteConfig: SideTableConfig;
  showAccessories: boolean;
  fov: number;
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
  sunPos: [number, number, number];
  shadowSpan?: number;
}

const STUDIO_SHOTS: RenderShotSpec[] = (['light', 'dark'] as FinishId[]).flatMap((finish) => [
  {
    filename: `king-bed-hero-${finish}.png`,
    finish,
    showBedding: true,
    suiteConfig: 'pair',
    showAccessories: true,
    fov: 34,
    cameraPos: [2.88, 1.42, 3.12],
    lookAt: [-0.04, 0.46, -0.1],
    sunPos: [3.8, 4.2, 2.6],
    shadowSpan: 3.6,
  },
  {
    filename: `king-bed-sidetable-${finish}.png`,
    finish,
    showBedding: true,
    suiteConfig: 'pair',
    showAccessories: true,
    fov: 32,
    cameraPos: [-1.38, 0.86, 0.38],
    lookAt: [-1.28, 0.56, -0.8],
    sunPos: [2.6, 3.6, 2.4],
    shadowSpan: 2.4,
  },
  {
    filename: `king-bed-headboard-${finish}.png`,
    finish,
    showBedding: true,
    suiteConfig: 'pair',
    showAccessories: false,
    fov: 28,
    cameraPos: [1.18, 1.06, 0.62],
    lookAt: [0.42, 0.74, -0.96],
    sunPos: [2.9, 3.3, 2.2],
    shadowSpan: 3.2,
  },
  {
    filename: `king-bed-profile-${finish}.png`,
    finish,
    showBedding: true,
    suiteConfig: 'pair',
    showAccessories: true,
    fov: 31,
    cameraPos: [3.25, 0.64, 1.28],
    lookAt: [0.12, 0.34, 0.16],
    sunPos: [3.4, 3.8, 2.9],
    shadowSpan: 3.6,
  },
  {
    filename: `king-bed-structure-${finish}.png`,
    finish,
    showBedding: true,
    liftProgress: 1,
    suiteConfig: 'pair',
    showAccessories: true,
    fov: 36,
    cameraPos: [2.52, 1.48, 2.78],
    lookAt: [-0.04, 0.52, 0.02],
    sunPos: [3.2, 4.6, 2.6],
    shadowSpan: 3.6,
  },
]);

function createPlasterWallTexture(isDarkVariant: boolean): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  if (isDarkVariant) {
    grad.addColorStop(0, '#EAE3D9');
    grad.addColorStop(1, '#DDD3C5');
  } else {
    grad.addColorStop(0, '#E5DDD1');
    grad.addColorStop(1, '#D5CABC');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 120; i++) {
    const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * size;
    const y = (Math.cos(i * 47.3) * 0.5 + 0.5) * size;
    const r = 40 + (i % 7) * 18;
    const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
    rg.addColorStop(0, i % 2 === 0 ? 'rgba(255,252,246,0.06)' : 'rgba(120,104,88,0.045)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export async function generateAllStudioRenders(
  onProgress?: (msg: string) => void
): Promise<string[]> {
  const width = 1600;
  const height = 1100;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);

  const rugBump = createFabricBumpTexture(95);
  const savedFiles: string[] = [];

  for (const shot of STUDIO_SHOTS) {
    onProgress?.(`Rendering ${shot.filename}...`);

    const scene = new THREE.Scene();
    const isDark = shot.finish === 'dark';
    scene.background = new THREE.Color(isDark ? '#E6DFD5' : '#E2D9CC');
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.58;

    const wallTex = createPlasterWallTexture(isDark);
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.92,
      metalness: 0.0,
    });

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), wallMat);
    backWall.position.set(0, 2.4, -1.16);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), wallMat);
    sideWall.rotation.y = Math.PI / 2;
    sideWall.position.set(-3.1, 2.4, 1.5);
    sideWall.receiveShadow = true;
    scene.add(sideWall);

    const panelFrameMat = new THREE.MeshStandardMaterial({
      color: isDark ? '#D8CFC2' : '#D3C7B7',
      roughness: 0.88,
    });
    const wallReveal = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.025), panelFrameMat);
    wallReveal.position.set(0, 1.25, -1.15);
    wallReveal.receiveShadow = true;
    scene.add(wallReveal);

    const artFrameMat = new THREE.MeshStandardMaterial({
      color: isDark ? '#3B281C' : '#CBB393',
      roughness: 0.55,
    });
    const artFrame = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.64, 0.03, 2, 0.004), artFrameMat);
    artFrame.position.set(0, 1.62, -1.125);
    artFrame.castShadow = true;
    artFrame.receiveShadow = true;
    scene.add(artFrame);

    const artCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(0.85, 0.57),
      new THREE.MeshStandardMaterial({ color: '#F3EFE8', roughness: 0.9 })
    );
    artCanvas.position.set(0, 1.62, -1.108);
    scene.add(artCanvas);

    const floorMat = new THREE.MeshStandardMaterial({
      color: isDark ? '#D8D0C4' : '#CFC5B7',
      roughness: 0.78,
      metalness: 0.02,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const rugMat = new THREE.MeshPhysicalMaterial({
      color: isDark ? '#E9E3D9' : '#EFECE6',
      bumpMap: rugBump,
      bumpScale: 0.0045,
      roughness: 0.94,
      sheen: 0.25,
    });
    const rugW = shot.suiteConfig === 'pair' ? 3.65 : 2.78;
    const rug = new THREE.Mesh(new RoundedBoxGeometry(rugW, 0.014, 2.75, 3, 0.005), rugMat);
    rug.position.set(0, 0.007, 0.16);
    rug.receiveShadow = true;
    scene.add(rug);

    const suite = composeBedroomSuite(
      KING_BED_SPEC.dimensionsMm,
      KING_BED_SPEC.companionSideTable.dimensionsMm,
      KING_BED_SPEC.finishes[shot.finish],
      shot.showBedding,
      shot.suiteConfig,
      shot.showAccessories,
      shot.liftProgress ?? 0
    );
    scene.add(suite.root);

    const hemi = new THREE.HemisphereLight('#FFFDF8', '#C9BFAEE0', 0.52);
    scene.add(hemi);

    const shadowSpan = shot.shadowSpan ?? 2.8;

    const sun = new THREE.DirectionalLight('#FFF3E0', 2.15);
    sun.position.set(...shot.sunPos);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 16;
    sun.shadow.camera.left = -shadowSpan;
    sun.shadow.camera.right = shadowSpan;
    sun.shadow.camera.top = shadowSpan;
    sun.shadow.camera.bottom = -shadowSpan;
    sun.shadow.bias = -0.0003;
    sun.shadow.normalBias = 0.012;
    scene.add(sun);

    const fill = new THREE.DirectionalLight('#EEF2F7', 0.48);
    fill.position.set(-3.0, 2.2, 2.4);
    scene.add(fill);

    const camera = new THREE.PerspectiveCamera(shot.fov, width / height, 0.05, 25);
    camera.position.set(...shot.cameraPos);
    camera.lookAt(...shot.lookAt);

    renderer.render(scene, camera);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = width;
    outCanvas.height = height;
    const ctx = outCanvas.getContext('2d')!;
    ctx.drawImage(renderer.domElement, 0, 0);

    const vignette = ctx.createRadialGradient(
      width * 0.5,
      height * 0.48,
      width * 0.28,
      width * 0.5,
      height * 0.5,
      width * 0.72
    );
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(22,17,13,0.14)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);

    const dataUrl = outCanvas.toDataURL('image/png');

    await fetch('/__save-render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: shot.filename, dataUrl }),
    });

    savedFiles.push(shot.filename);

    suite.dispose();
    wallTex.dispose();
    wallMat.dispose();
    floorMat.dispose();
    rugMat.dispose();
  }

  rugBump.dispose();
  roomEnv.dispose();
  envRT.dispose();
  pmrem.dispose();
  renderer.dispose();

  return savedFiles;
}