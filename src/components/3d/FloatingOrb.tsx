import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SceneEnvironment } from './SceneEnvironment';
import { detectWebGLCapabilities } from './webglUtils';
import { useInViewport, useIsMobile, useReducedMotion } from '../../hooks/useViewport';

function OrbCore({
  isSoftwareGl,
  reducedMotion,
}: {
  isSoftwareGl: boolean;
  reducedMotion: boolean;
}) {
  const outerRef = useRef<THREE.Mesh>(null);
  const latticeRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, rawDelta) => {
    if (reducedMotion) return;
    const dt = Math.min(rawDelta, 0.05);
    if (latticeRef.current) {
      latticeRef.current.rotation.y += dt * 0.45;
      latticeRef.current.rotation.x += dt * 0.25;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= dt * 0.5;
    }
    if (outerRef.current) {
      outerRef.current.rotation.y -= dt * 0.15;
    }
  });

  return (
    <group>
      {/* Inner glowing Limitless core */}
      <mesh>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshStandardMaterial
          color="#EAF5FF"
          emissive="#68BFFF"
          emissiveIntensity={1.6}
          roughness={0.15}
        />
      </mesh>

      {/* Geometric icosahedral lattice */}
      <mesh ref={latticeRef}>
        <icosahedronGeometry args={[0.78, 1]} />
        <meshStandardMaterial
          color="#68BFFF"
          emissive="#378BFF"
          emissiveIntensity={0.8}
          wireframe
          roughness={0.25}
        />
      </mesh>

      {/* Outer translucent glass sphere */}
      <mesh ref={outerRef}>
        <sphereGeometry args={[1.05, 32, 32]} />
        <meshPhysicalMaterial
          color="#378BFF"
          transparent
          opacity={isSoftwareGl ? 0.22 : 0.28}
          roughness={0.08}
          metalness={0.1}
          clearcoat={1}
          ior={1.55}
          depthWrite={false}
        />
      </mesh>

      {/* Tilted orbital ring */}
      <mesh ref={ringRef} rotation={[Math.PI * 0.35, 0.3, 0]}>
        <torusGeometry args={[1.45, 0.015, 16, 72]} />
        <meshStandardMaterial
          color="#EAF5FF"
          emissive="#68BFFF"
          emissiveIntensity={1.2}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

export function FloatingOrb() {
  const containerRef = useRef<HTMLDivElement>(null);
  const inViewport = useInViewport(containerRef, '120px');
  const isMobile = useIsMobile(768);
  const reducedMotion = useReducedMotion();
  const webgl = useMemo(() => detectWebGLCapabilities(), []);

  if (!webgl.supported) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-2xl border border-[#68BFFF]/15 bg-[#0D1422]">
        <div className="h-32 w-32 rounded-full bg-[radial-gradient(circle_at_35%_35%,#EAF5FF_0%,#68BFFF_40%,#0D1422_85%)] shadow-[0_0_50px_rgba(104,191,255,0.28)]" />
      </div>
    );
  }

  return (
    <div ref={containerRef} data-testid="about-orb-canvas" className="h-full w-full">
      <Canvas
        dpr={webgl.isSoftwareGl ? 1 : isMobile ? [1, 1.5] : [1, 2]}
        frameloop={!inViewport || reducedMotion || webgl.isSoftwareGl ? 'demand' : 'always'}
        camera={{ position: [0, 0, 3.8], fov: 40 }}
        gl={{ antialias: !webgl.isSoftwareGl, powerPreference: 'high-performance' }}
      >
        <SceneEnvironment
          isSoftwareGl={webgl.isSoftwareGl}
          active={inViewport}
          reducedMotion={reducedMotion}
          fogDensity={0.05}
        />
        <hemisphereLight args={['#68BFFF', '#070B14', 0.8]} />
        <directionalLight position={[3, 4, 3]} intensity={1.4} color="#EAF5FF" />
        <OrbCore isSoftwareGl={webgl.isSoftwareGl} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
