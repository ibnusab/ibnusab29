export type HollowPurplePhaseId =
  | 'invocation'
  | 'blue'
  | 'red'
  | 'convergence'
  | 'hollow_purple';

export interface Vec3Tuple {
  0: number;
  1: number;
  2: number;
}

export interface HollowPurpleFrame {
  /** Normalized loop position [0, 1) */
  progress: number;
  phaseId: HollowPurplePhaseId;
  phaseLabel: string;

  /** Whole-character root transform */
  rootPos: [number, number, number];
  rootRotY: number;

  /** Upper body & head */
  torsoRot: [number, number, number];
  headRot: [number, number, number];

  /** Right arm (upper, forearm, wrist) */
  rightShoulderRot: [number, number, number];
  rightElbowRot: [number, number, number];
  rightHandRot: [number, number, number];
  rightFingerSpread: number;

  /** Left arm (upper, forearm, wrist) */
  leftShoulderRot: [number, number, number];
  leftElbowRot: [number, number, number];
  leftHandRot: [number, number, number];

  /** Articulated legs for standing -> wide launch lunge */
  rightHipRot: [number, number, number];
  rightKneeRotX: number;
  leftHipRot: [number, number, number];
  leftKneeRotX: number;

  /** Flanking Blue & Red cursed orbs */
  bluePos: [number, number, number];
  blueScale: number;
  blueOpacity: number;

  redPos: [number, number, number];
  redScale: number;
  redOpacity: number;

  /** Dark singularity core during finger snap / convergence */
  singularityPos: [number, number, number];
  singularityScale: number;
  singularityOpacity: number;

  /** Merged Hollow Purple (Murasaki) projectile + 4 vortex blades */
  purplePos: [number, number, number];
  purpleScale: number;
  purpleOpacity: number;
  bladeScale: number;
  bladeOpacity: number;

  /** Outward purple orb scatter burst (0..1) */
  scatterProgress: number;
  scatterOpacity: number;

  /** Crackling purple lightning & final dissolve pulse */
  lightningIntensity: number;
  flashIntensity: number;
}

export const HOLLOW_PURPLE_CYCLE_SECONDS = 11.5;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerp3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number,
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/**
 * Computes approximate palm offset relative to torso center for a shoulder->elbow->hand chain
 * hanging along local -Y so tests and alignment remain verified.
 */
export function estimatePalmOffset(
  shoulderOrigin: readonly [number, number, number],
  shoulderRot: readonly [number, number, number],
  elbowRot: readonly [number, number, number],
  upperLen = 0.31,
  foreLen = 0.30,
): [number, number, number] {
  // Matches Three.js default Euler order 'XYZ': v' = Rx * Ry * Rz * v (Rz first, then Ry, then Rx)
  const rotateXYZ = (
    v: [number, number, number],
    r: readonly [number, number, number],
  ): [number, number, number] => {
    let [x, y, z] = v;
    // Rotate Z first
    const cz = Math.cos(r[2]);
    const sz = Math.sin(r[2]);
    const x1 = x * cz - y * sz;
    const y1 = x * sz + y * cz;
    x = x1;
    y = y1;
    // Rotate Y second
    const cy = Math.cos(r[1]);
    const sy = Math.sin(r[1]);
    const x2 = x * cy + z * sy;
    const z2 = -x * sy + z * cy;
    x = x2;
    z = z2;
    // Rotate X third
    const cx = Math.cos(r[0]);
    const sx = Math.sin(r[0]);
    const y3 = y * cx - z * sx;
    const z3 = y * sx + z * cx;
    return [x, y3, z3];
  };

  const upperVec = rotateXYZ([0, -upperLen, 0], shoulderRot);
  const foreLocal = rotateXYZ([0, -foreLen, 0], elbowRot);
  const foreWorld = rotateXYZ(foreLocal, shoulderRot);

  return [
    shoulderOrigin[0] + upperVec[0] + foreWorld[0],
    shoulderOrigin[1] + upperVec[1] + foreWorld[1],
    shoulderOrigin[2] + upperVec[2] + foreWorld[2],
  ];
}

// Pose keyframe constants (aligned with Three.js 'XYZ' Euler order)
const POSE_PRAYER = {
  rootPos: [0, 0, 0] as const,
  rootRotY: 0,
  torsoRot: [0.02, 0, 0] as const,
  headRot: [0.04, 0, 0] as const,
  // Elbows flare slightly out (+rz / -rz), positive ry on right shoulder swings -X forearm forward (+Z) so palms touch cleanly in front of chest
  rightShoulderRot: [-1.08, 0.56, 0.24] as const,
  rightElbowRot: [-0.14, 0, -2.14] as const,
  rightHandRot: [0.06, 0, 0.16] as const,
  leftShoulderRot: [-1.08, -0.56, -0.24] as const,
  leftElbowRot: [-0.14, 0, 2.14] as const,
  leftHandRot: [0.06, 0, -0.16] as const,
  rightHipRot: [0.04, -0.05, 0.04] as const,
  rightKneeRotX: 0.06,
  leftHipRot: [-0.02, 0.05, -0.04] as const,
  leftKneeRotX: 0.04,
};

