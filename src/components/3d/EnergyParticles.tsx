import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EnergyParticlesProps {
  count?: number;
  radius?: number;
  reducedMotion?: boolean;
  speed?: number;
}

function createParticleSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(234, 245, 255, 1)');
    grad.addColorStop(0.35, 'rgba(104, 191, 255, 0.85)');
    grad.addColorStop(0.75, 'rgba(55, 139, 255, 0.2)');
    grad.addColorStop(1, 'rgba(7, 11, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function EnergyParticles({
  count = 160,
  radius = 4.2,
  reducedMotion = false,
  speed = 0.08,
}: EnergyParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const spriteTex = useMemo(() => createParticleSpriteTexture(), []);

  const { geometry, speeds } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const vel = new Float32Array(count);

    const iceColor = new THREE.Color('#EAF5FF');
    const blueColor = new THREE.Color('#68BFFF');
    const deepBlue = new THREE.Color('#378BFF');
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution using golden angle + sine hashing
      const t = (i + 0.5) / count;
      const theta = i * 2.39996323;
      const phi = Math.acos(1 - 2 * t);
      const r = radius * (0.45 + 0.55 * ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) * 0.5);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.82;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const mixVal = (i % 3) / 2;
      tmp.copy(mixVal < 0.4 ? iceColor : mixVal < 0.8 ? blueColor : deepBlue);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;

      vel[i] = 0.6 + (i % 5) * 0.15;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { geometry: geo, speeds: vel };
  }, [count, radius]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      spriteTex.dispose();
    };
  }, [geometry, spriteTex]);

  useFrame((state, rawDelta) => {
    if (reducedMotion || !pointsRef.current) return;
    const dt = Math.min(rawDelta, 0.05);
    pointsRef.current.rotation.y += dt * speed;
    pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.08 * speeds[0];
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={0.09}
        map={spriteTex}
        vertexColors
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}
