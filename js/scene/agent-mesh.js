// Agent Office - Stylized 3D Character Builder & Procedural Animator
import * as THREE from 'three';

const STATUS_COLORS = {
  working: new THREE.Color('#38BDF8'),
  walking: new THREE.Color('#10B981'),
  coffee: new THREE.Color('#F97316'),
  arguing: new THREE.Color('#EF4444'),
  inspiration: new THREE.Color('#FACC15'),
  idle: new THREE.Color('#94A3B8'),
  departing: new THREE.Color('#64748B')
};

const SKIN_TONE_PALETTE = [
  '#FED7AA',
  '#FDE2C4',
  '#F5CBA7',
  '#E0AC69',
  '#C68642',
  '#FCD5B5'
];

// Shared lightweight geometries reused across all agent instances for 60fps performance
const SHARED_GEO = {
  torso: new THREE.CapsuleGeometry(0.21, 0.24, 6, 14),
  collar: new THREE.TorusGeometry(0.14, 0.032, 8, 18),
  neck: new THREE.CylinderGeometry(0.075, 0.085, 0.11, 10),
  head: new THREE.SphereGeometry(0.265, 20, 16),
  ear: new THREE.SphereGeometry(0.055, 8, 8),
  eye: new THREE.SphereGeometry(0.033, 10, 10),
  eyeHighlight: new THREE.SphereGeometry(0.012, 6, 6),
  cheek: new THREE.CircleGeometry(0.042, 10),
  armLimb: new THREE.CapsuleGeometry(0.062, 0.18, 5, 10),
  hand: new THREE.SphereGeometry(0.068, 10, 10),
  legLimb: new THREE.CapsuleGeometry(0.072, 0.19, 5, 10),
  shoe: new THREE.BoxGeometry(0.13, 0.085, 0.20),
  shoeSole: new THREE.BoxGeometry(0.136, 0.025, 0.206),
  hairCap: new THREE.SphereGeometry(0.278, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
  hairBack: new THREE.SphereGeometry(0.272, 16, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.35),
  selectionRing: new THREE.RingGeometry(0.42, 0.50, 32),
  selectionDisc: new THREE.CircleGeometry(0.42, 32),
  statusCrystal: new THREE.OctahedronGeometry(0.105, 0),
  statusHalo: new THREE.TorusGeometry(0.155, 0.015, 8, 24),
  sparkleRing: new THREE.TorusGeometry(0.54, 0.018, 8, 32),
  sparkleParticle: new THREE.OctahedronGeometry(0.055, 0),
  coffeeCup: new THREE.CylinderGeometry(0.055, 0.042, 0.11, 12),
  coffeeLid: new THREE.CylinderGeometry(0.06, 0.058, 0.022, 12)
};

function hashString(str) {
  let h = 2166136261;
  const s = String(str || 'agent');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpAngle(current, target, t) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

function makeMat(color, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.6,
    metalness: opts.metalness ?? 0.08,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: Boolean(opts.transparent),
    opacity: opts.opacity ?? 1
  });
  mat.userData.baseOpacity = opts.opacity ?? 1;
  mat.userData.wasTransparent = Boolean(opts.transparent);
  return mat;
}

function resolveAccessoryKind(agent) {
  const avatar = agent?.avatar || {};
  const type = (avatar.type || '').toLowerCase();
  const acc = avatar.accessory || '';
  const role = (agent?.role || '').toLowerCase();
  const name = (agent?.name || '').toLowerCase();

  if (type === 'glasses' || acc === '👓' || acc === '🤓' || acc === '🕶️') return 'glasses';
  if (type === 'beret' || acc === '🎨' || acc === '🖌️') return 'beret';
  if (type === 'cap' || acc === '⚡' || acc === '🧢') return 'cap';
  if (type === 'hoodie' || acc === '🛡️' || acc === '🤖' || role.includes('cyber') || role.includes('security')) return 'visor';
  if (type === 'tie' || acc === '📈' || acc === '💼') return 'tie';
  if (acc === '🎧' || acc === '🎵' || role.includes('audio') || role.includes('music')) return 'headphones';
  if (acc === '☕' || acc === '🍵') return 'coffee_fan';
  if (role.includes('wellness') || role.includes('zen') || name.includes('zen') || acc === '🧘') return 'headphones';
  return 'headset';
}

