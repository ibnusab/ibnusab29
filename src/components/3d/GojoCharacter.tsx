import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { HollowPurpleFrame } from './hollowPurpleTimeline';

interface GojoCharacterProps {
  eyesRevealed: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  frameRef: React.MutableRefObject<HollowPurpleFrame>;
  reducedMotion: boolean;
}

interface HairLockSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  radiusTop: number;
  radiusBottom: number;
  height: number;
  highlight?: boolean;
}

// Layered anime hair locks: full swept crown, forehead bangs framing the Six Eyes, and back volume
const HAIR_LOCKS: HairLockSpec[] = [
  // Crown spikes
  { pos: [0, 0.35, 0.02], rot: [0.04, 0, 0.03], radiusTop: 0.005, radiusBottom: 0.1, height: 0.42, highlight: true },
  { pos: [-0.09, 0.34, 0.05], rot: [0.14, 0.08, 0.28], radiusTop: 0.005, radiusBottom: 0.095, height: 0.4, highlight: true },
  { pos: [0.1, 0.34, 0.04], rot: [0.12, -0.08, -0.26], radiusTop: 0.005, radiusBottom: 0.095, height: 0.41, highlight: true },
  { pos: [-0.2, 0.28, 0.01], rot: [0.02, 0.1, 0.56], radiusTop: 0.005, radiusBottom: 0.09, height: 0.37 },
  { pos: [0.2, 0.28, 0.01], rot: [0.02, -0.1, -0.56], radiusTop: 0.005, radiusBottom: 0.09, height: 0.37 },
  // Swept-forward Gojo bangs framing the brow & eyes
  { pos: [-0.01, 0.21, 0.205], rot: [0.95, 0.04, 0.08], radiusTop: 0.004, radiusBottom: 0.072, height: 0.28, highlight: true },
  { pos: [-0.07, 0.22, 0.20], rot: [0.85, 0.1, 0.22], radiusTop: 0.004, radiusBottom: 0.068, height: 0.28, highlight: true },
  { pos: [0.07, 0.22, 0.20], rot: [0.85, -0.1, -0.22], radiusTop: 0.004, radiusBottom: 0.068, height: 0.28, highlight: true },
  { pos: [-0.14, 0.2, 0.175], rot: [0.68, 0.18, 0.44], radiusTop: 0.004, radiusBottom: 0.068, height: 0.29 },
  { pos: [0.15, 0.2, 0.175], rot: [0.68, -0.18, -0.44], radiusTop: 0.004, radiusBottom: 0.068, height: 0.29 },
  // Side temple locks
  { pos: [-0.24, 0.14, 0.06], rot: [0.14, 0.2, 0.85], radiusTop: 0.005, radiusBottom: 0.072, height: 0.3 },
  { pos: [0.24, 0.14, 0.06], rot: [0.14, -0.2, -0.85], radiusTop: 0.005, radiusBottom: 0.072, height: 0.3 },
  { pos: [-0.24, 0.03, -0.05], rot: [-0.18, 0, 1.02], radiusTop: 0.005, radiusBottom: 0.068, height: 0.28 },
  { pos: [0.24, 0.03, -0.05], rot: [-0.18, 0, -1.02], radiusTop: 0.005, radiusBottom: 0.068, height: 0.28 },
  // Back crown & nape locks
  { pos: [0, 0.27, -0.16], rot: [-0.58, 0, 0], radiusTop: 0.005, radiusBottom: 0.1, height: 0.38 },
  { pos: [-0.13, 0.21, -0.17], rot: [-0.62, 0, 0.34], radiusTop: 0.005, radiusBottom: 0.088, height: 0.34 },
  { pos: [0.13, 0.21, -0.17], rot: [-0.62, 0, -0.34], radiusTop: 0.005, radiusBottom: 0.088, height: 0.34 },
  { pos: [-0.15, 0.08, -0.22], rot: [-1.02, 0, 0.38], radiusTop: 0.005, radiusBottom: 0.08, height: 0.3 },
  { pos: [0.15, 0.08, -0.22], rot: [-1.02, 0, -0.38], radiusTop: 0.005, radiusBottom: 0.08, height: 0.3 },
  { pos: [0, 0.1, -0.23], rot: [-1.1, 0, 0], radiusTop: 0.005, radiusBottom: 0.09, height: 0.32 },
];

