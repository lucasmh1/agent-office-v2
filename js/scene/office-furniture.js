// Agent Office - Stylized Low-Poly 3D Office Furniture & Interactive Stations
import * as THREE from 'three';

// --- Shared Procedural Textures (cached for 60fps performance) ---
let cachedCodeScreenTexA = null;
let cachedCodeScreenTexB = null;
let cachedWhiteboardTex = null;
let cachedArcadeScreenTex = null;
let cachedArcadeMarqueeTex = null;

function getCodeScreenTexture(variant = 0) {
  if (variant === 0 && cachedCodeScreenTexA) return cachedCodeScreenTexA;
  if (variant === 1 && cachedCodeScreenTexB) return cachedCodeScreenTexB;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  // Editor background
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, 256, 160);

  // Top tab bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 18);
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath(); ctx.arc(10, 9, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath(); ctx.arc(22, 9, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#34d399';
  ctx.beginPath(); ctx.arc(34, 9, 3.5, 0, Math.PI * 2); ctx.fill();

  if (variant === 0) {
    // Syntax-highlighted code lines
    const colors = ['#38bdf8', '#818cf8', '#34d399', '#f472b6', '#fbbf24', '#cbd5e1'];
    for (let row = 0; row < 11; row++) {
      const y = 26 + row * 11;
      const indent = (row % 3) * 14 + 10;
      let x = indent;
      const segs = 2 + (row % 3);
      for (let s = 0; s < segs; s++) {
        const w = 18 + ((row * 17 + s * 29) % 48);
        ctx.fillStyle = colors[(row + s * 2) % colors.length];
        ctx.fillRect(x, y, Math.min(w, 240 - x), 5);
        x += w + 7;
        if (x > 230) break;
      }
    }
  } else {
    // Terminal / Analytics dashboard on second monitor
    ctx.fillStyle = '#111827';
    ctx.fillRect(10, 26, 236, 56);
    // Sparkline chart
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(16, 72);
    ctx.lineTo(54, 58);
    ctx.lineTo(92, 64);
    ctx.lineTo(132, 42);
    ctx.lineTo(178, 48);
    ctx.lineTo(234, 32);
    ctx.stroke();

    // Terminal bars
    const barColors = ['#38bdf8', '#818cf8', '#f472b6', '#34d399'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = barColors[i];
      ctx.fillRect(14, 92 + i * 14, 70 + ((i * 41) % 130), 6);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (variant === 0) cachedCodeScreenTexA = tex;
  else cachedCodeScreenTexB = tex;
  return tex;
}

function getWhiteboardTexture() {
  if (cachedWhiteboardTex) return cachedWhiteboardTex;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d');

  // Clean glass-whiteboard surface
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 288);

  // Subtle dot grid
  ctx.fillStyle = '#cbd5e1';
  for (let y = 20; y < 280; y += 20) {
    for (let x = 20; x < 500; x += 20) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Header
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px "Segoe UI", sans-serif';
  ctx.fillText('AI STARTUP Q4 STRATEGY', 26, 38);
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(26, 46, 260, 4);

  // Flowchart boxes
  const drawBox = (x, y, w, h, stroke, fill, label) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 13px "Segoe UI", sans-serif';
    ctx.fillText(label, x + 10, y + 25);
  };

  drawBox(30, 74, 96, 42, '#3b82f6', '#dbeafe', 'AGENTS');
  drawBox(166, 74, 96, 42, '#8b5cf6', '#ede9fe', 'GEMINI');
  drawBox(98, 152, 108, 42, '#10b981', '#d1fae5', 'SHIP IT!');

  // Arrows
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(126, 95); ctx.lineTo(166, 95);
  ctx.moveTo(78, 116); ctx.lineTo(130, 152);
  ctx.moveTo(214, 116); ctx.lineTo(172, 152);
  ctx.stroke();

  // Hockey-stick growth chart on right
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(310, 68); ctx.lineTo(310, 185); ctx.lineTo(482, 185);
  ctx.stroke();

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(316, 178);
  ctx.quadraticCurveTo(400, 165, 474, 76);
  ctx.stroke();

  // Sticky notes at bottom
  const stickies = [
    { x: 34, y: 215, c: '#fef08a', t: '10x' },
    { x: 102, y: 218, c: '#fbcfe8', t: 'VIBE' },
    { x: 170, y: 214, c: '#bae6fd', t: 'SHIP' },
    { x: 324, y: 210, c: '#bbf7d0', t: 'ARR++' },
    { x: 400, y: 214, c: '#fde68a', t: '☕' },
  ];
  for (const s of stickies) {
    ctx.fillStyle = s.c;
    ctx.fillRect(s.x, s.y, 56, 48);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(s.t, s.x + 10, s.y + 28);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedWhiteboardTex = tex;
  return tex;
}

function getArcadeScreenTexture() {
  if (cachedArcadeScreenTex) return cachedArcadeScreenTex;

  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#09051a';
  ctx.fillRect(0, 0, 160, 160);

  // Retro synthwave grid horizon
  ctx.strokeStyle = '#e879f9';
  ctx.lineWidth = 2;
  for (let y = 96; y < 160; y += 14) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(160, y); ctx.stroke();
  }
  for (let x = -40; x <= 200; x += 28) {
    ctx.beginPath(); ctx.moveTo(80, 96); ctx.lineTo(x, 160); ctx.stroke();
  }

  // Pixel space invaders / starship
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(68, 118, 24, 10);
  ctx.fillRect(76, 108, 8, 10);

  // Enemies
  ctx.fillStyle = '#f43f5e';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(22 + i * 32, 34, 18, 12);
    ctx.fillRect(30 + i * 32, 54, 14, 10);
  }

  // Laser beam
  ctx.fillStyle = '#facc15';
  ctx.fillRect(78, 72, 4, 28);

  // Score bar
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('HI 99950', 46, 18);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedArcadeScreenTex = tex;
  return tex;
}

function getArcadeMarqueeTexture() {
  if (cachedArcadeMarqueeTex) return cachedArcadeMarqueeTex;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#ec4899');
  grad.addColorStop(0.5, '#8b5cf6');
  grad.addColorStop(1, '#06b6d4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CYBER STRIKE', 128, 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedArcadeMarqueeTex = tex;
  return tex;
}

/**
 * Helper: enable castShadow/receiveShadow and tag every child mesh with station userData for raycasting.
 */
function finalizeStationGroup(group, stationKey, stationConfig, anim = {}) {
  const draggable = stationConfig.id !== 'disco' && stationConfig.id !== 'whiteboard';
  group.userData = {
    stationKey,
    stationId: stationConfig.id,
    stationType: stationConfig.type,
    draggable,
    anim,
  };

  group.traverse((obj) => {
    if (obj.isMesh) {
      if (obj.userData.noShadow !== true) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
      obj.userData.stationKey = stationKey;
      obj.userData.stationId = stationConfig.id;
      obj.userData.stationType = stationConfig.type;
      obj.userData.draggable = draggable;
    }
  });

  return group;
}

// ============================================================================
// Station Builders
// ============================================================================

function buildWorkDesk(stationKey, stationConfig) {
  const group = new THREE.Group();

  const deskWoodMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.15 });
  const deskEdgeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.4 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.65 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
  const accentColor = stationConfig.pod === 2 ? 0x8b5cf6 : 0x38bdf8;
  const ledStripMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.8,
  });

  // Tabletop
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.08, 0.88), deskWoodMat);
  top.position.set(0, 0.74, 0);
  group.add(top);

  // Under-desk LED strip along back edge
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.025, 0.03), ledStripMat);
  ledStrip.position.set(0, 0.7, -0.43);
  group.add(ledStrip);

  // 4 sleek metal legs
  const legOffsets = [
    [-0.8, -0.36],
    [0.8, -0.36],
    [-0.8, 0.36],
    [0.8, 0.36],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), legMat);
    leg.position.set(lx, 0.36, lz);
    group.add(leg);
  }

  // Desk mat
  const deskMat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.012, 0.42), padMat);
  deskMat.position.set(0, 0.786, 0.12);
  group.add(deskMat);

  // Dual Monitors on stand
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.2), legMat);
  standBase.position.set(0, 0.79, -0.24);
  const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), legMat);
  standNeck.position.set(0, 0.93, -0.26);
  group.add(standBase, standNeck);

  const monitorMats = [];
  const monitorConfigs = [
    { x: -0.33, ry: 0.16, variant: 0 },
    { x: 0.33, ry: -0.16, variant: 1 },
  ];

  for (const mc of monitorConfigs) {
    const monGroup = new THREE.Group();
    monGroup.position.set(mc.x, 1.07, -0.2);
    monGroup.rotation.y = mc.ry;

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.035), deskEdgeMat);
    monGroup.add(bezel);

    const screenTex = getCodeScreenTexture(mc.variant);
    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });
    monitorMats.push(screenMat);

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.57, 0.33), screenMat);
    screen.position.z = 0.019;
    screen.userData.noShadow = true;
    monGroup.add(screen);
    group.add(monGroup);
  }

  // Mechanical RGB Keyboard
  const kbBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.028, 0.16), deskEdgeMat);
  kbBody.position.set(-0.04, 0.805, 0.14);
  group.add(kbBody);

  const kbGlowMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.7,
  });
  const kbKeys = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.014, 0.12), kbGlowMat);
  kbKeys.position.set(-0.04, 0.822, 0.14);
  group.add(kbKeys);

  // Mouse
  const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.024, 0.11), deskEdgeMat);
  mouse.position.set(0.3, 0.802, 0.14);
  group.add(mouse);

  // Desk Lamp (left side)
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.025, 10), legMat);
  lampBase.position.set(-0.72, 0.79, -0.18);
  const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.38, 8), legMat);
  lampArm.position.set(-0.72, 0.98, -0.18);
  lampArm.rotation.z = -0.18;
  const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.12, 10), deskEdgeMat);
  lampHead.position.set(-0.65, 1.15, -0.14);
  lampHead.rotation.z = 0.35;
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.85,
  });
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), lampBulbMat);
  lampBulb.position.set(-0.63, 1.11, -0.14);
  group.add(lampBase, lampArm, lampHead, lampBulb);

  // Coffee Mug (right side)
  const mugMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.095, 10), mugMat);
  mug.position.set(0.68, 0.828, 0.12);
  const coffeeTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 0.01, 10),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.2 })
  );
  coffeeTop.position.set(0.68, 0.875, 0.12);
  group.add(mug, coffeeTop);

  // Swivel Office Chair (positioned in front of desk at z = 0.62, facing -Z)
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0, 0, 0.62);

  const chairFabricMat = new THREE.MeshStandardMaterial({
    color: stationConfig.pod === 2 ? 0x4c1d95 : 0x1e3a8a,
    roughness: 0.8,
  });

  // 5-star base & stem
  const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.36, 8), legMat);
  chairStem.position.y = 0.22;
  chairGroup.add(chairStem);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.28), legMat);
    spoke.position.set(Math.sin(a) * 0.14, 0.05, Math.cos(a) * 0.14);
    spoke.rotation.y = a;
    chairGroup.add(spoke);
  }

  // Seat cushion & backrest
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.46), chairFabricMat);
  seat.position.set(0, 0.44, 0);
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.07), chairFabricMat);
  backrest.position.set(0, 0.72, 0.2);
  backrest.rotation.x = 0.08;

  // Armrests
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.32), legMat);
  armL.position.set(-0.25, 0.56, 0.02);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.32), legMat);
  armR.position.set(0.25, 0.56, 0.02);

  chairGroup.add(seat, backrest, armL, armR);
  group.add(chairGroup);

  return finalizeStationGroup(group, stationKey, stationConfig, {
    type: 'work',
    monitorMats,
    lampBulbMat,
    kbGlowMat,
  });
}