function buildHeadAccessory(kind, accentColor, hairColor) {
  const group = new THREE.Group();

  if (kind === 'glasses') {
    const frameMat = makeMat('#0F172A', { roughness: 0.3, metalness: 0.6 });
    const lensMat = makeMat('#38BDF8', {
      roughness: 0.1,
      metalness: 0.2,
      emissive: '#0284C7',
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.45
    });
    const ringGeo = new THREE.TorusGeometry(0.068, 0.011, 8, 18);
    const lensGeo = new THREE.CircleGeometry(0.062, 16);

    for (const side of [-1, 1]) {
      const frame = new THREE.Mesh(ringGeo, frameMat);
      frame.position.set(side * 0.095, 0.01, 0.255);
      group.add(frame);

      const lens = new THREE.Mesh(lensGeo, lensMat);
      lens.position.set(side * 0.095, 0.01, 0.253);
      group.add(lens);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.2), frameMat);
      arm.position.set(side * 0.165, 0.015, 0.16);
      group.add(arm);
    }

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.014, 0.014), frameMat);
    bridge.position.set(0, 0.018, 0.258);
    group.add(bridge);
  } else if (kind === 'beret') {
    const beretMat = makeMat(accentColor || '#EC4899', { roughness: 0.85, metalness: 0.02 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 12), beretMat);
    dome.scale.set(1.12, 0.44, 1.08);
    dome.position.set(-0.04, 0.24, -0.02);
    dome.rotation.set(-0.15, 0, 0.26);
    group.add(dome);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.065, 8), beretMat);
    stem.position.set(-0.08, 0.36, -0.04);
    stem.rotation.z = 0.32;
    group.add(stem);
  } else if (kind === 'cap') {
    const capMat = makeMat(accentColor || '#10B981', { roughness: 0.65 });
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.285, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
      capMat
    );
    crown.position.set(0, 0.04, 0);
    group.add(crown);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.028, 18, 1, false, -Math.PI * 0.35, Math.PI * 0.7), capMat);
    brim.position.set(0, 0.10, 0.12);
    brim.rotation.x = 0.12;
    group.add(brim);

    // Glowing lightning / star emblem on front of cap
    const emblemMat = makeMat('#FACC15', {
      roughness: 0.2,
      emissive: '#F59E0B',
      emissiveIntensity: 0.8
    });
    const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), emblemMat);
    emblem.scale.set(0.7, 1.25, 0.4);
    emblem.position.set(0, 0.19, 0.255);
    group.add(emblem);
  } else if (kind === 'visor') {
    // Glowing cyber / VR visor
    const frameMat = makeMat('#1E1B4B', { roughness: 0.3, metalness: 0.6 });
    const visorMat = makeMat('#22D3EE', {
      roughness: 0.1,
      metalness: 0.4,
      emissive: '#06B6D4',
      emissiveIntensity: 0.95
    });

    const visorBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.278, 0.278, 0.10, 20, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
      visorMat
    );
    visorBand.position.set(0, 0.02, 0.01);
    group.add(visorBand);

    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.272, 0.018, 8, 24), frameMat);
    strap.rotation.x = Math.PI / 2;
    strap.position.set(0, 0.02, 0);
    group.add(strap);

    // Hoodie cowl around back/top of head
    const cowlMat = makeMat(accentColor || '#7C3AED', { roughness: 0.8 });
    const cowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.295, 16, 12, Math.PI * 0.35, Math.PI * 1.3, 0, Math.PI * 0.72),
      cowlMat
    );
    cowl.position.set(0, 0.01, -0.02);
    group.add(cowl);
  } else if (kind === 'headphones') {
    const bandMat = makeMat('#334155', { roughness: 0.35, metalness: 0.5 });
    const cupMat = makeMat(accentColor || '#14B8A6', {
      roughness: 0.3,
      metalness: 0.2,
      emissive: accentColor || '#14B8A6',
      emissiveIntensity: 0.35
    });

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.024, 8, 24, Math.PI), bandMat);
    band.position.set(0, 0.03, 0);
    group.add(band);

    const cupGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.06, 14);
    cupGeo.rotateZ(Math.PI / 2);
    for (const side of [-1, 1]) {
      const cup = new THREE.Mesh(cupGeo, cupMat);
      cup.position.set(side * 0.28, 0.01, 0);
      group.add(cup);
    }
  } else if (kind === 'tie') {
    // Sleek executive Bluetooth earpiece with glowing blue LED
    const pieceMat = makeMat('#1E293B', { roughness: 0.3, metalness: 0.7 });
    const ledMat = makeMat('#38BDF8', { emissive: '#38BDF8', emissiveIntensity: 1.0 });

    const earpod = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.065, 0.09), pieceMat);
    earpod.position.set(0.275, -0.01, 0.03);
    group.add(earpod);

    const led = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), ledMat);
    led.position.set(0.295, -0.005, 0.055);
    group.add(led);
  } else {
    // Default cool tech headset (single-ear mic + glowing earpad) for custom/fallback agents
    const bandMat = makeMat('#334155', { roughness: 0.35, metalness: 0.6 });
    const glowMat = makeMat(accentColor || '#38BDF8', {
      roughness: 0.2,
      emissive: accentColor || '#38BDF8',
      emissiveIntensity: 0.65
    });

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.016, 8, 22, Math.PI), bandMat);
    band.position.set(0, 0.03, 0);
    group.add(band);

    const earCup = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.045, 12), glowMat);
    earCup.rotation.z = Math.PI / 2;
    earCup.position.set(0.278, 0.01, 0);
    group.add(earCup);

    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.18), bandMat);
    boom.position.set(0.25, -0.04, 0.10);
    boom.rotation.y = -0.35;
    group.add(boom);

    const micTip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), glowMat);
    micTip.position.set(0.20, -0.04, 0.185);
    group.add(micTip);
  }

  // Keep hairColor referenced cleanly if needed later
  void hairColor;
  return group;
}

