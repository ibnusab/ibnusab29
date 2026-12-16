import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SceneEnvironment } from './SceneEnvironment';
import { InfinityRings } from './InfinityRings';
import { EnergyParticles } from './EnergyParticles';
import { detectWebGLCapabilities } from './webglUtils';
import { useInViewport, useIsMobile, useReducedMotion } from '../../hooks/useViewport';

function DomainCoreSphere({
  isSoftwareGl,
  reducedMotion,
}: {
  isSoftwareGl: boolean;
  reducedMotion: boolean;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const shellRef = useRef<THREE.Mesh>(null);

  useFrame((state, rawDelta) => {
    if (reducedMotion) return;
    const dt = Math.min(rawDelta, 0.05);
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.18;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.03;
      coreRef.current.scale.setScalar(pulse);
    }
    if (shellRef.current) {
      shellRef.current.rotation.x -= dt * 0.12;
      shellRef.current.rotation.y += dt * 0.16;
    }
  });

  return (
    <group>
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.92, 36, 36]} />
        <meshStandardMaterial
          color="#0D1422"
          emissive="#378BFF"
          emissiveIntensity={1.15}
          metalness={0.6}
          roughness={0.22}
        />
      </mesh>
      <mesh ref={shellRef}>
        <icosahedronGeometry args={[1.28, 2]} />
        <meshPhysicalMaterial
          color="#68BFFF"
          wireframe
          transparent
          opacity={isSoftwareGl ? 0.25 : 0.35}
          roughness={0.15}
        />
      </mesh>
    </group>
  );
}

export function DomainSphereScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const inViewport = useInViewport(containerRef, '150px');
  const isMobile = useIsMobile(768);
  const reducedMotion = useReducedMotion();
  const webgl = useMemo(() => detectWebGLCapabilities(), []);

  if (!webgl.supported) {
    return (
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(55,139,255,0.22),transparent_60%)]" />
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="contact-sphere-canvas"
      className="pointer-events-none absolute inset-0"
    >
      <Canvas
        dpr={webgl.isSoftwareGl ? 1 : isMobile ? [1, 1.5] : [1, 2]}
        frameloop={!inViewport || reducedMotion || webgl.isSoftwareGl ? 'demand' : 'always'}
        camera={{ position: [0, 0, 5.4], fov: 42 }}
        gl={{ antialias: !webgl.isSoftwareGl, powerPreference: 'high-performance' }}
      >
        <SceneEnvironment
          isSoftwareGl={webgl.isSoftwareGl}
          active={inViewport}
          reducedMotion={reducedMotion}
          fogDensity={0.04}
        />
        <hemisphereLight args={['#68BFFF', '#070B14', 0.7]} />
        <directionalLight position={[4, 4, 4]} intensity={1.3} color="#EAF5FF" />
        <pointLight position={[0, 0, 2]} intensity={1.6} color="#68BFFF" distance={9} />

        <DomainCoreSphere isSoftwareGl={webgl.isSoftwareGl} reducedMotion={reducedMotion} />
        <InfinityRings scale={1.15} reducedMotion={reducedMotion} speedMultiplier={0.75} />
        <EnergyParticles
          count={isMobile ? 60 : 120}
          radius={4.5}
          reducedMotion={reducedMotion}
          speed={0.05}
        />
      </Canvas>
    </div>
  );
}