function buildCoffeeBar(stationKey, stationConfig) {
  const group = new THREE.Group();

  const counterBodyMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 });
  const marbleTopMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.1 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.18, metalness: 0.88 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 });
  const warmLedMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.0 });

  // Counter base & marble top
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.88, 0.82), counterBodyMat);
  counter.position.y = 0.44;
  const countertop = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.07, 0.88), marbleTopMat);
  countertop.position.y = 0.915;
  const frontAccent = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.04, 0.03), warmLedMat);
  frontAccent.position.set(0, 0.82, 0.415);
  group.add(counter, countertop, frontAccent);

  // Chrome Turbo Espresso Machine
  const machineBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.46), chromeMat);
  machineBody.position.set(-0.22, 1.21, -0.06);
  const machineTop = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.42), darkMetalMat);
  machineTop.position.set(-0.22, 1.49, -0.06);
  const dripTray = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.22), darkMetalMat);
  dripTray.position.set(-0.22, 0.975, 0.22);

  // Dual portafilters
  for (const px of [-0.38, -0.06]) {
    const pf = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 10), darkMetalMat);
    pf.position.set(px, 1.18, 0.2);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8), darkMetalMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(px, 1.18, 0.29);
    group.add(pf, handle);
  }

  // Power LED
  const powerLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.025, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  powerLed.position.set(0.08, 1.38, 0.18);
  group.add(machineBody, machineTop, dripTray, powerLed);

  // Stacked ceramic espresso cups on right side
  const cupMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
  const cupPositions = [
    [0.42, 0.99, 0.08],
    [0.56, 0.99, 0.08],
    [0.49, 1.07, 0.08],
    [0.58, 0.99, -0.14],
  ];
  for (const [cx, cy, cz] of cupPositions) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.085, 10), cupMat);
    cup.position.set(cx, cy, cz);
    group.add(cup);
  }

  // Animated steam particle puffs
  const steamPuffs = [];
  for (let i = 0; i < 6; i++) {
    const puffMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), puffMat);
    puff.position.set(-0.22 + (i % 2 === 0 ? -0.14 : 0.14), 1.55, 0.1);
    puff.userData.noShadow = true;
    puff.userData.phase = i / 6;
    puff.userData.baseX = puff.position.x;
    group.add(puff);
    steamPuffs.push(puff);
  }

  return finalizeStationGroup(group, stationKey, stationConfig, {
    type: 'coffee',
    steamPuffs,
  });
}