function buildTorsoDetail(kind, accentColor) {
  const group = new THREE.Group();

  if (kind === 'tie') {
    const tieMat = makeMat('#EF4444', { roughness: 0.45, metalness: 0.1 });
    const knot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.04), tieMat);
    knot.position.set(0, 0.18, 0.195);
    group.add(knot);

    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.24, 4), tieMat);
    blade.rotation.x = Math.PI;
    blade.rotation.y = Math.PI / 4;
    blade.scale.set(1, 1, 0.35);
    blade.position.set(0, 0.04, 0.205);
    group.add(blade);
  } else if (kind === 'visor') {
    // Hoodie kangaroo pocket + drawstrings
    const pocketMat = makeMat('#1E1B4B', { roughness: 0.85 });
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.05), pocketMat);
    pocket.position.set(0, -0.09, 0.185);
    group.add(pocket);

    const stringMat = makeMat('#E2E8F0', { roughness: 0.7 });
    for (const side of [-1, 1]) {
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6), stringMat);
      str.position.set(side * 0.048, 0.11, 0.205);
      group.add(str);
    }
  } else {
    // Crisp glowing ID badge / lanyard clip on chest
    const badgeMat = makeMat('#F8FAFC', { roughness: 0.3 });
    const stripeMat = makeMat(accentColor || '#38BDF8', {
      emissive: accentColor || '#38BDF8',
      emissiveIntensity: 0.55
    });

    const card = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.105, 0.018), badgeMat);
    card.position.set(0.075, 0.06, 0.205);
    card.rotation.z = -0.08;
    group.add(card);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.025, 0.022), stripeMat);
    stripe.position.set(0.075, 0.085, 0.206);
    stripe.rotation.z = -0.08;
    group.add(stripe);
  }

  return group;
}

/**
 * Builds a charming stylized 3D character mesh (~1.6 units tall, feet at y = 0).
 * @param {object} agent
 * @returns {THREE.Group}
 */
