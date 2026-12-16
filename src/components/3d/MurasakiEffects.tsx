import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { HollowPurpleFrame } from './hollowPurpleTimeline';

interface MurasakiEffectsProps {
  frameRef: React.MutableRefObject<HollowPurpleFrame>;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
}

const SPHERE_VERT = `
  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vNormalDir = normalize(normalMatrix * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SPHERE_FRAG = `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uSwirlSpeed;
  uniform float uDarkCore;
  uniform vec3 uColorCore;
  uniform vec3 uColorMid;
  uniform vec3 uColorRim;

  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying vec3 vWorldPos;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise2(p);
      p = p * 2.08 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float ndotv = abs(dot(normalize(vNormalDir), viewDir));
    float fresnel = pow(1.0 - clamp(ndotv, 0.0, 1.0), 2.1);

    // Swirling anime plasma coordinates
    vec2 uvCentered = vUv - 0.5;
    float angle = atan(uvCentered.y, uvCentered.x);
    float rad = length(uvCentered);
    vec2 swirlUv = vec2(
      vUv.x * 4.2 + sin(angle * 2.0 + uTime * uSwirlSpeed) * 0.45,
      vUv.y * 4.2 - uTime * uSwirlSpeed * 0.8 + rad * 2.5
    );
    float plasma = fbm(swirlUv);
    float streaks = smoothstep(0.28, 0.78, plasma);

    vec3 baseCol = mix(uColorMid * (1.0 - uDarkCore * 0.85), uColorCore, streaks);
    vec3 finalCol = mix(baseCol, uColorRim, fresnel * 0.92);
    finalCol += uColorRim * pow(ndotv, 4.0) * (1.0 - uDarkCore) * 0.75;

    float alpha = clamp((0.68 + fresnel * 0.32) * uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(finalCol, alpha);
  }