const POSE_AIM_SNAP = {
  rootPos: [0, 0.02, 0.04] as const,
  rootRotY: -0.22,
  torsoRot: [-0.04, 0.16, 0] as const,
  headRot: [0.02, 0.08, -0.02] as const,
  // Right arm sweeps up forward aiming open palm / snap
  rightShoulderRot: [-1.32, 0.14, -0.12] as const,
  rightElbowRot: [-0.26, 0, 0.08] as const,
  rightHandRot: [-0.45, 0, 0] as const,
  // Left arm draws smoothly to collar / chest guard
  leftShoulderRot: [-0.62, -0.32, -0.38] as const,
  leftElbowRot: [-0.18, 0, 2.18] as const,
  leftHandRot: [0.15, 0.2, 0.1] as const,
  rightHipRot: [-0.14, -0.08, 0.08] as const,
  rightKneeRotX: 0.22,
  leftHipRot: [0.18, 0.08, -0.08] as const,
  leftKneeRotX: 0.12,
};

const POSE_LAUNCH = {
  rootPos: [-0.12, -0.12, 0.16] as const,
  rootRotY: -0.62,
  torsoRot: [0.14, 0.18, -0.06] as const,
  headRot: [-0.08, 0.42, 0.04] as const,
  // Right arm thrusts straight forward pushing Hollow Purple
  rightShoulderRot: [-1.52, -0.18, -0.06] as const,
  rightElbowRot: [-0.08, 0, 0] as const,
  rightHandRot: [-0.55, 0, 0] as const,
  // Left arm tucked close near chin/collar as in 0:18 of reference video
  leftShoulderRot: [-0.75, -0.35, -0.32] as const,
  leftElbowRot: [-0.22, 0, 2.28] as const,
  leftHandRot: [0.24, 0.25, 0.12] as const,
  // Wide dramatic lunge legs
  rightHipRot: [-0.64, -0.1, 0.16] as const,
  rightKneeRotX: 0.82,
  leftHipRot: [0.58, 0.12, -0.18] as const,
  leftKneeRotX: 0.16,
};

/**
 * Computes deterministic, continuous 3D pose & VFX state for the Hollow Purple (Murasaki) loop.
 */