function buildSnackVendingMachine(stationKey, stationConfig) {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.35 });
  const neonSideMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xec4899,
    emissiveIntensity: 0.95,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.25,
    roughness: 0.1,
    metalness: 0.1,
  });

  // Main chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.04, 0.78), bodyMat);
  chassis.position.y = 1.02;
  group.add(chassis);

  // Glowing side accent strips
  const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.9, 0.05), neonSideMat);
  stripL.position.set(-0.55, 1.02, 0.38);
  const stripR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.9, 0.05), neonSideMat);
  stripR.position.set(0.55, 1.02, 0.38);
  group.add(stripL, stripR);

  // Lit inner display cavity
  const cavityBack = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 1.24),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xbae6fd, emissiveIntensity: 0.45 })
  );
  cavityBack.position.set(-0.1, 1.24, 0.395);
  cavityBack.userData.noShadow = true;
  group.add(cavityBack);

  // Colorful snack items on 4 shelves
  const snackColors = [0xef4444, 0xf59e0b, 0x10b981, 0x3b82f6, 0xa855f7, 0xec4899];
  for (let row = 0; row < 4; row++) {
    const sy = 0.78 + row * 0.3;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.025, 0.06), bodyMat);
    shelf.position.set(-0.1, sy, 0.4);
    group.add(shelf);

    for (let col = 0; col < 4; col++) {
      const snack = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.16, 0.05),
        new THREE.MeshStandardMaterial({
          color: snackColors[(row * 3 + col) % snackColors.length],
          roughness: 0.4,
        })
      );
      snack.position.set(-0.34 + col * 0.16, sy + 0.095, 0.405);
      group.add(snack);
    }
  }

  // Front glass cover
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 1.28), glassMat);
  frontGlass.position.set(-0.1, 1.24, 0.435);
  frontGlass.userData.noShadow = true;
  group.add(frontGlass);

  // Keypad panel & glowing green display
  const keypad = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.45, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
  );
  keypad.position.set(0.39, 1.15, 0.39);
  const display = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.08, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 1.1 })
  );
  display.position.set(0.39, 1.32, 0.392);
  group.add(keypad, display);

  // Bottom dispensing slot
  const slot = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.24, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.7 })
  );
  slot.position.set(-0.08, 0.32, 0.385);
  group.add(slot);

  return finalizeStationGroup(group, stationKey, stationConfig, {
    type: 'snacks',
    neonSideMat,
  });
}

