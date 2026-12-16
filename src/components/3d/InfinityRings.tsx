import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface InfinityRingsProps {
  scale?: number;
  position?: [number, number, number];
  reducedMotion?: boolean;
  speedMultiplier?: number;
}

export function InfinityRings({
  scale = 1,
  position = [0, 0, 0],
  reducedMotion = false,
  speedMultiplier = 1,
}: InfinityRingsProps) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const middleRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((_, rawDelta) => {
    if (reducedMotion) return;
    const dt = Math.min(rawDelta, 0.05) * speedMultiplier;

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * 0.22;
      outerRingRef.current.rotation.x += dt * 0.06;
    }
    if (middleRingRef.current) {
      middleRingRef.current.rotation.z -= dt * 0.34;
      middleRingRef.current.rotation.y += dt * 0.14;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x -= dt * 0.28;
      innerRingRef.current.rotation.z += dt * 0.19;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Outer anodized titanium ring */}
      <mesh ref={outerRingRef} rotation={[Math.PI * 0.36, 0.25, 0]}>
        <torusGeometry args={[2.15, 0.018, 16, 96]} />
        <meshStandardMaterial
          color="#1D2A42"
          metalness={0.9}
          roughness={0.22}
          emissive="#378BFF"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Middle luminous Infinity blue ring */}
      <mesh ref={middleRingRef} rotation={[-Math.PI * 0.28, -0.4, 0.3]}>
        <torusGeometry args={[1.72, 0.012, 16, 96]} />
        <meshStandardMaterial
          color="#68BFFF"
          metalness={0.4}
          roughness={0.2}
          emissive="#68BFFF"
          emissiveIntensity={1.25}
        />
      </mesh>

      {/* Inner delicate ice-white ring */}
      <mesh ref={innerRingRef} rotation={[Math.PI * 0.48, 0.1, -0.5]}>
        <torusGeometry args={[1.34, 0.009, 12, 84]} />
        <meshStandardMaterial
          color="#EAF5FF"
          metalness={0.6}
          roughness={0.18}
          emissive="#378BFF"
          emissiveIntensity={0.85}
        />
      </mesh>
    </group>
  );
}