export function GojoCharacter({
  eyesRevealed,
  pointerRef,
  frameRef,
  reducedMotion,
}: GojoCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const blindfoldRef = useRef<THREE.Group>(null);

  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);
  const rightHandRef = useRef<THREE.Group>(null);
  const rightFingersRef = useRef<THREE.Group>(null);

  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);
  const leftHandRef = useRef<THREE.Group>(null);

  const rightHipRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);
  const leftHipRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);

  // Tailored Jujutsu Sorcerer jacket silhouette: athletic shoulders, slim waist, mid-thigh coat skirt
  const jacketGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, -0.78),
      new THREE.Vector2(0.32, -0.76),
      new THREE.Vector2(0.28, -0.52),
      new THREE.Vector2(0.23, -0.24), // slim tailored waist
      new THREE.Vector2(0.27, 0.02),  // chest
      new THREE.Vector2(0.32, 0.22),  // broad athletic shoulders
      new THREE.Vector2(0.21, 0.30),  // collar base
      new THREE.Vector2(0.13, 0.32),
      new THREE.Vector2(0.01, 0.30),
    ];
    const geo = new THREE.LatheGeometry(pts, 32);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Ground contact shadow + subtle Infinity glyph ring
  const shadowTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
      grad.addColorStop(0, 'rgba(168, 85, 247, 0.28)');
      grad.addColorStop(0.55, 'rgba(13, 20, 34, 0.5)');
      grad.addColorStop(1, 'rgba(7, 11, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      jacketGeometry.dispose();
      shadowTex.dispose();
    };
  }, [jacketGeometry, shadowTex]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const f = frameRef.current;

    if (rootRef.current) {
      const pointerRotY = reducedMotion ? 0 : pointerRef.current.x * 0.16;
      const pointerRotX = reducedMotion ? 0 : -pointerRef.current.y * 0.05;
      rootRef.current.position.set(f.rootPos[0], f.rootPos[1], f.rootPos[2]);
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        f.rootRotY + pointerRotY,
        9,
        dt,
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        pointerRotX,
        8,
        dt,
      );
    }

    if (torsoRef.current) {
      torsoRef.current.rotation.set(f.torsoRot[0], f.torsoRot[1], f.torsoRot[2]);
    }

    if (headGroupRef.current) {
      const lookY = f.headRot[1] + (reducedMotion ? 0 : pointerRef.current.x * 0.14);
      const lookX = f.headRot[0] + (reducedMotion ? 0 : -pointerRef.current.y * 0.08);
      headGroupRef.current.rotation.set(lookX, lookY, f.headRot[2]);
    }

    // Smoothly vanish blindfold when Six Eyes are revealed
    if (blindfoldRef.current) {
      const targetScale = eyesRevealed ? 0 : 1;
      const nextScale = THREE.MathUtils.damp(
        blindfoldRef.current.scale.y,
        targetScale,
        10,
        dt,
      );
      blindfoldRef.current.scale.y = nextScale;
      blindfoldRef.current.visible = nextScale > 0.04;
    }

    // Right arm hierarchy
    if (rightShoulderRef.current) {
      rightShoulderRef.current.rotation.set(
        f.rightShoulderRot[0],
        f.rightShoulderRot[1],
        f.rightShoulderRot[2],
      );
    }
    if (rightElbowRef.current) {
      rightElbowRef.current.rotation.set(
        f.rightElbowRot[0],
        f.rightElbowRot[1],
        f.rightElbowRot[2],
      );
    }
    if (rightHandRef.current) {
      rightHandRef.current.rotation.set(
        f.rightHandRot[0],
        f.rightHandRot[1],
        f.rightHandRot[2],
      );
    }
    if (rightFingersRef.current) {
      rightFingersRef.current.scale.x = 1 + f.rightFingerSpread * 0.25;
    }

    // Left arm hierarchy
    if (leftShoulderRef.current) {
      leftShoulderRef.current.rotation.set(
        f.leftShoulderRot[0],
        f.leftShoulderRot[1],
        f.leftShoulderRot[2],
      );
    }
    if (leftElbowRef.current) {
      leftElbowRef.current.rotation.set(
        f.leftElbowRot[0],
        f.leftElbowRot[1],
        f.leftElbowRot[2],
      );
    }
    if (leftHandRef.current) {
      leftHandRef.current.rotation.set(
        f.leftHandRot[0],
        f.leftHandRot[1],
        f.leftHandRot[2],
      );
    }

    // Leg lunge hierarchy
    if (rightHipRef.current) {
      rightHipRef.current.rotation.set(f.rightHipRot[0], f.rightHipRot[1], f.rightHipRot[2]);
    }
    if (rightKneeRef.current) {
      rightKneeRef.current.rotation.x = f.rightKneeRotX;
    }
    if (leftHipRef.current) {
      leftHipRef.current.rotation.set(f.leftHipRot[0], f.leftHipRot[1], f.leftHipRot[2]);
    }
    if (leftKneeRef.current) {
      leftKneeRef.current.rotation.x = f.leftKneeRotX;
    }
  });

  return (
    <group position={[0, 0.08, 0]}>
      {/* Grounded Contact Shadow & Subtle Infinity Ring */}
      <mesh position={[0, -1.42, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.65, 48]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.85} />
      </mesh>
      <mesh position={[0, -1.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.05, 1.085, 64]} />
        <meshBasicMaterial color="#68BFFF" transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>

      {/* Character Articulated Rig */}
      <group ref={rootRef}>
        {/* Pelvis / Lower Body Anchor */}
        <group position={[0, -0.34, 0]}>
          {/* Right Leg */}
          <group ref={rightHipRef} position={[0.13, 0, 0]}>
            <mesh position={[0, -0.25, 0]} castShadow>
              <cylinderGeometry args={[0.095, 0.082, 0.5, 18]} />
              <meshStandardMaterial color="#0A0F1D" roughness={0.68} metalness={0.14} />
            </mesh>
            <group ref={rightKneeRef} position={[0, -0.5, 0]}>
              <mesh position={[0, -0.24, 0]} castShadow>
                <cylinderGeometry args={[0.08, 0.068, 0.48, 18]} />
                <meshStandardMaterial color="#090E1B" roughness={0.68} metalness={0.14} />
              </mesh>
              {/* Boot */}
              <mesh position={[0, -0.5, 0.04]} scale={[0.9, 0.65, 1.45]} castShadow>
                <boxGeometry args={[0.12, 0.14, 0.16]} />
                <meshStandardMaterial color="#070910" roughness={0.42} metalness={0.25} />
              </mesh>
            </group>
          </group>

          {/* Left Leg */}
          <group ref={leftHipRef} position={[-0.13, 0, 0]}>
            <mesh position={[0, -0.25, 0]} castShadow>
              <cylinderGeometry args={[0.095, 0.082, 0.5, 18]} />
              <meshStandardMaterial color="#0A0F1D" roughness={0.68} metalness={0.14} />
            </mesh>
            <group ref={leftKneeRef} position={[0, -0.5, 0]}>
              <mesh position={[0, -0.24, 0]} castShadow>
                <cylinderGeometry args={[0.08, 0.068, 0.48, 18]} />
                <meshStandardMaterial color="#090E1B" roughness={0.68} metalness={0.14} />
              </mesh>
              {/* Boot */}
              <mesh position={[0, -0.5, 0.04]} scale={[0.9, 0.65, 1.45]} castShadow>
                <boxGeometry args={[0.12, 0.14, 0.16]} />
                <meshStandardMaterial color="#070910" roughness={0.42} metalness={0.25} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Articulated Upper Torso */}
        <group ref={torsoRef} position={[0, 0, 0]}>
          {/* Tailored Dark Jujutsu Coat */}
          <mesh geometry={jacketGeometry} position={[0, 0, 0]} scale={[1.02, 1, 0.78]} castShadow receiveShadow>
            <meshStandardMaterial color="#0B101E" roughness={0.62} metalness={0.18} />
          </mesh>

          {/* Subtle Indigo-Violet Stylized Fold Highlights (echoing portrait artwork) */}
          <mesh position={[-0.12, 0.02, 0.21]} rotation={[0.06, 0, 0.22]}>
            <boxGeometry args={[0.16, 0.016, 0.014]} />
            <meshStandardMaterial color="#383C6E" roughness={0.45} metalness={0.25} />
          </mesh>
          <mesh position={[0.12, 0.08, 0.21]} rotation={[0.06, 0, -0.18]}>
            <boxGeometry args={[0.16, 0.016, 0.014]} />
            <meshStandardMaterial color="#383C6E" roughness={0.45} metalness={0.25} />
          </mesh>
          <mesh position={[0, -0.28, 0]} scale={[1.03, 1, 0.79]}>
            <cylinderGeometry args={[0.236, 0.244, 0.045, 28]} />
            <meshStandardMaterial color="#070B14" roughness={0.48} metalness={0.35} />
          </mesh>

          {/* High Standing Sorcerer Collar */}
          <mesh position={[0, 0.31, 0.01]} scale={[1, 1, 0.9]} castShadow>
            <cylinderGeometry args={[0.165, 0.182, 0.22, 32, 1, true]} />
            <meshStandardMaterial
              color="#0A0F1D"
              roughness={0.58}
              metalness={0.2}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Brushed Gold Jujutsu Pin */}
          <mesh position={[0.075, 0.21, 0.238]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.018, 18]} />
            <meshStandardMaterial color="#DFCA91" metalness={0.94} roughness={0.16} />
          </mesh>

          {/* Structured Shoulders */}
          <mesh position={[-0.29, 0.22, 0]} scale={[1.05, 0.86, 0.86]} castShadow>
            <sphereGeometry args={[0.1, 18, 18]} />
            <meshStandardMaterial color="#0D1324" roughness={0.62} metalness={0.18} />
          </mesh>
          <mesh position={[0.29, 0.22, 0]} scale={[1.05, 0.86, 0.86]} castShadow>
            <sphereGeometry args={[0.1, 18, 18]} />
            <meshStandardMaterial color="#0D1324" roughness={0.62} metalness={0.18} />
          </mesh>

          {/* RIGHT ARM (Pivot at [0.29, 0.22, 0]) */}
          <group ref={rightShoulderRef} position={[0.29, 0.22, 0]}>
            <mesh position={[0, -0.155, 0]} castShadow>
              <cylinderGeometry args={[0.078, 0.068, 0.31, 18]} />
              <meshStandardMaterial color="#0D1324" roughness={0.64} metalness={0.16} />
            </mesh>
            <group ref={rightElbowRef} position={[0, -0.31, 0]}>
              <mesh position={[0, -0.15, 0]} castShadow>
                <cylinderGeometry args={[0.066, 0.056, 0.3, 18]} />
                <meshStandardMaterial color="#0B101E" roughness={0.64} metalness={0.16} />
              </mesh>
              <group ref={rightHandRef} position={[0, -0.31, 0]}>
                {/* Palm */}
                <mesh position={[0, -0.04, 0]} scale={[0.92, 1.15, 0.52]}>
                  <sphereGeometry args={[0.05, 14, 14]} />
                  <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                </mesh>
                {/* Articulated Fingers */}
                <group ref={rightFingersRef} position={[0, -0.085, 0]}>
                  <mesh position={[0.022, -0.032, 0]}>
                    <capsuleGeometry args={[0.01, 0.062, 5, 8]} />
                    <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                  </mesh>
                  <mesh position={[0.004, -0.038, 0]}>
                    <capsuleGeometry args={[0.01, 0.072, 5, 8]} />
                    <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                  </mesh>
                  <mesh position={[-0.014, -0.035, 0]}>
                    <capsuleGeometry args={[0.0095, 0.065, 5, 8]} />
                    <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                  </mesh>
                  <mesh position={[-0.03, -0.028, 0]}>
                    <capsuleGeometry args={[0.009, 0.052, 5, 8]} />
                    <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                  </mesh>
                  {/* Thumb */}
                  <mesh position={[0.042, 0.025, 0.012]} rotation={[0, 0, 0.58]}>
                    <capsuleGeometry args={[0.01, 0.048, 5, 8]} />
                    <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>

          {/* LEFT ARM (Pivot at [-0.29, 0.22, 0]) */}
          <group ref={leftShoulderRef} position={[-0.29, 0.22, 0]}>
            <mesh position={[0, -0.155, 0]} castShadow>
              <cylinderGeometry args={[0.078, 0.068, 0.31, 18]} />
              <meshStandardMaterial color="#0D1324" roughness={0.64} metalness={0.16} />
            </mesh>
            <group ref={leftElbowRef} position={[0, -0.31, 0]}>
              <mesh position={[0, -0.15, 0]} castShadow>
                <cylinderGeometry args={[0.066, 0.056, 0.3, 18]} />
                <meshStandardMaterial color="#0B101E" roughness={0.64} metalness={0.16} />
              </mesh>
              <group ref={leftHandRef} position={[0, -0.31, 0]}>
                <mesh position={[0, -0.04, 0]} scale={[0.92, 1.15, 0.52]}>
                  <sphereGeometry args={[0.05, 14, 14]} />
                  <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                </mesh>
                <group position={[0, -0.085, 0]}>
                  <mesh position={[-0.022, -0.032, 0]}>
                    <capsuleGeometry args={[0.01, 0.062, 5, 8]} />
                    <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                  </mesh>
                  <mesh position={[-0.004, -0.038, 0]}>
                    <capsuleGeometry args={[0.01, 0.072, 5, 8]} />
                    <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                  </mesh>
                  <mesh position={[0.014, -0.035, 0]}>
                    <capsuleGeometry args={[0.0095, 0.065, 5, 8]} />
                    <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                  </mesh>
                  <mesh position={[0.03, -0.028, 0]}>
                    <capsuleGeometry args={[0.009, 0.052, 5, 8]} />
                    <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                  </mesh>
                  <mesh position={[-0.042, 0.025, 0.012]} rotation={[0, 0, -0.58]}>
                    <capsuleGeometry args={[0.01, 0.048, 5, 8]} />
                    <meshStandardMaterial color="#E2C7B5" roughness={0.62} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>

          {/* Neck */}
          <mesh position={[0, 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.095, 0.18, 20]} />
            <meshStandardMaterial color="#D6BA9F" roughness={0.66} />
          </mesh>

          {/* Sculpted Anime Head */}
          <group ref={headGroupRef} position={[0, 0.62, 0.02]}>
            {/* Cranium */}
            <mesh scale={[0.88, 1.0, 0.92]} castShadow>
              <sphereGeometry args={[0.23, 32, 32]} />
              <meshStandardMaterial color="#DFC0AA" roughness={0.74} metalness={0.0} />
            </mesh>
            {/* Tapered Anime Chin & Jawline */}
            <mesh position={[0, -0.125, 0.045]} scale={[0.7, 0.62, 0.68]} rotation={[0.2, 0, 0]}>
              <coneGeometry args={[0.19, 0.22, 24]} />
              <meshStandardMaterial color="#DFC0AA" roughness={0.74} metalness={0.0} />
            </mesh>
            {/* Subtle Anime Nose & Confident Smirk */}
            <mesh position={[0, -0.048, 0.218]} rotation={[-0.22, 0, 0]}>
              <coneGeometry args={[0.013, 0.048, 8]} />
              <meshStandardMaterial color="#CAA48E" roughness={0.76} />
            </mesh>
            <mesh position={[0, -0.114, 0.196]} rotation={[0, 0, 0.05]}>
              <boxGeometry args={[0.058, 0.007, 0.01]} />
              <meshStandardMaterial color="#8E695A" roughness={0.7} />
            </mesh>

            {/* Expressive Luminous Six Eyes */}
            <group position={[0, 0.015, 0.188]}>
              {/* Left Eye */}
              <group position={[-0.072, 0, 0.008]} rotation={[0, -0.16, 0]}>
                {/* Upper Lash / Brow Line */}
                <mesh position={[0, 0.024, 0.012]} rotation={[0, 0, -0.08]}>
                  <boxGeometry args={[0.086, 0.011, 0.014]} />
                  <meshStandardMaterial color="#141824" roughness={0.6} />
                </mesh>
                <mesh scale={[1.38, 0.72, 0.42]}>
                  <sphereGeometry args={[0.038, 20, 20]} />
                  <meshStandardMaterial color="#F8FBFF" roughness={0.22} />
                </mesh>
                <mesh position={[0, 0, 0.015]} scale={[1.05, 0.92, 0.42]}>
                  <sphereGeometry args={[0.026, 20, 20]} />
                  <meshBasicMaterial color="#38BDF8" />
                </mesh>
                <mesh position={[0, 0, 0.022]}>
                  <sphereGeometry args={[0.012, 12, 12]} />
                  <meshBasicMaterial color="#0A192F" />
                </mesh>
                <mesh position={[0.008, 0.008, 0.025]}>
                  <sphereGeometry args={[0.005, 8, 8]} />
                  <meshBasicMaterial color="#FFFFFF" />
                </mesh>
              </group>

              {/* Right Eye */}
              <group position={[0.072, 0, 0.008]} rotation={[0, 0.16, 0]}>
                <mesh position={[0, 0.024, 0.012]} rotation={[0, 0, 0.08]}>
                  <boxGeometry args={[0.086, 0.011, 0.014]} />
                  <meshStandardMaterial color="#141824" roughness={0.6} />
                </mesh>
                <mesh scale={[1.38, 0.72, 0.42]}>
                  <sphereGeometry args={[0.038, 20, 20]} />
                  <meshStandardMaterial color="#F8FBFF" roughness={0.22} />
                </mesh>
                <mesh position={[0, 0, 0.015]} scale={[1.05, 0.92, 0.42]}>
                  <sphereGeometry args={[0.026, 20, 20]} />
                  <meshBasicMaterial color="#38BDF8" />
                </mesh>
                <mesh position={[0, 0, 0.022]}>
                  <sphereGeometry args={[0.012, 12, 12]} />
                  <meshBasicMaterial color="#0A192F" />
                </mesh>
                <mesh position={[0.008, 0.008, 0.025]}>
                  <sphereGeometry args={[0.005, 8, 8]} />
                  <meshBasicMaterial color="#FFFFFF" />
                </mesh>
              </group>
            </group>

            {/* Signature Black Blindfold (toggled cleanly via Wear Blindfold / Reveal Six Eyes) */}
            <group ref={blindfoldRef} position={[0, 0.022, 0]}>
              <mesh scale={[0.92, 1, 0.97]} castShadow>
                <cylinderGeometry args={[0.236, 0.232, 0.115, 32]} />
                <meshStandardMaterial color="#090D16" roughness={0.82} metalness={0.08} />
              </mesh>
              <mesh position={[0, 0, 0.226]}>
                <boxGeometry args={[0.26, 0.01, 0.012]} />
                <meshStandardMaterial color="#182235" roughness={0.65} />
              </mesh>
            </group>

            {/* Layered Snow-White Spiky Gojo Hair */}
            <group position={[0, 0.03, -0.01]}>
              <mesh position={[0, 0.1, -0.02]} scale={[0.98, 0.88, 0.98]} castShadow>
                <sphereGeometry args={[0.225, 28, 28]} />
                <meshStandardMaterial color="#E5F1FF" roughness={0.52} metalness={0.08} />
              </mesh>
              {HAIR_LOCKS.map((lock, index) => (
                <mesh key={index} position={lock.pos} rotation={lock.rot} castShadow>
                  <cylinderGeometry
                    args={[lock.radiusTop, lock.radiusBottom, lock.height, 10]}
                  />
                  <meshStandardMaterial
                    color={lock.highlight ? '#F5FAFF' : '#D1E5FA'}
                    roughness={0.48}
                    metalness={0.08}
                  />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