export function createAgentMesh(agent) {
  const id = agent?.id || 'agent_unknown';
  const avatar = agent?.avatar || {};
  const seed = hashString(id);

  const skinColor = avatar.skinColor || SKIN_TONE_PALETTE[seed % SKIN_TONE_PALETTE.length];
  const shirtColor = avatar.shirtColor || avatar.color || '#3B82F6';
  const hairColor = avatar.hairColor || '#1E293B';
  const accentColor = avatar.color || shirtColor;
  const accessoryKind = resolveAccessoryKind(agent);

  const root = new THREE.Group();
  root.name = `agent_${id}`;

  // Materials
  const skinMat = makeMat(skinColor, { roughness: 0.72, metalness: 0.02 });
  const shirtMat = makeMat(shirtColor, { roughness: 0.62, metalness: 0.05 });
  const hairMat = makeMat(hairColor, { roughness: 0.78, metalness: 0.04 });
  const pantsMat = makeMat('#1E293B', { roughness: 0.75, metalness: 0.05 });
  const shoeMat = makeMat('#0F172A', { roughness: 0.55, metalness: 0.1 });
  const soleMat = makeMat('#F8FAFC', { roughness: 0.6 });
  const collarMat = makeMat('#F8FAFC', { roughness: 0.65 });
  const eyeMat = makeMat('#0F172A', { roughness: 0.15, metalness: 0.2 });
  const highlightMat = makeMat('#FFFFFF', { emissive: '#FFFFFF', emissiveIntensity: 0.7 });
  const cheekMat = makeMat('#FB7185', { roughness: 0.9, transparent: true, opacity: 0.35 });

  // --- Body Root (allows vertical bob / crouch independently of ground ring) ---
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // --- Legs (pivoted at hips y = 0.44, feet bottom at y = 0.0) ---
  function createLeg(side) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.115, 0.44, 0);

    const legMesh = new THREE.Mesh(SHARED_GEO.legLimb, pantsMat);
    legMesh.position.set(0, -0.18, 0);
    legMesh.castShadow = true;
    legMesh.receiveShadow = true;
    legPivot.add(legMesh);

    const shoe = new THREE.Mesh(SHARED_GEO.shoe, shoeMat);
    shoe.position.set(0, -0.385, 0.035);
    shoe.castShadow = true;
    shoe.receiveShadow = true;
    legPivot.add(shoe);

    const sole = new THREE.Mesh(SHARED_GEO.shoeSole, soleMat);
    sole.position.set(0, -0.427, 0.035);
    legPivot.add(sole);

    return legPivot;
  }

  const leftLeg = createLeg(-1);
  const rightLeg = createLeg(1);
  bodyGroup.add(leftLeg, rightLeg);

  // --- Torso (y = 0.44 .. 0.98) ---
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.71, 0);
  bodyGroup.add(torsoGroup);

  const torsoMesh = new THREE.Mesh(SHARED_GEO.torso, shirtMat);
  torsoMesh.scale.set(1.08, 1.0, 0.88);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoGroup.add(torsoMesh);

  const collarMesh = new THREE.Mesh(SHARED_GEO.collar, collarMat);
  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.position.set(0, 0.24, 0);
  torsoGroup.add(collarMesh);

  const torsoDetail = buildTorsoDetail(accessoryKind, accentColor);
  torsoGroup.add(torsoDetail);

  // --- Arms (pivoted at shoulders y = 0.20 inside torsoGroup -> world y = 0.91) ---
  function createArm(side) {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.275, 0.19, 0);

    const sleeve = new THREE.Mesh(SHARED_GEO.armLimb, shirtMat);
    sleeve.position.set(0, -0.15, 0);
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const hand = new THREE.Mesh(SHARED_GEO.hand, skinMat);
    hand.position.set(0, -0.31, 0);
    hand.castShadow = true;
    armPivot.add(hand);

    return armPivot;
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);
  torsoGroup.add(leftArm, rightArm);

  // Miniature coffee cup held in right hand during `coffee` status
  const coffeeCupGroup = new THREE.Group();
  coffeeCupGroup.position.set(0, -0.33, 0.08);
  const cupBodyMat = makeMat('#F8FAFC', { roughness: 0.35 });
  const cupSleeveMat = makeMat('#D97706', { roughness: 0.75 });
  const cupLidMat = makeMat('#1E293B', { roughness: 0.4 });

  const cupBody = new THREE.Mesh(SHARED_GEO.coffeeCup, cupBodyMat);
  coffeeCupGroup.add(cupBody);
  const cupSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.047, 0.048, 12), cupSleeveMat);
  coffeeCupGroup.add(cupSleeve);
  const cupLid = new THREE.Mesh(SHARED_GEO.coffeeLid, cupLidMat);
  cupLid.position.y = 0.06;
  coffeeCupGroup.add(cupLid);
  coffeeCupGroup.visible = false;
  rightArm.add(coffeeCupGroup);

  // --- Head (pivoted at neck y = 0.28 inside torsoGroup -> world y = 0.99) ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.28, 0);
  torsoGroup.add(headGroup);

  const neckMesh = new THREE.Mesh(SHARED_GEO.neck, skinMat);
  neckMesh.position.set(0, 0.04, 0);
  headGroup.add(neckMesh);

  const headCenterY = 0.28;
  const headAnchor = new THREE.Group();
  headAnchor.position.set(0, headCenterY, 0);
  headGroup.add(headAnchor);

  const headMesh = new THREE.Mesh(SHARED_GEO.head, skinMat);
  headMesh.scale.set(1.0, 0.97, 0.96);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headAnchor.add(headMesh);

  // Ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(SHARED_GEO.ear, skinMat);
    ear.position.set(side * 0.255, -0.01, -0.01);
    ear.scale.set(0.65, 1.0, 0.8);
    headAnchor.add(ear);
  }

  // Expressive Eyes + Specular Catchlights + Soft Rosy Cheeks
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(SHARED_GEO.eye, eyeMat);
    eye.position.set(side * 0.095, 0.015, 0.232);
    headAnchor.add(eye);

    const hl = new THREE.Mesh(SHARED_GEO.eyeHighlight, highlightMat);
    hl.position.set(side * 0.095 + 0.012, 0.028, 0.26);
    headAnchor.add(hl);

    const cheek = new THREE.Mesh(SHARED_GEO.cheek, cheekMat);
    cheek.position.set(side * 0.145, -0.055, 0.222);
    cheek.rotation.y = side * 0.45;
    headAnchor.add(cheek);
  }

  // Stylized Hair Cap + Bangs
  const hairCap = new THREE.Mesh(SHARED_GEO.hairCap, hairMat);
  hairCap.position.set(0, 0.015, -0.008);
  hairCap.castShadow = true;
  headAnchor.add(hairCap);

  const hairBack = new THREE.Mesh(SHARED_GEO.hairBack, hairMat);
  hairBack.position.set(0, 0.0, -0.025);
  hairBack.rotation.x = -0.25;
  hairBack.castShadow = true;
  headAnchor.add(hairBack);

  // Front hair tuft / fringe for silhouette charm (skipped under full cap/beret if needed, kept subtle)
  if (accessoryKind !== 'cap') {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), hairMat);
    tuft.scale.set(1.45, 0.52, 0.72);
    tuft.position.set(0.03, 0.175, 0.195);
    tuft.rotation.set(0.35, 0, -0.18);
    headAnchor.add(tuft);
  }

  // Distinct 3D Accessory
  const accessoryGroup = buildHeadAccessory(accessoryKind, accentColor, hairColor);
  headAnchor.add(accessoryGroup);

  // --- Ground Selection / Hover Ring (y = 0.02) ---
  const selectionGroup = new THREE.Group();
  selectionGroup.position.set(0, 0.02, 0);

  const selectionRingMat = new THREE.MeshBasicMaterial({
    color: '#38BDF8',
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const selectionRing = new THREE.Mesh(SHARED_GEO.selectionRing, selectionRingMat);
  selectionRing.rotation.x = -Math.PI / 2;
  selectionGroup.add(selectionRing);

  const selectionDiscMat = new THREE.MeshBasicMaterial({
    color: '#38BDF8',
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const selectionDisc = new THREE.Mesh(SHARED_GEO.selectionDisc, selectionDiscMat);
  selectionDisc.rotation.x = -Math.PI / 2;
  selectionGroup.add(selectionDisc);

  selectionGroup.visible = false;
  root.add(selectionGroup);

  // --- Floating Status Crystal / Orb above head (y = 1.92) ---
  const statusGroup = new THREE.Group();
  statusGroup.position.set(0, 1.92, 0);

  const initialColor = STATUS_COLORS[agent?.status] || STATUS_COLORS.idle;
  const statusOrbMat = new THREE.MeshStandardMaterial({
    color: initialColor.clone(),
    emissive: initialColor.clone(),
    emissiveIntensity: 0.75,
    roughness: 0.2,
    metalness: 0.25,
    transparent: true,
    opacity: 0.95
  });
  statusOrbMat.userData.baseOpacity = 0.95;
  statusOrbMat.userData.wasTransparent = true;

  const statusOrb = new THREE.Mesh(SHARED_GEO.statusCrystal, statusOrbMat);
  statusOrb.scale.set(0.9, 1.25, 0.9);
  statusGroup.add(statusOrb);

  const statusHaloMat = new THREE.MeshBasicMaterial({
    color: initialColor.clone(),
    transparent: true,
    opacity: 0.5,
    depthWrite: false
  });
  const statusHalo = new THREE.Mesh(SHARED_GEO.statusHalo, statusHaloMat);
  statusHalo.rotation.x = Math.PI / 2.4;
  statusGroup.add(statusHalo);

  root.add(statusGroup);

  // --- Inspiration Golden Sparkle Ring & Orbiting Particles (hidden by default) ---
  const inspirationGroup = new THREE.Group();
  inspirationGroup.position.set(0, 1.15, 0);

  const sparkleRingMat = new THREE.MeshBasicMaterial({
    color: '#FACC15',
    transparent: true,
    opacity: 0.75,
    depthWrite: false
  });
  const sparkleRing = new THREE.Mesh(SHARED_GEO.sparkleRing, sparkleRingMat);
  sparkleRing.rotation.x = Math.PI / 2;
  inspirationGroup.add(sparkleRing);

  const sparkleParticleMat = new THREE.MeshBasicMaterial({
    color: '#FEF08A',
    transparent: true,
    opacity: 0.95,
    depthWrite: false
  });

  const sparkles = [];
  const SPARKLE_COUNT = 8;
  for (let i = 0; i < SPARKLE_COUNT; i++) {
    const p = new THREE.Mesh(SHARED_GEO.sparkleParticle, sparkleParticleMat);
    const angle = (i / SPARKLE_COUNT) * Math.PI * 2;
    p.userData.baseAngle = angle;
    p.userData.heightOffset = ((i % 4) - 1.5) * 0.22;
    p.position.set(Math.cos(angle) * 0.56, p.userData.heightOffset, Math.sin(angle) * 0.56);
    inspirationGroup.add(p);
    sparkles.push(p);
  }

  inspirationGroup.visible = false;
  root.add(inspirationGroup);

  // Tag EVERY child mesh with userData.agentId for reliable raycasting,
  // and collect character materials for clean opacity fading on `departing`.
  const fadeMaterials = new Set();
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.agentId = id;
      if (obj !== selectionRing && obj !== selectionDisc && obj !== sparkleRing && !sparkles.includes(obj)) {
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => fadeMaterials.add(m));
          } else {
            fadeMaterials.add(obj.material);
          }
        }
      }
    }
  });

  root.userData = {
    agentId: id,
    phase: (seed % 628) / 100,
    lastPos: new THREE.Vector3(),
    hasLastPos: false,
    lastManagedYaw: 0,
    fadeMaterials: Array.from(fadeMaterials),
    parts: {
      bodyGroup,
      torsoGroup,
      headGroup,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      coffeeCupGroup,
      selectionGroup,
      selectionRing,
      selectionRingMat,
      selectionDisc,
      selectionDiscMat,
      statusGroup,
      statusOrb,
      statusOrbMat,
      statusHalo,
      statusHaloMat,
      inspirationGroup,
      sparkleRing,
      sparkles
    }
  };

  return root;
}

