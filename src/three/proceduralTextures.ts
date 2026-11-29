import * as THREE from 'three';
import { FinishVariant } from '../types/product';

export interface WoodTextureSet {
  horizontalMap: THREE.CanvasTexture;
  verticalMap: THREE.CanvasTexture;
  horizontalBump: THREE.CanvasTexture;
  verticalBump: THREE.CanvasTexture;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function pseudoNoise(x: number, y: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = pseudoNoise(ix, iy);
  const b = pseudoNoise(ix + 1, iy);
  const c = pseudoNoise(ix, iy + 1);
  const d = pseudoNoise(ix + 1, iy + 1);

  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

function fbm(x: number, y: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    value += amp * smoothNoise(x * freq, y * freq);
    freq *= 2.03;
    amp *= 0.5;
  }
  return value;
}

export function createWoodTextures(variant: FinishVariant): WoodTextureSet {
  const size = 512;
  const colorCanvasH = document.createElement('canvas');
  const bumpCanvasH = document.createElement('canvas');
  colorCanvasH.width = bumpCanvasH.width = size;
  colorCanvasH.height = bumpCanvasH.height = size;

  const cCtxH = colorCanvasH.getContext('2d')!;
  const bCtxH = bumpCanvasH.getContext('2d')!;
  const cImgH = cCtxH.createImageData(size, size);
  const bImgH = bCtxH.createImageData(size, size);

  const [baseR, baseG, baseB] = hexToRgb(variant.woodPalette.base);
  const [darkR, darkG, darkB] = hexToRgb(variant.woodPalette.grainDark);
  const [lightR, lightG, lightB] = hexToRgb(variant.woodPalette.grainLight);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Stretch along X for natural long-board horizontal hardwood grain
      const u = x / size;
      const v = y / size;

      const warp = fbm(u * 3.2, v * 14.0) * 0.35;
      const ringPattern = Math.sin((v * 26.0 + warp * 8.5) * Math.PI);
      const cathedral = Math.pow(Math.abs(ringPattern), 0.65);
      const fineFiber = smoothNoise(u * 28.0, v * 190.0);
      const poreVessel = smoothNoise(u * 45.0, v * 260.0) > 0.84 ? 1 : 0;

      const idx = (y * size + x) * 4;

      let r = lerp(darkR, baseR, cathedral);
      let g = lerp(darkG, baseG, cathedral);
      let b = lerp(darkB, baseB, cathedral);

      // Subtle highlight bands
      const highlightMix = Math.max(0, fineFiber - 0.52) * 0.55;
      r = lerp(r, lightR, highlightMix);
      g = lerp(g, lightG, highlightMix);
      b = lerp(b, lightB, highlightMix);

      // Open wood grain pores
      if (poreVessel) {
        r = lerp(r, darkR, 0.38);
        g = lerp(g, darkG, 0.38);
        b = lerp(b, darkB, 0.38);
      }

      cImgH.data[idx] = Math.min(255, Math.max(0, Math.round(r)));
      cImgH.data[idx + 1] = Math.min(255, Math.max(0, Math.round(g)));
      cImgH.data[idx + 2] = Math.min(255, Math.max(0, Math.round(b)));
      cImgH.data[idx + 3] = 255;

      const bumpVal = Math.round(
        Math.min(255, Math.max(0, (cathedral * 0.65 + fineFiber * 0.35 - poreVessel * 0.28) * 255))
      );
      bImgH.data[idx] = bumpVal;
      bImgH.data[idx + 1] = bumpVal;
      bImgH.data[idx + 2] = bumpVal;
      bImgH.data[idx + 3] = 255;
    }
  }

  cCtxH.putImageData(cImgH, 0, 0);
  bCtxH.putImageData(bImgH, 0, 0);

  // Create 90-degree rotated vertical grain canvases for vertical stiles & legs
  const colorCanvasV = document.createElement('canvas');
  const bumpCanvasV = document.createElement('canvas');
  colorCanvasV.width = bumpCanvasV.width = size;
  colorCanvasV.height = bumpCanvasV.height = size;

  const cCtxV = colorCanvasV.getContext('2d')!;
  const bCtxV = bumpCanvasV.getContext('2d')!;
  cCtxV.translate(size / 2, size / 2);
  cCtxV.rotate(Math.PI / 2);
  cCtxV.drawImage(colorCanvasH, -size / 2, -size / 2);

  bCtxV.translate(size / 2, size / 2);
  bCtxV.rotate(Math.PI / 2);
  bCtxV.drawImage(bumpCanvasH, -size / 2, -size / 2);

  const configureTex = (canvas: HTMLCanvasElement, isSRGB: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    if (isSRGB) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    return tex;
  };

  return {
    horizontalMap: configureTex(colorCanvasH, true),
    verticalMap: configureTex(colorCanvasV, true),
    horizontalBump: configureTex(bumpCanvasH, false),
    verticalBump: configureTex(bumpCanvasV, false),
  };
}

export function createFabricBumpTexture(density = 140): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * density;
      const v = (y / size) * density;
      const warp = Math.sin(u * Math.PI * 2) * 0.5 + 0.5;
      const weft = Math.sin(v * Math.PI * 2) * 0.5 + 0.5;
      const slub = smoothNoise(x * 0.25, y * 0.25) * 0.35;
      const val = Math.round(Math.min(255, Math.max(0, (warp * 0.35 + weft * 0.35 + slub) * 255)));

      const idx = (y * size + x) * 4;
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
