import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import {
  Archive,
  Download,
  Eye,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Ruler,
} from 'lucide-react';
import {
  BedDimensionsMm,
  FinishId,
  FinishVariant,
  MeasurementUnit,
  SideTableConfig,
  SideTableDimensionsMm,
} from '../types/product';
import { composeBedroomSuite, BuiltBedroomSuite } from '../three/composeBedroomSuite';
import { buildDimensionLinesGroup, DimensionAnchor } from '../three/dimensionLines';
import { formatLength } from '../utils/units';

export type CameraPresetId = 'hero' | 'storage' | 'front' | 'side' | 'top' | 'joinery' | 'bedside';

interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'hero',
    label: '3/4 Studio',
    position: [2.82, 1.48, 3.05],
    target: [0, 0.42, -0.05],
  },
  {
    id: 'storage',
    label: 'Storage Vault',
    position: [2.35, 1.68, 2.55],
    target: [0, 0.45, 0.05],
  },
  {
    id: 'front',
    label: 'Front',
    position: [0.02, 1.08, 3.35],
    target: [0, 0.44, 0],
  },
  {
    id: 'side',
    label: 'Profile',
    position: [3.35, 0.88, 0.08],
    target: [0, 0.42, 0],
  },
  {
    id: 'joinery',
    label: 'Headboard',
    position: [1.28, 1.18, 0.95],
    target: [0.35, 0.72, -0.88],
  },
  {
    id: 'top',
    label: 'Plan',
    position: [0.01, 3.85, 0.35],
    target: [0, 0.3, 0],
  },
  {
    id: 'bedside',
    label: 'Bedside',
    position: [-1.42, 0.84, 0.52],
    target: [-1.28, 0.56, -0.78],
  },
];

interface BedViewer3DProps {
  dimensionsMm: BedDimensionsMm;
  sideTableDims: SideTableDimensionsMm;
  finishes: Record<FinishId, FinishVariant>;
  activeFinish: FinishId;
  onFinishChange: (finish: FinishId) => void;
  suiteConfig: SideTableConfig;
  onSuiteConfigChange: (config: SideTableConfig) => void;
  unit: MeasurementUnit;
  onUnitChange: (unit: MeasurementUnit) => void;
  initialPreset?: CameraPresetId;
}