function buildWatercooler(stationKey, stationConfig) {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.4 });
  const jugMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.68,
    roughness: 0.12,
    metalness: 0.05,
  });

  // Base dispenser cabinet
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.04, 0.54), bodyMat);
  base.position.y = 0.52;
  group.add(base);

  // Drip recess & taps
  const recess = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.08), trimMat);
  recess.position.set(0, 0.76, 0.24);
  const tapCold = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.06, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6 })
  );
  tapCold.position.set(-0.08, 0.85, 0.29);
  const tapHot = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.06, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xef4444 })
  );
  tapHot.position.set(0.08, 0.85, 0.29);
  group.add(recess, tapCold, tapHot);

  // Collar + Translucent blue 5-gallon water jug
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.08, 12), trimMat);
  collar.position.y = 1.08;
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.52, 16), jugMat);
  jug.position.y = 1.38;
  const jugTop = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.1, 16), jugMat);
  jugTop.position.y = 1.69;
  group.add(collar, jug, jugTop);

  // Paper cup dispenser tube on side
  const cupTube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 10), trimMat);
  cupTube.position.set(0.32, 0.86, 0.05);
  group.add(cupTube);

  return finalizeStationGroup(group, stationKey, stationConfig, {
    type: 'watercooler',
  });
}

function buildWhiteboard(stationKey, stationConfig) {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.65 });

  // Standing rolling legs
  for (const lx of [-1.25, 1.25]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.85, 0.08), frameMat);
    leg.position.set(lx, 0.925, 0);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.65), frameMat);
    foot.position.set(lx, 0.03, 0);
    group.add(leg, foot);
  }

  // Board backing frame
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(2.64, 1.38, 0.08), frameMat);
  boardFrame.position.set(0, 1.26, 0);
  group.add(boardFrame);

  // Strategy diagram texture on front (and subtle back)
  const wbTex = getWhiteboardTexture();
  const wbMat = new THREE.MeshStandardMaterial({
    map: wbTex,
    roughness: 0.25,
    metalness: 0.05,
  });
  const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.24), wbMat);
  frontFace.position.set(0, 1.26, 0.044);
  frontFace.userData.noShadow = true;
  group.add(frontFace);

  // Marker tray & colorful markers
  const tray = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.14), frameMat);
  tray.position.set(0, 0.56, 0.08);
  group.add(tray);

  const markerColors = [0xef4444, 0x3b82f6, 0x10b981, 0x0f172a];
  for (let i = 0; i < markerColors.length; i++) {
    const marker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8),
      new THREE.MeshStandardMaterial({ color: markerColors[i] })
    );
    marker.rotation.z = Math.PI / 2;
    marker.position.set(-0.35 + i * 0.2, 0.595, 0.1);
    group.add(marker);
  }

  return finalizeStationGroup(group, stationKey, stationConfig, {
    type: 'whiteboard',
  });
}