export function computeHollowPurpleFrame(elapsedSeconds: number): HollowPurpleFrame {
  const safeTime = Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0;
  const wrapped =
    ((safeTime % HOLLOW_PURPLE_CYCLE_SECONDS) + HOLLOW_PURPLE_CYCLE_SECONDS) %
    HOLLOW_PURPLE_CYCLE_SECONDS;
  const u = wrapped / HOLLOW_PURPLE_CYCLE_SECONDS;

  // Phase selection for label/telemetry
  let phaseId: HollowPurplePhaseId = 'invocation';
  let phaseLabel = 'Invocation';
  if (u >= 0.08 && u < 0.20) {
    phaseId = 'blue';
    phaseLabel = 'Lapse: Blue';
  } else if (u >= 0.20 && u < 0.36) {
    phaseId = 'red';
    phaseLabel = 'Reversal: Red';
  } else if (u >= 0.36 && u < 0.64) {
    phaseId = 'convergence';
    phaseLabel = 'Convergence';
  } else if (u >= 0.64 && u < 0.94) {
    phaseId = 'hollow_purple';
    phaseLabel = 'Hollow Purple';
  }

  // Subtle ambient float during standing / invocation
  const breath = Math.sin(u * Math.PI * 6) * 0.02;

  // Transition weights:
  // 0.00 -> 0.34: Prayer
  // 0.34 -> 0.48: Transition Prayer -> Aim/Snap
  // 0.48 -> 0.66: Hold Aim/Snap while Red & Blue converge
  // 0.66 -> 0.76: Transition Aim/Snap -> Launch Lunge
  // 0.76 -> 0.90: Hold Launch Lunge
  // 0.90 -> 1.00: Smooth return Launch Lunge -> Prayer
  const toAim = smoothstep(0.32, 0.45, u);
  const toLaunch = smoothstep(0.65, 0.75, u);
  const backToPrayer = smoothstep(0.90, 0.99, u);

  // Blend sequentially without sudden jumps
  const baseRootPos = lerp3(
    lerp3(POSE_PRAYER.rootPos, POSE_AIM_SNAP.rootPos, toAim),
    POSE_LAUNCH.rootPos,
    toLaunch,
  );
  const rootPos = lerp3(baseRootPos, POSE_PRAYER.rootPos, backToPrayer);
  rootPos[1] += breath * (1 - toLaunch * 0.6);

  const rootRotY = lerp(
    lerp(lerp(POSE_PRAYER.rootRotY, POSE_AIM_SNAP.rootRotY, toAim), POSE_LAUNCH.rootRotY, toLaunch),
    POSE_PRAYER.rootRotY,
    backToPrayer,
  );

  const torsoRot = lerp3(
    lerp3(lerp3(POSE_PRAYER.torsoRot, POSE_AIM_SNAP.torsoRot, toAim), POSE_LAUNCH.torsoRot, toLaunch),
    POSE_PRAYER.torsoRot,
    backToPrayer,
  );
  const headRot = lerp3(
    lerp3(lerp3(POSE_PRAYER.headRot, POSE_AIM_SNAP.headRot, toAim), POSE_LAUNCH.headRot, toLaunch),
    POSE_PRAYER.headRot,
    backToPrayer,
  );

  const rightShoulderRot = lerp3(
    lerp3(
      lerp3(POSE_PRAYER.rightShoulderRot, POSE_AIM_SNAP.rightShoulderRot, toAim),
      POSE_LAUNCH.rightShoulderRot,
      toLaunch,
    ),
    POSE_PRAYER.rightShoulderRot,
    backToPrayer,
  );
  const rightElbowRot = lerp3(
    lerp3(
      lerp3(POSE_PRAYER.rightElbowRot, POSE_AIM_SNAP.rightElbowRot, toAim),
      POSE_LAUNCH.rightElbowRot,
      toLaunch,
    ),
    POSE_PRAYER.rightElbowRot,
    backToPrayer,
  );
  const rightHandRot = lerp3(
    lerp3(
      lerp3(POSE_PRAYER.rightHandRot, POSE_AIM_SNAP.rightHandRot, toAim),
      POSE_LAUNCH.rightHandRot,
      toLaunch,
    ),
    POSE_PRAYER.rightHandRot,
    backToPrayer,
  );
  const rightFingerSpread = clamp01((toAim - backToPrayer) * 1.1);

  const leftShoulderRot = lerp3(
    lerp3(
      lerp3(POSE_PRAYER.leftShoulderRot, POSE_AIM_SNAP.leftShoulderRot, toAim),
      POSE_LAUNCH.leftShoulderRot,
      toLaunch,
    ),
    POSE_PRAYER.leftShoulderRot,
    backToPrayer,
  );
  const leftElbowRot = lerp3(
    lerp3(
      lerp3(POSE_PRAYER.leftElbowRot, POSE_AIM_SNAP.leftElbowRot, toAim),
      POSE_LAUNCH.leftElbowRot,
      toLaunch,
    ),
    POSE_PRAYER.leftElbowRot,
    backToPrayer,
  );
  const leftHandRot = lerp3(
    lerp3(
      lerp3(POSE_PRAYER.leftHandRot, POSE_AIM_SNAP.leftHandRot, toAim),
      POSE_LAUNCH.leftHandRot,
      toLaunch,
    ),
    POSE_PRAYER.leftHandRot,
    backToPrayer,
  );

  const rightHipRot = lerp3(
    lerp3(lerp3(POSE_PRAYER.rightHipRot, POSE_AIM_SNAP.rightHipRot, toAim), POSE_LAUNCH.rightHipRot, toLaunch),
    POSE_PRAYER.rightHipRot,
    backToPrayer,
  );
  const rightKneeRotX = lerp(
    lerp(lerp(POSE_PRAYER.rightKneeRotX, POSE_AIM_SNAP.rightKneeRotX, toAim), POSE_LAUNCH.rightKneeRotX, toLaunch),
    POSE_PRAYER.rightKneeRotX,
    backToPrayer,
  );
  const leftHipRot = lerp3(
    lerp3(lerp3(POSE_PRAYER.leftHipRot, POSE_AIM_SNAP.leftHipRot, toAim), POSE_LAUNCH.leftHipRot, toLaunch),
    POSE_PRAYER.leftHipRot,
    backToPrayer,
  );
  const leftKneeRotX = lerp(
    lerp(lerp(POSE_PRAYER.leftKneeRotX, POSE_AIM_SNAP.leftKneeRotX, toAim), POSE_LAUNCH.leftKneeRotX, toLaunch),
    POSE_PRAYER.leftKneeRotX,
    backToPrayer,
  );

  // BLUE ORB: spawns on right (+X), holds beside Gojo, then converges to center
  const blueAppear = smoothstep(0.08, 0.16, u);
  const blueConverge = smoothstep(0.42, 0.59, u);
  const blueFade = 1 - smoothstep(0.56, 0.63, u);
  const blueOpacity = clamp01(blueAppear * blueFade);
  const blueScale = lerp(0.1, 1.0, blueAppear) * (1 - blueConverge * 0.25);
  const bluePos: [number, number, number] = lerp3(
    [1.08, 0.26 + Math.sin(u * 12) * 0.04, -0.35],
    [0.06, 0.24, 0.72],
    blueConverge,
  );

  // RED ORB: spawns on left (-X), holds beside Gojo, then converges to center
  const redAppear = smoothstep(0.19, 0.27, u);
  const redConverge = smoothstep(0.42, 0.59, u);
  const redFade = 1 - smoothstep(0.56, 0.63, u);
  const redOpacity = clamp01(redAppear * redFade);
  const redScale = lerp(0.1, 1.0, redAppear) * (1 - redConverge * 0.25);
  const redPos: [number, number, number] = lerp3(
    [-1.08, 0.26 - Math.sin(u * 12) * 0.04, -0.35],
    [-0.06, 0.24, 0.72],
    redConverge,
  );

  // DARK SINGULARITY CORE during finger snap & collision (0.44 -> 0.62)
  const singIn = smoothstep(0.44, 0.50, u);
  const singOut = 1 - smoothstep(0.56, 0.64, u);
  const singularityOpacity = clamp01(singIn * singOut);
  const singularityScale = lerp(0.15, 0.55, singIn) * (1 + singOut * 0.15);
  const singularityPos: [number, number, number] = [0.06, 0.26, 0.74];

  // HOLLOW PURPLE ORB + 4 SPIRAL VORTEX BLADES (0.57 -> 0.94)
  const purpleIn = smoothstep(0.57, 0.65, u);
  const purplePush = smoothstep(0.71, 0.90, u);
  const purpleOut = 1 - smoothstep(0.89, 0.945, u);
  const purpleOpacity = clamp01(purpleIn * purpleOut);
  const purpleScale = (0.36 + purpleIn * 0.44 + purplePush * 0.65) * (0.35 + 0.65 * purpleOut);
  const purplePos = lerp3([0.0, 0.24, 0.72], [-0.72, 0.16, 1.08], purplePush);

  const bladeIn = smoothstep(0.60, 0.72, u);
  const bladeOpacity = clamp01(bladeIn * purpleOut);
  const bladeScale = 0.65 + bladeIn * 0.55 + purplePush * 0.55;

  // SCATTER PURPLE SPARK ORBS (0.58 -> 0.74)
  const scatterProgress = clamp01((u - 0.58) / 0.16);
  const scatterOpacity = clamp01(smoothstep(0.58, 0.62, u) * (1 - smoothstep(0.70, 0.76, u)));

  // CRACKLING PURPLE LIGHTNING during snap, collision, and launch
  const lightningSnap = smoothstep(0.39, 0.45, u) * (1 - smoothstep(0.55, 0.60, u));
  const lightningLaunch = smoothstep(0.64, 0.72, u) * (1 - smoothstep(0.88, 0.93, u));
  const lightningIntensity = clamp01(Math.max(lightningSnap * 0.9, lightningLaunch));

  // BRIEF LUMINOUS PURPLE-WHITE DISSOLVE PULSE before seamless reset
  const flashIn = smoothstep(0.875, 0.915, u);
  const flashOut = 1 - smoothstep(0.92, 0.965, u);
  const flashIntensity = clamp01(flashIn * flashOut);

  return {
    progress: u,
    phaseId,
    phaseLabel,
    rootPos,
    rootRotY,
    torsoRot,
    headRot,
    rightShoulderRot,
    rightElbowRot,
    rightHandRot,
    rightFingerSpread,
    leftShoulderRot,
    leftElbowRot,
    leftHandRot,
    rightHipRot,
    rightKneeRotX,
    leftHipRot,
    leftKneeRotX,
    bluePos,
    blueScale,
    blueOpacity,
    redPos,
    redScale,
    redOpacity,
    singularityPos,
    singularityScale,
    singularityOpacity,
    purplePos,
    purpleScale,
    purpleOpacity,
    bladeScale,
    bladeOpacity,
    scatterProgress,
    scatterOpacity,
    lightningIntensity,
    flashIntensity,
  };
}
