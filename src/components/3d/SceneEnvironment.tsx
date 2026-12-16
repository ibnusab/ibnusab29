import { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { scheduleAfterDraw } from './webglUtils';

interface SceneEnvironmentProps {
  isSoftwareGl: boolean;
  active: boolean;
  reducedMotion: boolean;
  fogDensity?: number;
}

export function SceneEnvironment({
  isSoftwareGl,
  active,
  reducedMotion,
  fogDensity = 0.045,
}: SceneEnvironmentProps) {
  const { gl, scene, camera, invalidate } = useThree();
  const timerIdsRef = useRef<number[]>([]);

  // Configure renderer tone mapping, color space, and studio RoomEnvironment once
  useEffect(() => {
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.1;
    gl.shadowMap.enabled = !isSoftwareGl;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;

    scene.background = new THREE.Color('#070B14');
    scene.fog = new THREE.FogExp2('#070B14', fogDensity);

    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    if (!isSoftwareGl) {
      gl.compile(scene, camera);
    }

    // Initial render trigger
    invalidate();

    return () => {
      envTex.dispose();
    };
  }, [gl, scene, camera, isSoftwareGl, fogDensity, invalidate]);

  // Software-WebGL demand pacer using fenceSync + 80ms cooldown
  useEffect(() => {
    if (!isSoftwareGl || !active || reducedMotion) return;

    let cancelled = false;
    const registerTimer = (id: number) => {
      timerIdsRef.current.push(id);
    };

    const step = () => {
      if (cancelled) return;
      invalidate();
      scheduleAfterDraw(gl, step, registerTimer);
    };

    const initialId = window.setTimeout(() => {
      if (!cancelled) step();
    }, 60);
    registerTimer(initialId);

    return () => {
      cancelled = true;
      for (const id of timerIdsRef.current) {
        window.clearTimeout(id);
      }
      timerIdsRef.current = [];
    };
  }, [gl, isSoftwareGl, active, reducedMotion, invalidate]);

  // Ensure scene renders at least once when active changes or reducedMotion toggles
  useFrame(() => {
    // R3F automatically invokes render when frameloop is 'always' or invalidate() fires
  });

  return null;
}