function buildServerRack(stationKey, stationConfig) {
  const group = new THREE.Group();

  const rackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.55 });
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.65 });

  // Tall 42U server cabinet
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.34, 0.9), rackMat);
  cabinet.position.y = 1.17;
  group.add(cabinet);

  // Side neon accent bars
  const sideGlowMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 0.8,
  });
  const sideBarL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.2, 0.04), sideGlowMat);
  sideBarL.position.set(-0.57, 1.17, 0.44);
  const sideBarR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.2, 0.04), sideGlowMat);
  sideBarR.position.set(0.57, 1.17, 0.44);
  group.add(sideBarL, sideBarR);

  // Stacked server blades & blinking LEDs
  const leds = [];
  const ledColors = [0x22d3ee, 0x34d399, 0xfbbf24, 0x818cf8, 0xf43f5e];

  for (let u = 0; u < 7; u++) {
    const uy = 0.34 + u * 0.28;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.2, 0.06), bladeMat);
    blade.position.set(0, uy, 0.45);
    group.add(blade);

    // 3 LED indicators per blade
    for (let j = 0; j < 3; j++) {
      const col = ledColors[(u + j * 2) % ledColors.length];
      const ledMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.2,
      });
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.03), ledMat);
      led.position.set(-0.34 + j * 0.22 + (u % 2) * 0.1, uy + 0.02, 0.485);
      led.userData.noShadow = true;
      group.add(led);
      leds.push({ mat: ledMat, phase: u * 1.3 + j * 2.1, speed: 3.0 + ((u + j) % 4) * 1.4 });
    }
  }

  return finalizeStationGroup(group, stationKey, stationConfig, {
    type: 'server',
    leds,
  });
}

function buildLounge(stationKey, stationConfig) {
  const group = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.4 });

  // Low Scandinavian round coffee table
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 20), woodMat);
  tableTop.position.set(0, 0.36, 0);
  group.add(tableTop);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.34, 8), legMat);
    leg.position.set(Math.cos(a) * 0.32, 0.17, Math.sin(a) * 0.32);
    group.add(leg);
  }

  // Mini tabletop succulent
  const miniPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.06, 0.1, 10),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
  );
  miniPot.position.set(0.08, 0.44, -0.05);
  const miniPlant = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.085, 0),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.6 })
  );
  miniPlant.position.set(0.08, 0.52, -0.05);
  group.add(miniPot, miniPlant);

  // Two plump stylized low-poly beanbag chairs
  const beanbagSpecs = [
    { x: -0.92, z: -0.18, color: 0xf97316, rotY: 0.5 },
    { x: 0.88, z: 0.24, color: 0x0ea5e9, rotY: -2.2 },
  ];

  for (const bb of beanbagSpecs) {
    const bbGroup = new THREE.Group();
    bbGroup.position.set(bb.x, 0, bb.z);
    bbGroup.rotation.y = bb.rotY;

    const fabricMat = new THREE.MeshStandardMaterial({ color: bb.color, roughness: 0.88 });
    const baseBag = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), fabricMat);
    baseBag.scale.set(1.1, 0.65, 1.05);
    baseBag.position.y = 0.28;

    const backPuff = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), fabricMat);
    backPuff.scale.set(1.0, 1.05, 0.78);
    backPuff.position.set(0, 0.52, -0.22);

    bbGroup.add(baseBag, backPuff);
    group.add(bbGroup);
  }

  return finalizeStationGroup(group, stationKey, stationConfig, {
    type: 'lounge',
  });
}