export const BedViewer3D: React.FC<BedViewer3DProps> = ({
  dimensionsMm,
  sideTableDims,
  finishes,
  activeFinish,
  onFinishChange,
  suiteConfig,
  onSuiteConfigChange,
  unit,
  onUnitChange,
  initialPreset = 'hero',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [showBedding, setShowBedding] = useState(true);
  const [wingMode, setWingMode] = useState<'closed' | 'both' | 'left' | 'right'>('closed');
  const [showAccessories, setShowAccessories] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPresetId>(initialPreset);
  const initialPresetRef = useRef(initialPreset);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const leftTargetRef = useRef(0);
  const rightTargetRef = useRef(0);
  const leftCurrentRef = useRef(0);
  const rightCurrentRef = useRef(0);
  leftTargetRef.current = wingMode === 'both' || wingMode === 'left' ? 1 : 0;
  rightTargetRef.current = wingMode === 'both' || wingMode === 'right' ? 1 : 0;

  // Refs holding live Three.js objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const suiteModelRef = useRef<BuiltBedroomSuite | null>(null);
  const dimGroupRef = useRef<THREE.Group | null>(null);
  const dimDisposeRef = useRef<(() => void) | null>(null);
  const anchorsRef = useRef<DimensionAnchor[]>([]);
  const cameraTweenRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(...(CAMERA_PRESETS.find((preset) => preset.id === initialPreset) ?? CAMERA_PRESETS[0]).position),
    targetLook: new THREE.Vector3(...(CAMERA_PRESETS.find((preset) => preset.id === initialPreset) ?? CAMERA_PRESETS[0]).target),
  });

  const showDimensionsRef = useRef(showDimensions);
  showDimensionsRef.current = showDimensions;

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const mountEl = canvasWrapRef.current;
    if (!mountEl) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EFEBE4');
    sceneRef.current = scene;

    const width = mountEl.clientWidth || 800;
    const height = mountEl.clientHeight || 560;

    const startPreset =
      CAMERA_PRESETS.find((preset) => preset.id === initialPresetRef.current) ?? CAMERA_PRESETS[0];
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 30);
    camera.position.set(...startPreset.position);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    mountEl.appendChild(renderer.domElement);

    // Studio IBL environment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.62;

    // Warm architectural key & fill lighting
    const hemiLight = new THREE.HemisphereLight('#FFFDF9', '#D6CEC2', 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF6EA', 1.75);
    keyLight.position.set(3.4, 4.6, 2.9);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.4;
    keyLight.shadow.camera.right = 2.4;
    keyLight.shadow.camera.top = 2.4;
    keyLight.shadow.camera.bottom = -2.4;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.015;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#F4EFE8', 0.65);
    rimLight.position.set(-3.2, 2.6, -2.5);
    scene.add(rimLight);

    // Subtle studio shadow-catcher ground plane + soft radial floor disc
    const studioFloorGeo = new THREE.CircleGeometry(4.8, 64);
    studioFloorGeo.rotateX(-Math.PI / 2);
    const studioFloorMat = new THREE.ShadowMaterial({
      opacity: 0.2,
      color: new THREE.Color('#261F1A'),
    });
    const shadowFloor = new THREE.Mesh(studioFloorGeo, studioFloorMat);
    shadowFloor.position.y = 0.001;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // Subtle architectural scale grid ring (extremely faint)
    const ringGeo = new THREE.RingGeometry(1.62, 1.625, 96);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#D5CEC2',
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const floorRing = new THREE.Mesh(ringGeo, ringMat);
    floorRing.position.y = 0.0005;
    scene.add(floorRing);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.target.set(...startPreset.target);
    controls.minDistance = 1.25;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.025; // Prevent going under studio floor
    controls.enablePan = true;
    controls.panSpeed = 0.6;
    controlsRef.current = controls;

    const stopTween = () => {
      cameraTweenRef.current.active = false;
    };
    controls.addEventListener('start', stopTween);

    // Responsive ResizeObserver
    const handleResize = () => {
      if (!mountEl) return;
      const w = mountEl.clientWidth;
      const h = mountEl.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      // Slightly wider FOV on portrait mobile viewports so the full King bed fits comfortably
      camera.fov = w < 540 ? 46 : 36;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mountEl);

    // Animation & 3D->2D label projection loop
    const projVec = new THREE.Vector3();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);

      if (cameraTweenRef.current.active) {
        camera.position.lerp(cameraTweenRef.current.targetPos, 0.09);
        controls.target.lerp(cameraTweenRef.current.targetLook, 0.09);
        if (
          camera.position.distanceTo(cameraTweenRef.current.targetPos) < 0.015 &&
          controls.target.distanceTo(cameraTweenRef.current.targetLook) < 0.015
        ) {
          cameraTweenRef.current.active = false;
        }
      }

      if (suiteModelRef.current) {
        const diffL = leftTargetRef.current - leftCurrentRef.current;
        const diffR = rightTargetRef.current - rightCurrentRef.current;
        if (Math.abs(diffL) > 0.001 || Math.abs(diffR) > 0.001) {
          leftCurrentRef.current += diffL * 0.085;
          rightCurrentRef.current += diffR * 0.085;
          suiteModelRef.current.bed.setWingLiftProgress(
            leftCurrentRef.current,
            rightCurrentRef.current
          );
        } else if (
          leftCurrentRef.current !== leftTargetRef.current ||
          rightCurrentRef.current !== rightTargetRef.current
        ) {
          leftCurrentRef.current = leftTargetRef.current;
          rightCurrentRef.current = rightTargetRef.current;
          suiteModelRef.current.bed.setWingLiftProgress(
            leftCurrentRef.current,
            rightCurrentRef.current
          );
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected HTML dimension badges
      const w = mountEl.clientWidth;
      const h = mountEl.clientHeight;
      for (const anchor of anchorsRef.current) {
        const el = labelRefs.current[anchor.id];
        if (!el) continue;
        if (!showDimensionsRef.current) {
          el.style.opacity = '0';
          continue;
        }
        projVec.copy(anchor.worldMidpoint).project(camera);
        if (projVec.z > 1) {
          el.style.opacity = '0';
          continue;
        }
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        el.style.transform = `translate(-50%, -50%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
        el.style.opacity = '1';
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', stopTween);
      controls.dispose();
      dimDisposeRef.current?.();
      studioFloorGeo.dispose();
      studioFloorMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      roomEnv.dispose();
      envRT.dispose();
      pmrem.dispose();
      if (suiteModelRef.current) {
        scene.remove(suiteModelRef.current.root);
        suiteModelRef.current.dispose();
        suiteModelRef.current = null;
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [dimensionsMm]);

  // Rebuild architectural dimension lines when suite layout changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (dimGroupRef.current) {
      scene.remove(dimGroupRef.current);
      dimDisposeRef.current?.();
      dimGroupRef.current = null;
    }

    const builtDims = buildDimensionLinesGroup(dimensionsMm, {
      suiteConfig,
      tableDims: sideTableDims,
    });
    builtDims.group.visible = showDimensionsRef.current;
    scene.add(builtDims.group);
    dimGroupRef.current = builtDims.group;
    anchorsRef.current = builtDims.anchors;
    dimDisposeRef.current = builtDims.dispose;
  }, [dimensionsMm, sideTableDims, suiteConfig]);

  // Rebuild full bedroom suite (bed + companion nightstands)
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (suiteModelRef.current) {
      scene.remove(suiteModelRef.current.root);
      suiteModelRef.current.dispose();
    }

    const built = composeBedroomSuite(
      dimensionsMm,
      sideTableDims,
      finishes[activeFinish],
      showBedding,
      suiteConfig,
      true,
      0
    );
    built.bed.setWingLiftProgress(leftCurrentRef.current, rightCurrentRef.current);
    built.sideTables.accessoriesGroup.visible = showAccessories;
    scene.add(built.root);
    suiteModelRef.current = built;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFinish, dimensionsMm, sideTableDims, finishes, suiteConfig]);

  // Toggle bedding & stored vault items visibility without rebuilding meshes
  useEffect(() => {
    if (suiteModelRef.current) {
      suiteModelRef.current.bed.beddingGroup.visible = showBedding;
      suiteModelRef.current.bed.vaultContentsGroup.visible = showBedding;
    }
  }, [showBedding]);

  // Toggle bedside styling props without rebuilding timber
  useEffect(() => {
    if (suiteModelRef.current) {
      suiteModelRef.current.sideTables.accessoriesGroup.visible = showAccessories;
    }
  }, [showAccessories]);

  // Toggle 3D dimension lines visibility
  useEffect(() => {
    if (dimGroupRef.current) {
      dimGroupRef.current.visible = showDimensions;
    }
  }, [showDimensions]);

  const selectPreset = (presetId: CameraPresetId) => {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);
    if (presetId === 'storage') {
      setWingMode('both');
    }
    cameraTweenRef.current.targetPos.set(...preset.position);
    cameraTweenRef.current.targetLook.set(...preset.target);
    cameraTweenRef.current.active = true;
  };

  const handleExportGLB = () => {
    if (!suiteModelRef.current || isExporting) return;
    setIsExporting(true);
    const exporter = new GLTFExporter();
    const suiteSlug =
      suiteConfig === 'none' ? 'bed' : suiteConfig === 'single' ? 'bed-plus-1' : 'bed-suite';
    exporter.parse(
      suiteModelRef.current.root,
      (result) => {
        if (result instanceof ArrayBuffer) {
          const blob = new Blob([result], { type: 'model/gltf-binary' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `jatayu-garud-king-${suiteSlug}-${activeFinish}.glb`;
          a.click();
          URL.revokeObjectURL(url);
        }
        setIsExporting(false);
      },
      () => {
        setIsExporting(false);
      },
      { binary: true }
    );
  };

  return (
    <div
      ref={containerRef}
      className={
        isExpanded
          ? 'fixed inset-0 z-50 flex flex-col bg-[#EFEBE4]'
          : 'relative flex flex-col overflow-hidden rounded-2xl border border-[#DED8CE] bg-[#EFEBE4] shadow-sm'
      }
    >
      {/* Top Studio Header Bar inside Viewer */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DCD2]/80 bg-[#F6F3EE]/90 px-3.5 py-2.5 backdrop-blur-md sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-700" />
          <span className="hidden font-mono text-[11px] tracking-wider text-[#57534E] uppercase sm:inline">
            Drag to orbit · Pinch or scroll to zoom
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Unit Switcher */}
          <div className="inline-flex rounded-lg border border-[#DCD5CA] bg-[#EFEBE4] p-0.5 font-mono text-[11px]">
            {(['in', 'cm', 'mm'] as MeasurementUnit[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onUnitChange(u)}
                className={`rounded-md px-2 py-0.5 transition ${
                  unit === u
                    ? 'bg-[#1C1917] text-[#F6F3EE] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {u}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportGLB}
            disabled={isExporting}
            title="Download 1:1 Scale .GLB 3D Model"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD5CA] bg-[#F6F3EE] px-2.5 py-1 text-xs font-medium text-[#292524] transition hover:bg-[#E7E1D8] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isExporting ? 'Exporting…' : '.GLB'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            title={isExpanded ? 'Exit Fullscreen' : 'Expand 3D Studio'}
            className="inline-flex items-center justify-center rounded-lg border border-[#DCD5CA] bg-[#F6F3EE] p-1.5 text-[#292524] transition hover:bg-[#E7E1D8]"
          >
            {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Main WebGL Viewport */}
      <div
        ref={canvasWrapRef}
        className={`relative w-full touch-none select-none overflow-hidden ${
          isExpanded ? 'flex-1' : 'h-[70vh] min-h-[420px] lg:h-[640px]'
        }`}
      >
        {/* Projected 3D Architectural Dimension Badges */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            {
              id: suiteConfig !== 'none' ? 'suite-width' : 'overall-width',
              label: suiteConfig !== 'none' ? 'Suite W' : 'W',
              mm:
                suiteConfig === 'pair'
                  ? sideTableDims.totalSuiteWidthPairMm
                  : suiteConfig === 'single'
                    ? sideTableDims.totalSuiteWidthSingleMm
                    : dimensionsMm.overallWidthMm,
            },
            { id: 'overall-length', label: 'L', mm: dimensionsMm.overallLengthMm },
            { id: 'headboard-height', label: 'Headboard', mm: dimensionsMm.headboardHeightMm },
            { id: 'platform-height', label: 'Platform', mm: dimensionsMm.platformTopHeightMm },
            { id: 'clearance', label: 'Clearance', mm: dimensionsMm.underbedClearanceMm },
            ...(suiteConfig !== 'none'
              ? [
                  {
                    id: 'nightstand-height',
                    label: 'Nightstand',
                    mm: sideTableDims.heightMm,
                  },
                  {
                    id: 'overall-width',
                    label: 'Bed W',
                    mm: dimensionsMm.overallWidthMm,
                  },
                ]
              : []),
          ].map((item) => (
            <div
              key={item.id}
              ref={(el) => {
                labelRefs.current[item.id] = el;
              }}
              style={{ opacity: 0, left: 0, top: 0 }}
              className="absolute z-10 whitespace-nowrap rounded-full border border-[#1C1917]/20 bg-[#FAF8F5]/95 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#1C1917] shadow-xs backdrop-blur-xs transition-opacity duration-150"
            >
              <span className="mr-1 text-[#78716C]">{item.label}</span>
              {formatLength(item.mm, unit)}
            </div>
          ))}
        </div>

        {/* Floating Finish Swatch Pill (Top-Left inside Canvas) */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 rounded-full border border-[#DCD5CA] bg-[#FAF8F5]/92 p-1 shadow-sm backdrop-blur-md">
          {(['light', 'dark'] as FinishId[]).map((fid) => {
            const fv = finishes[fid];
            const active = activeFinish === fid;
            return (
              <button
                key={fid}
                type="button"
                onClick={() => onFinishChange(fid)}
                className={`flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-[#1C1917] text-[#FAF8F5] shadow-xs'
                    : 'text-[#44403C] hover:bg-[#ECE6DD]'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/20"
                  style={{ backgroundColor: fv.swatchHex }}
                />
                <span>{fid === 'light' ? 'Light · Ash' : 'Dark · Teak'}</span>
              </button>
            );
          })}
        </div>

        {/* Suite layout (none / single / pair) */}
        <div className="absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-1 rounded-full border border-[#DCD5CA] bg-[#FAF8F5]/92 p-1 shadow-sm backdrop-blur-md">
          {(
            [
              { id: 'none' as SideTableConfig, label: 'Bed Only' },
              { id: 'single' as SideTableConfig, label: '+1 Table' },
              { id: 'pair' as SideTableConfig, label: '+Pair' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSuiteConfigChange(opt.id)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                suiteConfig === opt.id
                  ? 'bg-[#1C1917] text-[#FAF8F5]'
                  : 'text-[#44403C] hover:bg-[#ECE6DD]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Floating Inspection Toggles (Top-Right inside Canvas) */}
        <div className="absolute inset-x-3 top-14 z-10 flex gap-1.5 overflow-x-auto sm:inset-x-auto sm:top-3 sm:right-3 sm:left-auto sm:flex-wrap sm:justify-end">
          {/* Garuda Twin-Wing Piston Controls: Closed / Left / Right / Both */}
          <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#1C1917]/20 bg-[#FAF8F5]/95 p-1 shadow-sm backdrop-blur-md">
            <Archive className="mr-1 ml-2 h-3.5 w-3.5 text-[#1C1917]" />
            {(
              [
                { id: 'closed', label: 'Closed' },
                { id: 'left', label: 'Left Wing' },
                { id: 'right', label: 'Right Wing' },
                { id: 'both', label: 'Both Wings' },
              ] as const
            ).map((wOpt) => (
              <button
                key={wOpt.id}
                type="button"
                onClick={() => {
                  setWingMode(wOpt.id);
                  if (wOpt.id !== 'closed') {
                    cameraTweenRef.current.targetPos.set(2.58, 1.56, 2.75);
                    cameraTweenRef.current.targetLook.set(0, 0.48, 0);
                    cameraTweenRef.current.active = true;
                    setActivePreset('storage');
                  }
                }}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                  wingMode === wOpt.id
                    ? 'bg-[#1C1917] text-[#FAF8F5]'
                    : 'text-[#44403C] hover:bg-[#ECE6DD]'
                }`}
              >
                {wOpt.label}
              </button>
            ))}
          </div>

          {suiteConfig !== 'none' && (
            <button
              type="button"
              onClick={() => setShowAccessories((v) => !v)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-xs backdrop-blur-md transition ${
                showAccessories
                  ? 'border-[#DCD5CA] bg-[#FAF8F5]/92 text-[#292524] hover:bg-[#ECE6DD]'
                  : 'border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]'
              }`}
            >
              <span>{showAccessories ? 'Hide Styling' : 'Show Lamp & Styling'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowBedding((v) => !v)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-xs backdrop-blur-md transition ${
              !showBedding
                ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]'
                : 'border-[#DCD5CA] bg-[#FAF8F5]/92 text-[#292524] hover:bg-[#ECE6DD]'
            }`}
          >
            {showBedding ? <Layers className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showBedding ? 'Inspect Frame & Slats' : 'Show Mattress & Bedding'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDimensions((v) => !v)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-xs backdrop-blur-md transition ${
              showDimensions
                ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]'
                : 'border-[#DCD5CA] bg-[#FAF8F5]/92 text-[#292524] hover:bg-[#ECE6DD]'
            }`}
          >
            <Ruler className="h-3.5 w-3.5" />
            <span>Dimensions</span>
          </button>
        </div>
      </div>

      {/* Bottom Camera Preset Strip */}
      <div className="z-10 flex items-center justify-between gap-2 overflow-x-auto border-t border-[#E2DCD2]/80 bg-[#F6F3EE]/95 px-3.5 py-2.5 sm:px-5">
        <div className="flex items-center gap-1.5">
          {CAMERA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectPreset(preset.id)}
              className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                activePreset === preset.id
                  ? 'bg-[#292524] text-[#FAF8F5]'
                  : 'bg-[#EAE4DB] text-[#44403C] hover:bg-[#DFD7CB]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => selectPreset('hero')}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs text-[#57534E] transition hover:bg-[#EAE4DB] hover:text-[#1C1917]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset View</span>
        </button>
      </div>
    </div>
  );
};