/**
 * Smoothly animates limbs, body bob, head tilt, facing rotation, selection ring,
 * status crystal, inspiration aura, and departure fade at 60fps.
 *
 * @param {THREE.Group} mesh
 * @param {object} agent
 * @param {number} dt
 * @param {number} time
 * @param {boolean} isSelected
 * @param {boolean} isHovered
 */
export function updateAgentMesh(mesh, agent, dt, time, isSelected, isHovered) {
  if (!mesh || !agent || !mesh.userData || !mesh.userData.parts) return;

  const safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
  const t = typeof time === 'number' ? time : performance.now() * 0.001;
  const smooth = 1 - Math.exp(-12 * safeDt);
  const status = agent.status || 'idle';
  const phase = mesh.userData.phase || 0;
  const p = mesh.userData.parts;

  // --- 1. Target Pose Calculation by Status ---
  let bodyY = 0;
  let bodyRotZ = 0;
  let torsoRotX = 0;
  let torsoRotY = 0;
  let headRotX = 0;
  let headRotY = 0;
  let headRotZ = 0;

  let lArmX = 0;
  let lArmZ = 0.10;
  let rArmX = 0;
  let rArmZ = -0.10;

  let lLegX = 0;
  let rLegX = 0;

  let showCoffeeCup = false;
  let showInspiration = false;

  if (status === 'walking') {
    const walkFreq = 10.5;
    const swing = Math.sin(t * walkFreq + phase);
    const bounce = Math.abs(Math.sin(t * walkFreq + phase));

    bodyY = bounce * 0.075;
    torsoRotX = 0.08;
    torsoRotY = swing * 0.09;
    headRotX = -0.04;
    headRotZ = swing * 0.04;

    lArmX = swing * 0.65;
    rArmX = -swing * 0.65;
    lArmZ = 0.12;
    rArmZ = -0.12;

    lLegX = -swing * 0.7;
    rLegX = swing * 0.7;
  } else if (status === 'working') {
    // Seated / leaning forward posture with rapid typing hand motion
    const typeL = Math.sin(t * 22 + phase);
    const typeR = Math.cos(t * 25 + phase * 1.3);

    bodyY = -0.12;
    torsoRotX = 0.16;
    headRotX = 0.14 + Math.sin(t * 4.5 + phase) * 0.05;
    headRotY = Math.sin(t * 1.6 + phase) * 0.14;

    lArmX = -1.08 + typeL * 0.16;
    rArmX = -1.08 + typeR * 0.16;
    lArmZ = -0.14;
    rArmZ = 0.14;

    lLegX = -0.82;
    rLegX = -0.82;
  } else if (status === 'coffee') {
    // Relaxed sway with periodic right-hand sipping motion
    showCoffeeCup = true;
    const sipWave = Math.max(0, Math.sin(t * 1.6 + phase));
    const sipAmount = sipWave * sipWave; // smooth pause between sips

    bodyY = Math.sin(t * 2.4 + phase) * 0.02;
    bodyRotZ = Math.sin(t * 1.8 + phase) * 0.04;
    headRotX = -0.12 * sipAmount;
    headRotY = Math.sin(t * 0.9 + phase) * 0.12;

    lArmX = 0.05;
    lArmZ = 0.14;

    rArmX = -0.65 - sipAmount * 0.78;
    rArmZ = 0.12 + sipAmount * 0.18;
  } else if (status === 'arguing') {
    // Expressive gesturing arms + quick head shake
    const waveA = Math.sin(t * 13 + phase);
    const waveB = Math.cos(t * 11 + phase);

    bodyY = Math.abs(Math.sin(t * 9 + phase)) * 0.06;
    torsoRotX = 0.12;
    torsoRotY = Math.sin(t * 7 + phase) * 0.12;

    headRotY = Math.sin(t * 16 + phase) * 0.24;
    headRotZ = Math.cos(t * 12 + phase) * 0.08;

    lArmX = -1.15 + waveA * 0.45;
    rArmX = -1.15 + waveB * 0.45;
    lArmZ = 0.35 + waveB * 0.15;
    rArmZ = -0.35 - waveA * 0.15;
  } else if (status === 'inspiration') {
    // Excited bounce + triumphant raised arms + spinning golden aura
    showInspiration = true;
    const hop = Math.abs(Math.sin(t * 7.5 + phase));

    bodyY = hop * 0.18;
    torsoRotX = -0.06;
    headRotX = -0.22 + Math.sin(t * 6 + phase) * 0.06;
    headRotZ = Math.sin(t * 5 + phase) * 0.08;

    lArmX = -2.35 + Math.sin(t * 11 + phase) * 0.18;
    rArmX = -2.35 + Math.cos(t * 11 + phase) * 0.18;
    lArmZ = 0.38;
    rArmZ = -0.38;

    lLegX = -hop * 0.22;
    rLegX = hop * 0.18;
  } else {
    // idle / departing: gentle breathing bob & occasional subtle look-around
    bodyY = Math.sin(t * 2.2 + phase) * 0.025;
    const lookCycle = Math.sin(t * 0.65 + phase);
    headRotY = Math.abs(lookCycle) > 0.55 ? Math.sign(lookCycle) * (Math.abs(lookCycle) - 0.55) * 0.65 : 0;
    headRotX = Math.sin(t * 1.4 + phase) * 0.03;

    lArmX = Math.sin(t * 1.8 + phase) * 0.04;
    rArmX = -Math.sin(t * 1.8 + phase) * 0.04;
  }

  // Smoothly apply pose to joints
  p.bodyGroup.position.y = lerp(p.bodyGroup.position.y, bodyY, smooth);
  p.bodyGroup.rotation.z = lerp(p.bodyGroup.rotation.z, bodyRotZ, smooth);

  p.torsoGroup.rotation.x = lerp(p.torsoGroup.rotation.x, torsoRotX, smooth);
  p.torsoGroup.rotation.y = lerp(p.torsoGroup.rotation.y, torsoRotY, smooth);

  p.headGroup.rotation.x = lerp(p.headGroup.rotation.x, headRotX, smooth);
  p.headGroup.rotation.y = lerp(p.headGroup.rotation.y, headRotY, smooth);
  p.headGroup.rotation.z = lerp(p.headGroup.rotation.z, headRotZ, smooth);

  p.leftArm.rotation.x = lerp(p.leftArm.rotation.x, lArmX, smooth);
  p.leftArm.rotation.z = lerp(p.leftArm.rotation.z, lArmZ, smooth);
  p.rightArm.rotation.x = lerp(p.rightArm.rotation.x, rArmX, smooth);
  p.rightArm.rotation.z = lerp(p.rightArm.rotation.z, rArmZ, smooth);

  p.leftLeg.rotation.x = lerp(p.leftLeg.rotation.x, lLegX, smooth);
  p.rightLeg.rotation.x = lerp(p.rightLeg.rotation.x, rLegX, smooth);

  p.coffeeCupGroup.visible = showCoffeeCup;

  // --- 2. Smooth Facing Rotation (cooperates cleanly if office-3d drives yaw) ---
  const externalYawChanged = Math.abs(mesh.rotation.y - mesh.userData.lastManagedYaw) > 0.001;
  if (externalYawChanged) {
    mesh.userData.lastManagedYaw = mesh.rotation.y;
  } else {
    let targetYaw = null;
    if (typeof agent.facingAngle === 'number' && Number.isFinite(agent.facingAngle)) {
      targetYaw = agent.facingAngle;
    } else if (status === 'walking' && mesh.userData.hasLastPos) {
      const dx = mesh.position.x - mesh.userData.lastPos.x;
      const dz = mesh.position.z - mesh.userData.lastPos.z;
      if (dx * dx + dz * dz > 1e-6) {
        targetYaw = Math.atan2(dx, dz);
      }
    } else if (status === 'working') {
      // Desks sit north (-Z) of their approach waypoint
      targetYaw = Math.PI;
    } else if (agent.facing === 1 || agent.facing === -1) {
      targetYaw = agent.facing > 0 ? Math.PI * 0.25 : -Math.PI * 0.25;
    }

    if (targetYaw !== null) {
      const yawSmooth = 1 - Math.exp(-9 * safeDt);
      mesh.rotation.y = lerpAngle(mesh.rotation.y, targetYaw, yawSmooth);
      mesh.userData.lastManagedYaw = mesh.rotation.y;
    }
  }

  mesh.userData.lastPos.copy(mesh.position);
  mesh.userData.hasLastPos = true;

  // --- 3. Selection / Hover Ground Ring ---
  if (isSelected) {
    p.selectionGroup.visible = true;
    const pulse = 1 + Math.sin(t * 4.5) * 0.06;
    p.selectionGroup.scale.set(pulse, 1, pulse);
    p.selectionRing.rotation.z += safeDt * 1.4;
    p.selectionRingMat.opacity = 0.92;
    p.selectionDisc.visible = true;
    p.selectionDiscMat.opacity = 0.16 + Math.sin(t * 4.5) * 0.04;
  } else if (isHovered) {
    p.selectionGroup.visible = true;
    p.selectionGroup.scale.set(1, 1, 1);
    p.selectionRingMat.opacity = 0.45;
    p.selectionDisc.visible = false;
  } else {
    p.selectionGroup.visible = false;
  }

  // --- 4. Floating Status Crystal / Orb ---
  const targetColor = STATUS_COLORS[status] || STATUS_COLORS.idle;
  const colorSmooth = 1 - Math.exp(-8 * safeDt);
  p.statusOrbMat.color.lerp(targetColor, colorSmooth);
  p.statusOrbMat.emissive.lerp(targetColor, colorSmooth);
  p.statusHaloMat.color.lerp(targetColor, colorSmooth);

  p.statusGroup.position.y = 1.92 + Math.sin(t * 3.2 + phase) * 0.06;
  p.statusOrb.rotation.y += safeDt * (status === 'working' || status === 'inspiration' ? 3.2 : 1.6);
  p.statusHalo.rotation.z -= safeDt * 2.1;

  const orbScale = status === 'inspiration' || status === 'arguing'
    ? 1.18 + Math.sin(t * 8) * 0.1
    : 1.0;
  p.statusGroup.scale.setScalar(lerp(p.statusGroup.scale.x, orbScale, smooth));

  // --- 5. Inspiration Golden Aura & Orbiting Sparkles ---
  p.inspirationGroup.visible = showInspiration;
  if (showInspiration) {
    p.sparkleRing.rotation.z += safeDt * 2.5;
    const ringPulse = 1 + Math.sin(t * 6) * 0.08;
    p.sparkleRing.scale.set(ringPulse, ringPulse, 1);

    for (let i = 0; i < p.sparkles.length; i++) {
      const sp = p.sparkles[i];
      const angle = sp.userData.baseAngle + t * 3.0;
      const radius = 0.52 + Math.sin(t * 4 + i) * 0.08;
      sp.position.set(
        Math.cos(angle) * radius,
        sp.userData.heightOffset + Math.sin(t * 5 + i * 0.9) * 0.14,
        Math.sin(angle) * radius
      );
      sp.rotation.y = t * 4 + i;
      sp.rotation.x = t * 3 + i;
    }
  }

  // --- 6. Departing Opacity Fade ---
  const targetOpacity =
    status === 'departing' && typeof agent.opacity === 'number'
      ? Math.max(0, Math.min(1, agent.opacity))
      : typeof agent.opacity === 'number' && agent.opacity < 1
        ? Math.max(0, agent.opacity)
        : 1;

  const mats = mesh.userData.fadeMaterials;
  for (let i = 0; i < mats.length; i++) {
    const mat = mats[i];
    const baseOp = mat.userData.baseOpacity ?? 1;
    const desiredOp = baseOp * targetOpacity;
    const needsTransparent = targetOpacity < 0.999 || Boolean(mat.userData.wasTransparent);

    if (mat.transparent !== needsTransparent) {
      mat.transparent = needsTransparent;
      mat.needsUpdate = true;
    }
    if (Math.abs(mat.opacity - desiredOp) > 0.001) {
      mat.opacity = desiredOp;
    }
  }
}