function buildPlantsCluster(stationKey, stationConfig) {
  const group = new THREE.Group();

  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.75 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2f2f, roughness: 0.95 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.55 });
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.5 });

  const planters = [
    { x: -0.24, z: -0.1, r: 0.28, h: 0.48, mat: terracottaMat, leaves: 8, scale: 1.0 },
    { x: 0.3, z: 0.16, r: 0.22, h: 0.36, mat: ceramicMat, leaves: 6, scale: 0.78 },
  ];

  for (const p of planters) {
    const sub = new THREE.Group();
    sub.position.set(p.x, 0, p.z);

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r * 0.76, p.h, 12), p.mat);
    pot.position.y = p.h / 2;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.9, p.r * 0.9, 0.04, 12), soilMat);
    soil.position.y = p.h - 0.01;
    sub.add(pot, soil);

    for (let i = 0; i < p.leaves; i++) {
      const angle = (i / p.leaves) * Math.PI * 2;
      const frond = new THREE.Group();
      frond.position.y = p.h;
      frond.rotation.y = angle;

      const leaf = new THREE.Mesh(
        new THREE.ConeGeometry(0.18 * p.scale, 0.78 * p.scale, 5),
        i % 2 === 0 ? leafDark : leafLight
      );
      leaf.scale.set(1.0, 1.0, 0.2);
      leaf.position.set(0, 0.34 * p.scale, 0.16 * p.scale);
      leaf.rotation.x = 0.42 + (i % 3) * 0.14;
      frond.add(leaf);
      sub.add(frond);
    }

    group.add(sub);
  }

  return finalizeStationGroup(group, stationKey, stationConfig, {
    type: 'plants',
  });
}

function buildArcadeCabinet(stationKey, stationConfig) {
  const group = new THREE.Group();

  const cabMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.45, metalness: 0.3 });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xe879f9,
    emissive: 0xd946ef,
    emissiveIntensity: 1.0,
  });

  // Lower cabinet body
  const lower = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.0, 0.84), cabMat);
  lower.position.y = 0.5;
  group.add(lower);

  // Upper CRT housing
  const upper = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.95, 0.68), cabMat);
  upper.position.set(0, 1.46, -0.08);
  group.add(upper);

  // Top marquee overhang
  const marqueeBox = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.24, 0.78), cabMat);
  marqueeBox.position.set(0, 1.98, 0.02);
  group.add(marqueeBox);

  const marqueeTex = getArcadeMarqueeTexture();
  const marqueeMat = new THREE.MeshStandardMaterial({
    map: marqueeTex,
    emissiveMap: marqueeTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.95,
  });
  const marqueeFace = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.18), marqueeMat);
  marqueeFace.position.set(0, 1.98, 0.415);
  marqueeFace.userData.noShadow = true;
  group.add(marqueeFace);

  // Glowing neon side trim
  const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.92, 0.04), trimMat);
  trimL.position.set(-0.46, 1.0, 0.4);
  const trimR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.92, 0.04), trimMat);
  trimR.position.set(0.46, 1.0, 0.4);
  group.add(trimL, trimR);

  // Angled glowing CRT screen
  const screenTex = getArcadeScreenTexture();
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissiveMap: screenTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.62), screenMat);
  screen.position.set(0, 1.42, 0.28);
  screen.rotation.x = -0.18;
  screen.userData.noShadow = true;
  group.add(screen);

  // Control deck with joystick & buttons
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.34), cabMat);
  deck.position.set(0, 1.02, 0.34);
  deck.rotation.x = 0.12;
  group.add(deck);

  const stickShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8 })
  );
  stickShaft.position.set(-0.2, 1.12, 0.36);
  const stickBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.036, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.5 })
  );
  stickBall.position.set(-0.2, 1.17, 0.36);
  group.add(stickShaft, stickBall);

  const btnColors = [0x38bdf8, 0xfacc15, 0x34d399];
  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.025, 10),
      new THREE.MeshStandardMaterial({ color: btnColors[i], emissive: btnColors[i], emissiveIntensity: 0.6 })
    );
    btn.position.set(0.06 + i * 0.09, 1.08, 0.37);
    group.add(btn);
  }

  return finalizeStationGroup(group, stationKey, stationConfig, {
    type: 'arcade',
    screenMat,
    marqueeMat,
    trimMat,
  });
}

function buildPingPongTable(stationKey, stationConfig) {
  const group = new THREE.Group();

  const tableMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.1 });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.6 });
  const netMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.72,
    roughness: 0.6,
  });

  // Table surface
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.07, 1.36), tableMat);
  tableTop.position.y = 0.76;
  group.add(tableTop);

  // White boundary lines & center line
  const lineN = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.008, 0.03), lineMat);
  lineN.position.set(0, 0.8, -0.65);
  const lineS = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.008, 0.03), lineMat);
  lineS.position.set(0, 0.8, 0.65);
  const lineW = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 1.32), lineMat);
  lineW.position.set(-1.19, 0.8, 0);
  const lineE = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 1.32), lineMat);
  lineE.position.set(1.19, 0.8, 0);
  const centerLine = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.008, 0.022), lineMat);
  centerLine.position.set(0, 0.8, 0);
  group.add(lineN, lineS, lineW, lineE, centerLine);

  // Folding metal legs
  const legPos = [
    [-0.95, -0.52],
    [0.95, -0.52],
    [-0.95, 0.52],
    [0.95, 0.52],
  ];
  for (const [lx, lz] of legPos) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.06), frameMat);
    leg.position.set(lx, 0.37, lz);
    group.add(leg);
  }
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 0.05), frameMat);
  crossBar.position.set(0, 0.32, 0);
  group.add(crossBar);

  // Net & posts
  const net = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 1.42), netMat);
  net.position.set(0, 0.88, 0);
  const postN = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8), frameMat);
  postN.position.set(0, 0.88, -0.72);
  const postS = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8), frameMat);
  postS.position.set(0, 0.88, 0.72);
  group.add(net, postN, postS);

  // Two paddles (left & right)
  const makePaddle = (x, color) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(x, 0.92, 0);
    const blade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.02, 12),
      new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
    );
    blade.rotation.z = Math.PI / 2;
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.022, 0.14, 8),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 })
    );
    handle.position.y = -0.14;
    pGroup.add(blade, handle);
    return pGroup;
  };
  const paddleL = makePaddle(-1.12, 0xef4444);
  const paddleR = makePaddle(1.12, 0x1e293b);
  group.add(paddleL, paddleR);

  // Animated bouncing ping pong ball
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.5 })
  );
  ball.position.set(0, 1.0, 0);
  group.add(ball);

  return finalizeStationGroup(group, stationKey, stationConfig, {
    type: 'pingpong',
    ball,
    paddleL,
    paddleR,
  });
}

