import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { SceneEnvironment } from './SceneEnvironment';
import { GojoCharacter } from './GojoCharacter';
import { InfinityRings } from './InfinityRings';
import { EnergyParticles } from './EnergyParticles';
import type { HollowPurpleFrame } from './hollowPurpleTimeline';
import { detectWebGLCapabilities } from './webglUtils';
import { useIsMobile, useReducedMotion } from '../../hooks/useViewport';

function createHeavenEarthPoseFrame(floatY = 0): HollowPurpleFrame {
  return {
    progress: 0,
    phaseId: 'invocation',
    phaseLabel: 'Limitless',
    rootPos: [0, floatY, 0],
    rootRotY: 0,
    torsoRot: [-0.04, -0.08, 0.02],
    headRot: [0.02, 0.08, 0],
    rightShoulderRot: [-2.58, 0.22, 0.34],
    rightElbowRot: [-0.16, 0, -0.06],
    rightHandRot: [0.12, 0, 0],
    rightFingerSpread: 0.18,
    leftShoulderRot: [0.18, 0.08, 0.14],
    leftElbowRot: [-0.46, 0, 0],
    leftHandRot: [0, 0, -0.12],
    rightHipRot: [-0.04, -0.08, -0.05],
    rightKneeRotX: 0.08,
    leftHipRot: [0.06, 0.08, 0.05],
    leftKneeRotX: 0.04,
    bluePos: [0, 1.38, 0.34],
    blueOpacity: 0.36,
    blueScale: 0.42,
    redPos: [0, 1.38, 0.34],
    redOpacity: 0,
    redScale: 0,
    singularityPos: [0, 1.38, 0.34],
    singularityScale: 0,
    singularityOpacity: 0,
    purplePos: [0, 1.38, 0.34],
    purpleOpacity: 0,
    purpleScale: 0,
    bladeScale: 0,
    bladeOpacity: 0,
    scatterProgress: 0,
    scatterOpacity: 0,
    lightningIntensity: 0.25,
    flashIntensity: 0,
  };
}

function PoseAnimator({
  frameRef,
  pointerRef,
  isDraggingRef,
  invalidateRef,
  reducedMotion,
}: {
  frameRef: React.MutableRefObject<HollowPurpleFrame>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isDraggingRef: React.MutableRefObject<boolean>;
  invalidateRef: React.MutableRefObject<(() => void) | null>;
  reducedMotion: boolean;
}) {
  const { invalidate } = useThree();
  const smoothYawRef = useRef(0);
  const smoothPitchRef = useRef(0);

  invalidateRef.current = invalidate;

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const floatY = reducedMotion ? 0 : Math.sin(t * 1.45) * 0.032;

    // Responsive cursor-follow yaw & subtle pitch when hovering (pauses fighting while dragging OrbitControls)
    const targetYaw =
      reducedMotion || isDraggingRef.current ? smoothYawRef.current : pointerRef.current.x * 1.15;
    const targetPitch =
      reducedMotion || isDraggingRef.current ? smoothPitchRef.current : pointerRef.current.y * 0.12;

    smoothYawRef.current = THREE.MathUtils.damp(smoothYawRef.current, targetYaw, 6.2, dt);
    smoothPitchRef.current = THREE.MathUtils.damp(smoothPitchRef.current, targetPitch, 6.2, dt);

    const next = createHeavenEarthPoseFrame(floatY);
    next.rootRotY = smoothYawRef.current;
    next.torsoRot = [-0.04 - smoothPitchRef.current * 0.5, -0.06, 0.02];
    next.headRot = [0.04 - smoothPitchRef.current, 0.06, 0];
    frameRef.current = next;

    if (
      !reducedMotion &&
      (Math.abs(targetYaw - smoothYawRef.current) > 0.002 ||
        Math.abs(targetPitch - smoothPitchRef.current) > 0.002)
    ) {
      invalidate();
    }
  });

  return null;
}

function OrbitControlsBridge({
  enableDamping,
  isDraggingRef,
}: {
  enableDamping: boolean;
  isDraggingRef: React.MutableRefObject<boolean>;
}) {
  const { invalidate } = useThree();

  return (
    <OrbitControls
      makeDefault
      enableZoom={false}
      enablePan={false}
      enableDamping={enableDamping}
      dampingFactor={0.055}
      rotateSpeed={0.95}
      minPolarAngle={Math.PI * 0.26}
      maxPolarAngle={Math.PI * 0.62}
      target={[0, 0.08, 0]}
      onStart={() => {
        isDraggingRef.current = true;
      }}
      onEnd={() => {
        isDraggingRef.current = false;
      }}
      onChange={() => invalidate()}
    />
  );
}

export function SkillGojoOrbitCanvas({ active }: { active: boolean }) {
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const invalidateRef = useRef<(() => void) | null>(null);
  const frameRef = useRef<HollowPurpleFrame>(createHeavenEarthPoseFrame(0));
  const isMobile = useIsMobile(768);
  const reducedMotion = useReducedMotion();
  const webgl = useMemo(() => detectWebGLCapabilities(), []);

  if (!webgl.supported) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#070B14] text-xs text-[#8E9BB2]">
        Interactive 3D view requires WebGL support.
      </div>
    );
  }

  const frameloop = !active || reducedMotion || webgl.isSoftwareGl ? 'demand' : 'always';

  return (
    <div
      data-testid="tech-3d-orbit"
      className="relative h-full w-full cursor-grab active:cursor-grabbing select-none"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        invalidateRef.current?.();
      }}
      onPointerLeave={() => {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
        invalidateRef.current?.();
      }}
    >
      <Canvas
        shadows={!webgl.isSoftwareGl}
        dpr={webgl.isSoftwareGl ? 1 : isMobile ? [1, 1.5] : [1, 2]}
        frameloop={frameloop}
        camera={{
          position: [0, 0.28, isMobile ? 4.85 : 4.45],
          fov: isMobile ? 44 : 38,
          near: 0.1,
          far: 50,
        }}
        gl={{
          antialias: !webgl.isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: false,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (ev) => ev.preventDefault());
        }}
      >
        <SceneEnvironment
          isSoftwareGl={webgl.isSoftwareGl}
          active={active}
          reducedMotion={reducedMotion}
          fogDensity={0.04}
        />

        <hemisphereLight args={['#68BFFF', '#070B14', 0.62]} />
        <directionalLight
          position={[3.4, 4.6, 3.8]}
          intensity={0.92}
          color="#FFF7EE"
          castShadow={!webgl.isSoftwareGl}
        />
        <directionalLight position={[-3.6, 2.2, -3.2]} intensity={1.35} color="#A855F7" />
        <pointLight position={[0.4, 1.45, 0.8]} intensity={1.8} distance={4.5} color="#68BFFF" />

        <PoseAnimator
          frameRef={frameRef}
          pointerRef={pointerRef}
          isDraggingRef={isDraggingRef}
          invalidateRef={invalidateRef}
          reducedMotion={reducedMotion}
        />

        <OrbitControlsBridge
          enableDamping={!webgl.isSoftwareGl}
          isDraggingRef={isDraggingRef}
        />

        <GojoCharacter
          eyesRevealed={false}
          pointerRef={pointerRef}
          frameRef={frameRef}
          reducedMotion={reducedMotion}
        />

        <InfinityRings
          position={[0, 0.08, -1.15]}
          scale={isMobile ? 0.82 : 0.92}
          reducedMotion={reducedMotion}
        />

        <EnergyParticles
          count={isMobile ? 55 : 100}
          radius={3.8}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
