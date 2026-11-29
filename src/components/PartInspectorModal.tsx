import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Box, Layers, X } from 'lucide-react';
import {
  BedDimensionsMm,
  FinishVariant,
  MeasurementUnit,
  SideTableDimensionsMm,
} from '../types/product';
import { WoodenPartSpec } from '../types/bom';
import {
  buildAssemblyXRayScene,
  buildIsolatedWoodenPart,
  BuiltPartPreview,
} from '../three/buildPartPreview';
import { formatLength } from '../utils/units';

interface PartInspectorModalProps {
  part: WoodenPartSpec | null;
  requiredQty: number;
  onClose: () => void;
  bedDims: BedDimensionsMm;
  tableDims: SideTableDimensionsMm;
  variant: FinishVariant;
  unit: MeasurementUnit;
}

export function PartPreview3D({
  part,
  viewMode,
  variant,
  bedDims,
  tableDims,
  className,
}: {
  part: WoodenPartSpec;
  viewMode: 'part' | 'xray';
  variant: FinishVariant;
  bedDims: BedDimensionsMm;
  tableDims: SideTableDimensionsMm;
  className?: string;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(viewMode === 'part' ? '#EFEAE1' : '#F4F1EB');

    const w = mountEl.clientWidth || 640;
    const h = mountEl.clientHeight || 420;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.setSize(w, h, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    mountEl.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.65;

    const hemi = new THREE.HemisphereLight('#FFFDF9', '#D6CEC2', 0.65);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#FFF5E6', 1.85);
    key.position.set(2.4, 3.6, 2.6);
    key.castShadow = viewMode === 'part';
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    if (viewMode === 'part') {
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(6, 6),
        new THREE.ShadowMaterial({ opacity: 0.16, color: '#241C16' })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.0005;
      floor.receiveShadow = true;
      scene.add(floor);
    }

    const built: BuiltPartPreview =
      viewMode === 'part'
        ? buildIsolatedWoodenPart(part, variant)
        : buildAssemblyXRayScene(part, bedDims, tableDims, variant);

    scene.add(built.root);

    const camera = new THREE.PerspectiveCamera(built.recommendedFov, w / h, 0.01, 20);
    camera.position.copy(built.recommendedCameraPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.copy(built.recommendedLookAt);
    controls.update();

    const ro = new ResizeObserver(() => {
      const nw = mountEl.clientWidth;
      const nh = mountEl.clientHeight;
      if (!nw || !nh) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    });
    ro.observe(mountEl);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      built.dispose();
      roomEnv.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [part, viewMode, variant, bedDims, tableDims]);

  return <div ref={mountRef} className={className ?? 'relative h-full w-full touch-none'} />;
}

export const PartInspectorModal: React.FC<PartInspectorModalProps> = ({
  part,
  requiredQty,
  onClose,
  bedDims,
  tableDims,
  variant,
  unit,
}) => {
  const [viewMode, setViewMode] = useState<'part' | 'xray'>('part');

  if (!part) return null;

  const dimsLabel = `${formatLength(part.lengthMm, unit)} × ${formatLength(
    part.widthMm,
    unit
  )} × ${formatLength(part.thicknessMm, unit)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-3xl border border-[#DED8CE] bg-[#FAF8F4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[#E5DFD5] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="rounded-md bg-[#1C1917] px-2 py-0.5 font-mono text-xs font-medium text-[#FAF8F4]">
              {part.partCode}
            </span>
            <h3 className="font-serif text-xl font-medium text-[#1C1917]">{part.name}</h3>
            <span className="rounded-full bg-[#EAE3D8] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1C1917]">
              ×{requiredQty}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#DCD5CA] p-1.5 text-[#57534E] transition hover:bg-[#ECE6DD] hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Interactive 3D Viewport */}
        <div className="relative h-[340px] w-full sm:h-[430px]">
          <PartPreview3D
            part={part}
            viewMode={viewMode}
            variant={variant}
            bedDims={bedDims}
            tableDims={tableDims}
            className="absolute inset-0 touch-none"
          />
          {/* Mode Toggle Overlay */}
          <div className="absolute top-3 left-3 z-10 inline-flex rounded-full border border-[#DCD5CA] bg-[#FAF8F4]/95 p-1 shadow-sm backdrop-blur-md">
            <button
              type="button"
              onClick={() => setViewMode('part')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                viewMode === 'part'
                  ? 'bg-[#1C1917] text-[#FAF8F4]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              <span>3D Part</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('xray')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                viewMode === 'xray'
                  ? 'bg-[#1C1917] text-[#FAF8F4]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Where It Fits</span>
            </button>
          </div>

          <div className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-[#FAF8F4]/90 px-3 py-1 font-mono text-[11px] text-[#57534E]">
            Drag to rotate · Scroll to zoom
          </div>
        </div>

        {/* Minimal Spec Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DFD5] bg-[#F3EFE8] px-5 py-3 font-mono text-xs text-[#292524]">
          <span>Size: {dimsLabel}</span>
          {part.profileNote && <span className="text-amber-900">{part.profileNote}</span>}
          <span className="text-[#78716C]">Step 0{part.assemblyStep} · {variant.name}</span>
        </div>
      </div>
    </div>
  );
};