function buildDiscoBall(stationKey, stationConfig) {
  const group = new THREE.Group();

  const rodMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), rodMat);
  rod.position.y = 4.35;
  group.add(rod);

  // Faceted mirror ball (flatShading for sparkling faceted reflections)
  const ballMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: 0x818cf8,
    emissiveIntensity: 0.35,
    metalness: 0.95,
    roughness: 0.08,
    flatShading: true,
  });
  const discoBall = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), ballMat);
  discoBall.position.y = 3.72;
  group.add(discoBall);

  // Rotating colored light beam cones radiating downward
  const beamsGroup = new THREE.Group();
  beamsGroup.position.y = 3.72;

  const beamColors = [0xf472b6, 0x38bdf8, 0xfacc15, 0x34d399, 0xa855f7, 0xfb7185];
  const beamMats = [];

  for (let i = 0; i < beamColors.length; i++) {
    const angle = (i / beamColors.length) * Math.PI * 2;
    const beamMat = new THREE.MeshBasicMaterial({
      color: beamColors[i],
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    beamMats.push(beamMat);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 4.2, 10, 1, true), beamMat);
    cone.userData.noShadow = true;

    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    cone.position.set(0, -2.1, 0);
    pivot.rotation.z = 0.52 + (i % 2) * 0.22;
    pivot.add(cone);
    beamsGroup.add(pivot);
  }
  group.add(beamsGroup);

  return finalizeStationGroup(group, stationKey, stationConfig, {
    type: 'disco',
    discoBall,
    ballMat,
    beamsGroup,
    beamMats,
  });
}

function buildFallbackStation(stationKey, stationConfig) {
  const group = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.9, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5 })
  );
  box.position.y = 0.45;
  group.add(box);
  return finalizeStationGroup(group, stationKey, stationConfig, { type: 'default' });
}

// ============================================================================
// Required Public Exports
// ============================================================================

/**
 * Creates a stylized low-poly 3D mesh group for any station in CONFIG.STATIONS.
 * @param {string} stationKey
 * @param {object} stationConfig
 * @returns {THREE.Group}
 */
export function createStationMesh(stationKey, stationConfig) {
  if (!stationConfig) {
    return buildFallbackStation(stationKey, { id: stationKey, type: 'decor' });
  }

  if (stationConfig.type === 'work') {
    return buildWorkDesk(stationKey, stationConfig);
  }

  switch (stationConfig.id) {
    case 'coffee':
      return buildCoffeeBar(stationKey, stationConfig);
    case 'snacks':
      return buildSnackVendingMachine(stationKey, stationConfig);
    case 'watercooler':
      return buildWatercooler(stationKey, stationConfig);
    case 'whiteboard':
      return buildWhiteboard(stationKey, stationConfig);
    case 'server':
      return buildServerRack(stationKey, stationConfig);
    case 'lounge':
      return buildLounge(stationKey, stationConfig);
    case 'plants':
      return buildPlantsCluster(stationKey, stationConfig);
    case 'arcade':
      return buildArcadeCabinet(stationKey, stationConfig);
    case 'pingpong':
      return buildPingPongTable(stationKey, stationConfig);
    case 'disco':
      return buildDiscoBall(stationKey, stationConfig);
    default:
      return buildFallbackStation(stationKey, stationConfig);
  }
}

/**
 * Animates all interactive furniture meshes each frame.
 * @param {Map<string, THREE.Group> | Record<string, THREE.Group>} stationMeshesMap
 * @param {Array} agents
 * @param {number} dt
 * @param {number} time
 * @param {object} state
 */
