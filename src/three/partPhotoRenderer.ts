import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { KING_BED_SPEC } from '../data/kingBedSpec';
import { generateWoodenCutList } from '../data/woodCutList';
import { FinishId } from '../types/product';
import { buildAssemblyXRayScene, buildIsolatedWoodenPart } from './buildPartPreview';

export function getPartImageSrc(partCode: string, finish: FinishId): string {
  return `/renders/parts/${partCode.toLowerCase()}-${finish}.png`;
}

export function getPartXRayImageSrc(partCode: string, finish: FinishId): string {
  return `/renders/parts/${partCode.toLowerCase()}-xray-${finish}.png`;
}

/**
 * Generates crisp studio PNG thumbnails (`640×420`) for all 26 wooden parts:
 * - Isolated wooden part with joinery in Light & Dark finishes (`52` images)
 * - Assembly X-Ray position locator in Light & Dark finishes (`52` images)
 */
export async function generateAllPartStudioRenders(
  onProgress?: (msg: string) => void
): Promise<number> {
  const width = 640;
  const height = 420;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);

  const parts = generateWoodenCutList(
    KING_BED_SPEC.dimensionsMm,
    KING_BED_SPEC.companionSideTable.dimensionsMm
  );

  let savedCount = 0;

  for (const finish of ['light', 'dark'] as FinishId[]) {
    const variant = KING_BED_SPEC.finishes[finish];

    for (const part of parts) {
      for (const mode of ['part', 'xray'] as const) {
        const filename =
          mode === 'part'
            ? `${part.partCode.toLowerCase()}-${finish}.png`
            : `${part.partCode.toLowerCase()}-xray-${finish}.png`;

        onProgress?.(`Rendering ${filename} (${savedCount + 1}/${parts.length * 4})...`);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(mode === 'part' ? '#EFEAE1' : '#F4F1EB');
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.65;

        const hemi = new THREE.HemisphereLight('#FFFDF9', '#D6CEC2', 0.65);
        scene.add(hemi);

        const keyLight = new THREE.DirectionalLight('#FFF5E6', 1.85);
        keyLight.position.set(2.4, 3.6, 2.6);
        keyLight.castShadow = mode === 'part';
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.bias = -0.0005;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight('#EEF2F6', 0.55);
        rimLight.position.set(-2.2, 1.8, -1.8);
        scene.add(rimLight);

        if (mode === 'part') {
          const shadowPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(6, 6),
            new THREE.ShadowMaterial({ opacity: 0.16, color: '#241C16' })
          );
          shadowPlane.rotation.x = -Math.PI / 2;
          shadowPlane.position.y = -0.0005;
          shadowPlane.receiveShadow = true;
          scene.add(shadowPlane);
        }

        const built =
          mode === 'part'
            ? buildIsolatedWoodenPart(part, variant)
            : buildAssemblyXRayScene(
                part,
                KING_BED_SPEC.dimensionsMm,
                KING_BED_SPEC.companionSideTable.dimensionsMm,
                variant
              );

        scene.add(built.root);

        const camera = new THREE.PerspectiveCamera(
          built.recommendedFov,
          width / height,
          0.01,
          20
        );
        camera.position.copy(built.recommendedCameraPos);
        camera.lookAt(built.recommendedLookAt);

        renderer.render(scene, camera);

        const dataUrl = renderer.domElement.toDataURL('image/png');
        await fetch('/__save-render', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subdir: 'parts',
            filename,
            dataUrl,
          }),
        });

        built.dispose();
        savedCount++;
      }
    }
  }

  roomEnv.dispose();
  envRT.dispose();
  pmrem.dispose();
  renderer.dispose();

  return savedCount;
}