`;

function createCursedSphereShader(
  coreHex: string,
  midHex: string,
  rimHex: string,
  swirlSpeed: number,
  darkCore = 0,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uSwirlSpeed: { value: swirlSpeed },
      uDarkCore: { value: darkCore },
      uColorCore: { value: new THREE.Color(coreHex) },
      uColorMid: { value: new THREE.Color(midHex) },
      uColorRim: { value: new THREE.Color(rimHex) },
    },
    vertexShader: SPHERE_VERT,
    fragmentShader: SPHERE_FRAG,
    transparent: true,
    depthWrite: false,
    blending: darkCore > 0.5 ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
}

function createEnergyBandGeometry(radius: number, bandHeight: number): THREE.CylinderGeometry {
  const geo = new THREE.CylinderGeometry(radius, radius * 0.96, bandHeight, 36, 1, true);
  return geo;
}

function createSpiralBladeGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0.28, 0.04);
  shape.quadraticCurveTo(0.82, 0.48, 1.48, 0.16);
  shape.quadraticCurveTo(0.86, 0.28, 0.28, -0.02);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.015,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

function createLightningBoltGeometry(seed: number): THREE.TubeGeometry {
  const segments = 9;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = (t - 0.5) * 1.15;
    const jitterY =
      i === 0 || i === segments
        ? 0
        : Math.sin(i * 4.7 + seed * 11.3) * 0.16;
    const jitterZ =
      i === 0 || i === segments
        ? 0
        : Math.cos(i * 6.1 + seed * 7.9) * 0.14;
    pts.push(new THREE.Vector3(x, jitterY, jitterZ));
  }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.08);
  return new THREE.TubeGeometry(curve, 18, 0.0065, 5, false);
}

const SCATTER_COUNT = 18;
const _scatterObj = new THREE.Object3D();

export function MurasakiEffects({
  frameRef,
  isSoftwareGl,
  reducedMotion,
}: MurasakiEffectsProps) {
  const blueGroupRef = useRef<THREE.Group>(null);
  const blueRibbonRef = useRef<THREE.Group>(null);
  const blueLightRef = useRef<THREE.PointLight>(null);

  const redGroupRef = useRef<THREE.Group>(null);
  const redRibbonRef = useRef<THREE.Group>(null);
  const redLightRef = useRef<THREE.PointLight>(null);

  const singGroupRef = useRef<THREE.Group>(null);
  const purpleGroupRef = useRef<THREE.Group>(null);
  const bladesGroupRef = useRef<THREE.Group>(null);
  const scatterMeshRef = useRef<THREE.InstancedMesh>(null);
  const lightningGroupRef = useRef<THREE.Group>(null);
  const flashSphereRef = useRef<THREE.Mesh>(null);

  const materials = useMemo(() => {
    const blueMat = createCursedSphereShader('#68BFFF', '#0C2D59', '#EAF5FF', 1.9, 0.15);
    const redMat = createCursedSphereShader('#FF3B5C', '#4A0818', '#FF99AD', -2.1, 0.15);
    const singMat = createCursedSphereShader('#240B3B', '#05020A', '#A855F7', 3.2, 0.92);
    const purpleMat = createCursedSphereShader('#F3E8FF', '#6B21A8', '#C084FC', 2.8, 0.05);

    const blueRibbonMat = new THREE.MeshBasicMaterial({
      color: '#378BFF',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const redRibbonMat = new THREE.MeshBasicMaterial({
      color: '#EF4444',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bladeMat = new THREE.MeshBasicMaterial({
      color: '#C084FC',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scatterMat = new THREE.MeshBasicMaterial({
      color: '#D8B4FE',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lightningMat = new THREE.MeshBasicMaterial({
      color: '#E9D5FF',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flashMat = new THREE.MeshBasicMaterial({
      color: '#F5ECFF',
      transparent: true,
      opacity: 0,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    return {
      blueMat,
      redMat,
      singMat,
      purpleMat,
      blueRibbonMat,
      redRibbonMat,
      bladeMat,
      scatterMat,
      lightningMat,
      flashMat,
    };
  }, []);

  const geometries = useMemo(() => {
    const sphereGeo = new THREE.SphereGeometry(0.46, 28, 28);
    const blueRibbonGeo = createEnergyBandGeometry(0.62, 0.14);
    const redRibbonGeo = createEnergyBandGeometry(0.62, 0.14);
    const bladeGeo = createSpiralBladeGeometry();
    const scatterGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const bolts = [
      createLightningBoltGeometry(1),
      createLightningBoltGeometry(2),
      createLightningBoltGeometry(3),
      createLightningBoltGeometry(4),
    ];
    return { sphereGeo, blueRibbonGeo, redRibbonGeo, bladeGeo, scatterGeo, bolts };
  }, []);

  const scatterDirs = useMemo(() => {
    return Array.from({ length: SCATTER_COUNT }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / SCATTER_COUNT);
      const theta = i * 2.39996323;
      return {
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.cos(phi) * 0.85,
        z: Math.sin(phi) * Math.sin(theta),
        speed: 0.75 + (i % 4) * 0.22,
      };
    });
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
      geometries.sphereGeo.dispose();
      geometries.blueRibbonGeo.dispose();
      geometries.redRibbonGeo.dispose();
      geometries.bladeGeo.dispose();
      geometries.scatterGeo.dispose();
      geometries.bolts.forEach((b) => b.dispose());
    };
  }, [materials, geometries]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const f = frameRef.current;

    // Update shader time uniforms
    materials.blueMat.uniforms.uTime.value = t;
    materials.blueMat.uniforms.uOpacity.value = f.blueOpacity;
    materials.redMat.uniforms.uTime.value = t;
    materials.redMat.uniforms.uOpacity.value = f.redOpacity;
    materials.singMat.uniforms.uTime.value = t;
    materials.singMat.uniforms.uOpacity.value = f.singularityOpacity;
    materials.purpleMat.uniforms.uTime.value = t;
    materials.purpleMat.uniforms.uOpacity.value = f.purpleOpacity;

    // BLUE ORB
    if (blueGroupRef.current) {
      blueGroupRef.current.visible = f.blueOpacity > 0.01;
      blueGroupRef.current.position.set(f.bluePos[0], f.bluePos[1], f.bluePos[2]);
      blueGroupRef.current.scale.setScalar(f.blueScale);
      materials.blueRibbonMat.opacity = f.blueOpacity * 0.24;
      if (blueRibbonRef.current && !reducedMotion) {
        blueRibbonRef.current.rotation.y += dt * 2.4;
      }
    }

    // RED ORB
    if (redGroupRef.current) {
      redGroupRef.current.visible = f.redOpacity > 0.01;
      redGroupRef.current.position.set(f.redPos[0], f.redPos[1], f.redPos[2]);
      redGroupRef.current.scale.setScalar(f.redScale);
      materials.redRibbonMat.opacity = f.redOpacity * 0.24;
      if (redRibbonRef.current && !reducedMotion) {
        redRibbonRef.current.rotation.y -= dt * 2.6;
      }
    }

    // SINGULARITY CORE
    if (singGroupRef.current) {
      singGroupRef.current.visible = f.singularityOpacity > 0.01;
      singGroupRef.current.position.set(
        f.singularityPos[0],
        f.singularityPos[1],
        f.singularityPos[2],
      );
      singGroupRef.current.scale.setScalar(f.singularityScale);
    }

    // HOLLOW PURPLE (MURASAKI) ORB + 4 SPIRAL VORTEX BLADES
    if (purpleGroupRef.current) {
      purpleGroupRef.current.visible = f.purpleOpacity > 0.01;
      purpleGroupRef.current.position.set(f.purplePos[0], f.purplePos[1], f.purplePos[2]);
      purpleGroupRef.current.scale.setScalar(f.purpleScale);
    }
    if (bladesGroupRef.current) {
      bladesGroupRef.current.visible = f.bladeOpacity > 0.01;
      bladesGroupRef.current.position.set(f.purplePos[0], f.purplePos[1], f.purplePos[2]);
      bladesGroupRef.current.scale.setScalar(f.bladeScale);
      materials.bladeMat.opacity = f.bladeOpacity * 0.42;
      if (!reducedMotion) {
        bladesGroupRef.current.rotation.z -= dt * 3.8;
      }
    }

    // SCATTERING PURPLE BURST ORBS (InstancedMesh, zero allocations)
    if (scatterMeshRef.current) {
      scatterMeshRef.current.visible = f.scatterOpacity > 0.01;
      materials.scatterMat.opacity = f.scatterOpacity * 0.85;
      if (scatterMeshRef.current.visible) {
        const travel = 0.25 + f.scatterProgress * 2.15;
        for (let i = 0; i < SCATTER_COUNT; i++) {
          const d = scatterDirs[i];
          const r = travel * d.speed;
          _scatterObj.position.set(
            f.purplePos[0] + d.x * r,
            f.purplePos[1] + d.y * r,
            f.purplePos[2] + d.z * r,
          );
          const s = (1 - f.scatterProgress * 0.55) * (0.65 + (i % 3) * 0.25);
          _scatterObj.scale.setScalar(s);
          _scatterObj.updateMatrix();
          scatterMeshRef.current.setMatrixAt(i, _scatterObj.matrix);
        }
        scatterMeshRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // CRACKLING PURPLE LIGHTNING
    if (lightningGroupRef.current) {
      lightningGroupRef.current.visible = f.lightningIntensity > 0.02;
      materials.lightningMat.opacity =
        f.lightningIntensity * (0.65 + 0.35 * Math.abs(Math.sin(t * 28)));
      if (lightningGroupRef.current.visible) {
        const anchor = f.purpleOpacity > 0.2 ? f.purplePos : f.singularityPos;
        lightningGroupRef.current.position.set(anchor[0], anchor[1], anchor[2]);
        if (!reducedMotion) {
          lightningGroupRef.current.rotation.z = (Math.floor(t * 18) * 1.15) % (Math.PI * 2);
          lightningGroupRef.current.rotation.y = (Math.floor(t * 14) * 0.85) % (Math.PI * 2);
        }
      }
    }

    // DYNAMIC COLORED LIGHTING (capped at 2 lights for performance)
    if (blueLightRef.current) {
      if (f.purpleOpacity > f.blueOpacity) {
        blueLightRef.current.color.set('#C084FC');
        blueLightRef.current.position.set(f.purplePos[0], f.purplePos[1], f.purplePos[2] + 0.2);
        blueLightRef.current.intensity = f.purpleOpacity * (isSoftwareGl ? 2.4 : 3.2);
      } else {
        blueLightRef.current.color.set('#378BFF');
        blueLightRef.current.position.set(f.bluePos[0], f.bluePos[1], f.bluePos[2] + 0.2);
        blueLightRef.current.intensity = f.blueOpacity * 2.2;
      }
    }
    if (redLightRef.current) {
      redLightRef.current.position.set(f.redPos[0], f.redPos[1], f.redPos[2] + 0.2);
      redLightRef.current.intensity = f.redOpacity * 2.2;
    }

    // FINAL CLIMAX FLASH PULSE inside scene
    if (flashSphereRef.current) {
      flashSphereRef.current.visible = f.flashIntensity > 0.01;
      materials.flashMat.opacity = f.flashIntensity * 0.55;
    }
  });

  return (
    <group>
      {/* Dynamic Colored Technique Lights */}
      <pointLight ref={blueLightRef} color="#378BFF" intensity={0} distance={6} decay={2} />
      <pointLight ref={redLightRef} color="#FF2A55" intensity={0} distance={6} decay={2} />

      {/* Cursed Technique Lapse: BLUE */}
      <group ref={blueGroupRef} visible={false}>
        <mesh geometry={geometries.sphereGeo} material={materials.blueMat} />
        <group ref={blueRibbonRef}>
          <mesh geometry={geometries.blueRibbonGeo} material={materials.blueRibbonMat} position={[0, 0.14, 0]} rotation={[0.08, 0, 0.06]} />
          <mesh
            geometry={geometries.blueRibbonGeo}
            material={materials.blueRibbonMat}
            position={[0, -0.14, 0]}
            rotation={[-0.08, 1.2, -0.06]}
          />
        </group>
      </group>

      {/* Cursed Technique Reversal: RED */}
      <group ref={redGroupRef} visible={false}>
        <mesh geometry={geometries.sphereGeo} material={materials.redMat} />
        <group ref={redRibbonRef}>
          <mesh geometry={geometries.redRibbonGeo} material={materials.redRibbonMat} position={[0, 0.14, 0]} rotation={[-0.08, 0, -0.06]} />
          <mesh
            geometry={geometries.redRibbonGeo}
            material={materials.redRibbonMat}
            position={[0, -0.14, 0]}
            rotation={[0.08, -1.2, 0.06]}
          />
        </group>
      </group>

      {/* Finger-Snap / Collision Dark Singularity */}
      <group ref={singGroupRef} visible={false}>
        <mesh geometry={geometries.sphereGeo} material={materials.singMat} />
      </group>

      {/* Hollow Purple (Murasaki) Core Sphere */}
      <group ref={purpleGroupRef} visible={false}>
        <mesh geometry={geometries.sphereGeo} material={materials.purpleMat} />
      </group>

      {/* 4 Sweeping Purple Spiral Vortex Blades */}
      <group ref={bladesGroupRef} visible={false}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI) / 2]}>
            <mesh
              geometry={geometries.bladeGeo}
              material={materials.bladeMat}
              position={[0.58, 0.14, 0]}
            />
          </group>
        ))}
      </group>

      {/* Outward Scattering Purple Orbs (0:15 burst) */}
      <instancedMesh
        ref={scatterMeshRef}
        args={[geometries.scatterGeo, materials.scatterMat, SCATTER_COUNT]}
        visible={false}
        frustumCulled={false}
      />

      {/* Crackling Purple Lightning Arcs */}
      <group ref={lightningGroupRef} visible={false}>
        {geometries.bolts.map((boltGeo, idx) => (
          <mesh
            key={idx}
            geometry={boltGeo}
            material={materials.lightningMat}
            rotation={[idx * 0.85, idx * 1.1, idx * 0.65]}
          />
        ))}
      </group>

      {/* Climax Violet-White Pulse Enclosure */}
      <mesh ref={flashSphereRef} visible={false}>
        <sphereGeometry args={[7, 16, 16]} />
        <primitive object={materials.flashMat} attach="material" />
      </mesh>
    </group>
  );
}