export function updateFurnitureMeshes(stationMeshesMap, agents = [], dt = 0.016, time = 0, state = {}) {
  if (!stationMeshesMap) return;

  const entries = stationMeshesMap instanceof Map
    ? Array.from(stationMeshesMap.entries())
    : Object.entries(stationMeshesMap);

  const agentList = Array.isArray(agents) ? agents : [];
  const partyActive = Boolean(state && (state.partyMode || state.discoActive));

  for (const [stationKey, meshGroup] of entries) {
    if (!meshGroup || !meshGroup.userData || !meshGroup.userData.anim) continue;
    const anim = meshGroup.userData.anim;

    if (anim.type === 'work') {
      // Detect if any agent is currently working at this desk
      let isWorkingHere = false;
      const gx = meshGroup.position.x;
      const gz = meshGroup.position.z;

      for (const a of agentList) {
        if (a.status !== 'working') continue;
        if (a.assignedDesk === stationKey || a.deskKey === stationKey) {
          isWorkingHere = true;
          break;
        }
        // Fallback: check spatial proximity using shared 2D -> 3D mapping
        if (typeof a.x === 'number' && typeof a.y === 'number') {
          const ax = (a.x - 600) / 50;
          const az = (a.y - 350) / 50;
          const distSq = (ax - gx) * (ax - gx) + (az - gz) * (az - gz);
          if (distSq < 2.25) {
            isWorkingHere = true;
            break;
          }
        }
      }

      const targetIntensity = isWorkingHere
        ? 1.05 + 0.25 * Math.sin(time * 9.0 + gx)
        : 0.35;

      for (const mat of anim.monitorMats) {
        mat.emissiveIntensity += (targetIntensity - mat.emissiveIntensity) * Math.min(1, dt * 8);
      }
      if (anim.lampBulbMat) {
        anim.lampBulbMat.emissiveIntensity = isWorkingHere ? 1.35 : 0.65;
      }
      if (anim.kbGlowMat) {
        anim.kbGlowMat.emissiveIntensity = isWorkingHere
          ? 1.1 + 0.4 * Math.sin(time * 14.0 + gz)
          : 0.45;
      }
    } else if (anim.type === 'coffee') {
      for (const puff of anim.steamPuffs) {
        const cycle = (time * 0.55 + puff.userData.phase) % 1;
        puff.position.y = 1.52 + cycle * 0.72;
        puff.position.x = puff.userData.baseX + Math.sin(time * 2.5 + puff.userData.phase * 10) * 0.06;
        puff.scale.setScalar(0.65 + cycle * 1.15);
        puff.material.opacity = Math.sin(cycle * Math.PI) * 0.42;
      }
    } else if (anim.type === 'server') {
      for (const led of anim.leds) {
        const blink = Math.sin(time * led.speed + led.phase) > 0.1 ? 1.5 : 0.15;
        led.mat.emissiveIntensity = blink;
      }
    } else if (anim.type === 'arcade') {
      const pulse = 0.75 + 0.35 * Math.sin(time * 4.5);
      anim.screenMat.emissiveIntensity = pulse;
      anim.marqueeMat.emissiveIntensity = 0.85 + 0.25 * Math.cos(time * 3.0);
      anim.trimMat.emissiveIntensity = 0.8 + 0.4 * Math.sin(time * 5.0);
    } else if (anim.type === 'pingpong') {
      // Smooth continuous ping-pong rally arc across the net
      const rally = time * 3.4;
      const bx = Math.sin(rally) * 0.96;
      const by = 0.84 + Math.abs(Math.cos(rally)) * 0.34;
      const bz = Math.sin(rally * 0.5) * 0.28;
      anim.ball.position.set(bx, by, bz);

      // Subtle responsive paddle swing
      anim.paddleL.position.z = bz * 0.65;
      anim.paddleL.rotation.z = Math.sin(rally) < -0.6 ? 0.35 : 0.05;
      anim.paddleR.position.z = bz * 0.65;
      anim.paddleR.rotation.z = Math.sin(rally) > 0.6 ? -0.35 : -0.05;
    } else if (anim.type === 'disco') {
      const spinSpeed = partyActive ? 2.4 : 0.65;
      anim.discoBall.rotation.y += dt * spinSpeed;
      anim.beamsGroup.rotation.y -= dt * (spinSpeed * 1.25);

      anim.ballMat.emissiveIntensity = partyActive
        ? 0.9 + 0.4 * Math.sin(time * 8.0)
        : 0.3;

      const targetBeamOpacity = partyActive ? 0.28 : 0.09;
      for (let i = 0; i < anim.beamMats.length; i++) {
        const bm = anim.beamMats[i];
        bm.opacity = partyActive
          ? targetBeamOpacity + 0.1 * Math.sin(time * 7.0 + i)
          : targetBeamOpacity;
      }
    }
  }
}
