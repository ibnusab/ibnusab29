import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SceneEnvironment } from './SceneEnvironment';
import { GojoCharacter } from './GojoCharacter';
import { MurasakiEffects } from './MurasakiEffects';
import { InfinityRings } from './InfinityRings';
import { EnergyParticles } from './EnergyParticles';
import {
  computeHollowPurpleFrame,
  type HollowPurpleFrame,
  type HollowPurplePhaseId,
} from './hollowPurpleTimeline';
import { detectWebGLCapabilities } from './webglUtils';
import { useInViewport, useIsMobile, useReducedMotion } from '../../hooks/useViewport';

interface GojoSceneProps {
  eyesRevealed: boolean;
  replayNonce?: number;
  onPhaseChange?: (phase: { id: HollowPurplePhaseId; label: string }) => void;
}

function TimelineAndCameraRig({
  pointerRef,
  frameRef,
  replayNonce,
  onPhaseChange,
  isMobile,
  reducedMotion,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  frameRef: React.MutableRefObject<HollowPurpleFrame>;
  replayNonce: number;
  onPhaseChange?: (phase: { id: HollowPurplePhaseId; label: string }) => void;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const startTimeRef = useRef<number | null>(null);
  const lastNonceRef = useRef<number>(replayNonce);
  const lastPhaseRef = useRef<HollowPurplePhaseId>('invocation');

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const now = state.clock.elapsedTime;

    if (startTimeRef.current === null || lastNonceRef.current !== replayNonce) {
      startTimeRef.current = now;
      lastNonceRef.current = replayNonce;
    }

    const animTime = reducedMotion ? 2.1 : now - startTimeRef.current;
    const frame = computeHollowPurpleFrame(animTime);
    frameRef.current = frame;

    if (onPhaseChange && frame.phaseId !== lastPhaseRef.current) {
      lastPhaseRef.current = frame.phaseId;
      onPhaseChange({ id: frame.phaseId, label: frame.phaseLabel });
    }

    // Subtle cinematic camera framing + mouse parallax without fighting user motion
    const baseZ = isMobile ? 5.15 : 4.55;
    const baseY = isMobile ? 0.06 : 0.1;
    const lungePull = frame.phaseId === 'hollow_purple' ? -0.18 : 0;

    const targetX =
      (reducedMotion ? 0 : pointerRef.current.x * 0.36) +
      (frame.phaseId === 'hollow_purple' ? -0.18 : 0);
    const targetY = baseY + (reducedMotion ? 0 : pointerRef.current.y * 0.18);
    const targetZ = baseZ + lungePull;

    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 3.8, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 3.8, dt);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetZ, 3.2, dt);
    state.camera.lookAt(frame.phaseId === 'hollow_purple' ? -0.15 : 0, 0.04, 0);
  });

  return null;
}

function GojoSceneFallback({ eyesRevealed }: { eyesRevealed: boolean }) {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-[#68BFFF]/20 bg-[#0D1422]"
      aria-label="Stylized Gojo Hollow Purple graphic fallback"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(168,85,247,0.22),transparent_65%)]" />
      <svg viewBox="0 0 320 360" className="relative z-10 h-72 w-72" aria-hidden="true">
        <circle cx="72" cy="168" r="34" fill="#EF4444" fillOpacity="0.32" stroke="#FF4D6D" strokeOpacity="0.7" />
        <circle cx="248" cy="168" r="34" fill="#378BFF" fillOpacity="0.32" stroke="#68BFFF" strokeOpacity="0.7" />
        <circle cx="160" cy="175" r="118" fill="none" stroke="#A855F7" strokeOpacity="0.35" strokeWidth="1.5" />
        <path d="M98 310 C104 238, 128 214, 160 214 C192 214, 216 238, 222 310 Z" fill="#101726" stroke="#68BFFF" strokeOpacity="0.35" />
        <circle cx="160" cy="148" r="38" fill="#EFE0D4" />
        <path
          d="M116 144 L112 106 L134 118 L142 82 L160 108 L178 80 L186 116 L208 104 L204 144 C192 126, 128 126, 116 144 Z"
          fill="#EAF5FF"
        />
        {eyesRevealed ? (
          <>
            <circle cx="145" cy="148" r="5" fill="#68BFFF" />
            <circle cx="175" cy="148" r="5" fill="#68BFFF" />
          </>
        ) : (
          <rect x="122" y="138" width="76" height="20" rx="4" fill="#090D16" />
        )}
      </svg>
    </div>
  );
}

export function GojoScene({
  eyesRevealed,
  replayNonce = 0,
  onPhaseChange,
}: GojoSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const frameRef = useRef<HollowPurpleFrame>(computeHollowPurpleFrame(0));
  const inViewport = useInViewport(containerRef, '150px');
  const isMobile = useIsMobile(768);
  const reducedMotion = useReducedMotion();
  const webgl = useMemo(() => detectWebGLCapabilities(), []);

  if (!webgl.supported) {
    return <GojoSceneFallback eyesRevealed={eyesRevealed} />;
  }

  const frameloop = !inViewport || reducedMotion || webgl.isSoftwareGl ? 'demand' : 'always';

  return (
    <div
      ref={containerRef}
      data-testid="hero-3d-canvas"
      className="relative h-full w-full select-none"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      }}
      onPointerLeave={() => {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }}
    >
      <Canvas
        shadows={!webgl.isSoftwareGl}
        dpr={webgl.isSoftwareGl ? 1 : isMobile ? [1, 1.5] : [1, 2]}
        frameloop={frameloop}
        camera={{
          position: [0, isMobile ? 0.06 : 0.1, isMobile ? 5.15 : 4.55],
          fov: isMobile ? 45 : 38,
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
          active={inViewport}
          reducedMotion={reducedMotion}
          fogDensity={0.04}
        />

        {/* Balanced 3-Point Studio Lighting Rig */}
        <hemisphereLight args={['#68BFFF', '#070B14', 0.56]} />
        <directionalLight
          position={[3.2, 4.5, 3.6]}
          intensity={0.84}
          color="#FFF7EE"
          castShadow={!webgl.isSoftwareGl}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
          shadow-camera-left={-3}
          shadow-camera-right={3}
          shadow-camera-top={3}
          shadow-camera-bottom={-3}
        />
        <directionalLight position={[-3.8, 2.2, -3.2]} intensity={1.4} color="#A855F7" />

        <TimelineAndCameraRig
          pointerRef={pointerRef}
          frameRef={frameRef}
          replayNonce={replayNonce}
          onPhaseChange={onPhaseChange}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />

        <GojoCharacter
          eyesRevealed={eyesRevealed}
          pointerRef={pointerRef}
          frameRef={frameRef}
          reducedMotion={reducedMotion}
        />

        <MurasakiEffects
          frameRef={frameRef}
          isSoftwareGl={webgl.isSoftwareGl}
          reducedMotion={reducedMotion}
        />

        <InfinityRings
          position={[0, 0.04, -1.25]}
          scale={isMobile ? 0.86 : 0.98}
          reducedMotion={reducedMotion}
        />

        <EnergyParticles
          count={isMobile ? 75 : 150}
          radius={4.1}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
