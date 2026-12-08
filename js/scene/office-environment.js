// Agent Office - Stylized 3D Diorama Environment & Architectural Lighting
import * as THREE from 'three';

/**
 * Helper: create a procedural canvas texture for the main office floor.
 */
function createMainFloorTexture(isDay = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base color
  ctx.fillStyle = isDay ? '#cbd5e1' : '#1b2436';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural tile/plank variation
  const tileSize = 64;
  for (let y = 0; y < 512; y += tileSize) {
    for (let x = 0; x < 512; x += tileSize) {
      const shade = ((x / tileSize + y / tileSize) % 2 === 0) ? 1 : -1;
      ctx.fillStyle = isDay
        ? (shade > 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.04)')
        : (shade > 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.06)');
      ctx.fillRect(x, y, tileSize, tileSize);
    }
  }

  // Crisp subtle grid lines
  ctx.strokeStyle = isDay ? 'rgba(30, 41, 59, 0.1)' : 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += tileSize) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Helper: procedural checkered ceramic tile texture for the Kitchen/Break zone.
 */
function createKitchenTileTexture(isDay = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const size = 64;
  for (let y = 0; y < 256; y += size) {
    for (let x = 0; x < 256; x += size) {
      const even = ((x / size) + (y / size)) % 2 === 0;
      if (isDay) {
        ctx.fillStyle = even ? '#e2e8f0' : '#cbd5e1';
      } else {
        ctx.fillStyle = even ? '#263248' : '#1e293b';
      }
      ctx.fillRect(x, y, size, size);
      ctx.strokeStyle = isDay ? 'rgba(148,163,184,0.35)' : 'rgba(56,189,248,0.08)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Helper: procedural glowing city skyscraper window texture.
 */
function createSkylineWindowTexture(accentHex = '#38bdf8') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090d1a';
  ctx.fillRect(0, 0, 128, 256);

  const cols = 6;
  const rows = 14;
  const padX = 5;
  const padY = 5;
  const cellW = 128 / cols;
  const cellH = 256 / rows;

  const palette = [accentHex, '#e0f2fe', '#f472b6', '#fbbf24', '#818cf8'];

  // Deterministic pseudo-random based on accentHex
  let seed = 0;
  for (let i = 0; i < accentHex.length; i++) seed += accentHex.charCodeAt(i) * (i + 7);
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 1; r < rows - 1; r++) {
    for (let c = 0; c < cols; c++) {
      if (rand() > 0.42) {
        ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
        ctx.globalAlpha = 0.55 + rand() * 0.45;
        ctx.fillRect(
          c * cellW + padX * 0.5,
          r * cellH + padY * 0.5,
          cellW - padX,
          cellH - padY
        );
      }
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Helper: procedural glowing sign texture ("AGENT OFFICE" or "EXIT").
 */
function createSignTexture(text, bgColor, textColor, borderColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.font = 'bold 54px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = textColor;
  ctx.shadowBlur = 18;
  ctx.fillStyle = textColor;
  ctx.fillText(text, 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Helper: create a small decorative corner plant for the environment.
 */
function createCornerPlant(x, z, scale = 1.0) {
  const plant = new THREE.Group();
  plant.position.set(x, 0, z);
  plant.scale.setScalar(scale);

  const potMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65, metalness: 0.05 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2f2f, roughness: 0.95 });
  const leafMatA = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.55 });
  const leafMatB = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.6 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.52, 12), potMat);
  pot.position.y = 0.26;
  pot.castShadow = true;
  pot.receiveShadow = true;
  plant.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.05, 12), soilMat);
  soil.position.y = 0.5;
  plant.add(soil);

  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const frond = new THREE.Group();
    frond.position.y = 0.52;
    frond.rotation.y = angle;

    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.72, 5),
      i % 2 === 0 ? leafMatA : leafMatB
    );
    leaf.scale.set(1.0, 1.0, 0.22);
    leaf.position.set(0, 0.34, 0.14);
    leaf.rotation.x = 0.45 + (i % 3) * 0.12;
    leaf.castShadow = true;
    frond.add(leaf);
    plant.add(frond);
  }

  return plant;
}

/**
 * Helper: build a glowing perimeter border strip on the floor around a zone.
 */
function createZoneBorder(width, depth, colorHex, y = 0.022) {
  const group = new THREE.Group();
  const thickness = 0.05;
  const height = 0.012;
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.75,
    roughness: 0.3,
    metalness: 0.2,
    transparent: true,
    opacity: 0.85,
  });

  const north = new THREE.Mesh(new THREE.BoxGeometry(width, height, thickness), mat);
  north.position.set(0, y, -depth / 2);
  const south = new THREE.Mesh(new THREE.BoxGeometry(width, height, thickness), mat);
  south.position.set(0, y, depth / 2);
  const west = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, depth), mat);
  west.position.set(-width / 2, y, 0);
  const east = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, depth), mat);
  east.position.set(width / 2, y, 0);

  group.add(north, south, west, east);
  return { group, material: mat };
}

/**
 * Main export: creates the stylized 3D cyber-startup office diorama environment.
 * @param {THREE.Scene} scene
 */
export function createOfficeEnvironment(scene) {
  const group = new THREE.Group();
  group.name = 'OfficeEnvironment';
  scene.add(group);

  // --- 1. Diorama Plinth & Main Floor ---
  const nightFloorTex = createMainFloorTexture(false);
  const dayFloorTex = createMainFloorTexture(true);
  const nightKitchenTex = createKitchenTileTexture(false);
  const dayKitchenTex = createKitchenTileTexture(true);

  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x0b1120,
    roughness: 0.85,
    metalness: 0.2,
  });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(25.0, 0.7, 15.0), plinthMat);
  plinth.position.set(0, -0.36, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

  // Subtle glowing under-rim trim around diorama base
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.6,
    roughness: 0.3,
  });
  const baseRim = new THREE.Mesh(new THREE.BoxGeometry(25.08, 0.06, 15.08), rimMat);
  baseRim.position.set(0, -0.04, 0);
  group.add(baseRim);

  // Main Office Floor (X in [-12, 12], Z in [-7, 7], y = 0)
  const mainFloorMat = new THREE.MeshStandardMaterial({
    map: nightFloorTex,
    roughness: 0.78,
    metalness: 0.08,
  });
  const mainFloor = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), mainFloorMat);
  mainFloor.rotation.x = -Math.PI / 2;
  mainFloor.position.set(0, 0, 0);
  mainFloor.receiveShadow = true;
  group.add(mainFloor);

  // --- 2. Zoned Flooring & Glowing Accents ---
  const zoneGlowMaterials = [];

  // NW Kitchen / Break Tile Zone (covers SNACKS, COFFEE, WATERCOOLER)
  const kitchenMat = new THREE.MeshStandardMaterial({
    map: nightKitchenTex,
    roughness: 0.42,
    metalness: 0.12,
  });
  const kitchenZone = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.02, 4.4), kitchenMat);
  kitchenZone.position.set(-7.8, 0.008, -4.4);
  kitchenZone.receiveShadow = true;
  group.add(kitchenZone);
  const kitchenBorder = createZoneBorder(7.6, 4.4, 0x38bdf8);
  kitchenBorder.group.position.set(-7.8, 0, -4.4);
  group.add(kitchenBorder.group);
  zoneGlowMaterials.push(kitchenBorder.material);

  // West Work Pod Rug (DESK_1..DESK_4)
  const pod1Mat = new THREE.MeshStandardMaterial({
    color: 0x172554,
    roughness: 0.92,
    metalness: 0.02,
  });
  const pod1Rug = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.024, 6.0), pod1Mat);
  pod1Rug.position.set(-6.2, 0.01, 2.8);
  pod1Rug.receiveShadow = true;
  group.add(pod1Rug);
  const pod1Border = createZoneBorder(6.8, 6.0, 0x3b82f6);
  pod1Border.group.position.set(-6.2, 0, 2.8);
  group.add(pod1Border.group);
  zoneGlowMaterials.push(pod1Border.material);

  // East Work Pod Rug (DESK_5..DESK_8)
  const pod2Mat = new THREE.MeshStandardMaterial({
    color: 0x2e1065,
    roughness: 0.92,
    metalness: 0.02,
  });
  const pod2Rug = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.024, 6.0), pod2Mat);
  pod2Rug.position.set(4.2, 0.01, 2.8);
  pod2Rug.receiveShadow = true;
  group.add(pod2Rug);
  const pod2Border = createZoneBorder(6.8, 6.0, 0x8b5cf6);
  pod2Border.group.position.set(4.2, 0, 2.8);
  group.add(pod2Border.group);
  zoneGlowMaterials.push(pod2Border.material);

  // NE Server / Tech Zone (SERVER_RACK)
  const serverFloorMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.35,
    metalness: 0.45,
  });
  const serverPad = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.028, 3.6), serverFloorMat);
  serverPad.position.set(9.4, 0.012, -4.6);
  serverPad.receiveShadow = true;
  group.add(serverPad);
  const serverBorder = createZoneBorder(3.8, 3.6, 0x10b981);
  serverBorder.group.position.set(9.4, 0, -4.6);
  group.add(serverBorder.group);
  zoneGlowMaterials.push(serverBorder.material);

  // SE Lounge Plush Rug (LOUNGE)
  const loungeRugMat = new THREE.MeshStandardMaterial({
    color: 0x7c2d12,
    roughness: 0.96,
    metalness: 0.0,
  });
  const loungeRug = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.03, 3.4), loungeRugMat);
  loungeRug.position.set(9.4, 0.014, 4.9);
  loungeRug.receiveShadow = true;
  group.add(loungeRug);
  const loungeBorder = createZoneBorder(3.8, 3.4, 0xf59e0b);
  loungeBorder.group.position.set(9.4, 0, 4.9);
  group.add(loungeBorder.group);
  zoneGlowMaterials.push(loungeBorder.material);

  // --- 3. Perimeter Walls & Panoramic Windows ---
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.72,
    metalness: 0.15,
  });
  const wallTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.5,
    metalness: 0.45,
  });
  const slatWoodMat = new THREE.MeshStandardMaterial({
    color: 0x784c2c,
    roughness: 0.7,
    metalness: 0.05,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.16,
    roughness: 0.08,
    metalness: 0.15,
    reflectivity: 0.9,
  });

  const wallHeight = 4.3;
  const wallThick = 0.28;

  // North Wall (z = -7.14) — segmented with 3 large panoramic window bays
  // Lower wainscot across entire north wall
  const northLower = new THREE.Mesh(new THREE.BoxGeometry(24.56, 1.05, wallThick), wallMat);
  northLower.position.set(0, 0.525, -7.14);
  northLower.castShadow = true;
  northLower.receiveShadow = true;
  group.add(northLower);

  // Upper header beam across north wall
  const northHeader = new THREE.Mesh(new THREE.BoxGeometry(24.56, 0.55, wallThick), wallMat);
  northHeader.position.set(0, wallHeight - 0.275, -7.14);
  northHeader.castShadow = true;
  group.add(northHeader);

  // Structural piers on North Wall
  const northPierXs = [-12.0, -5.2, 5.2, 12.0];
  for (const px of northPierXs) {
    const pierW = (px === -12.0 || px === 12.0) ? 0.56 : 1.1;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(pierW, wallHeight, wallThick + 0.06), wallMat);
    pier.position.set(px, wallHeight / 2, -7.14);
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);

    // Decorative wood acoustic slats on inner piers
    if (pierW > 0.8) {
      for (let s = -2; s <= 2; s++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.11, wallHeight - 0.8, 0.05), slatWoodMat);
        slat.position.set(px + s * 0.18, wallHeight / 2, -6.96);
        group.add(slat);
      }
    }
  }

  // Panoramic glass window panes along North Wall
  const northWindowBays = [
    { x: -8.6, w: 6.2 },
    { x: 0.0, w: 9.3 },
    { x: 8.6, w: 6.2 },
  ];
  for (const bay of northWindowBays) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(bay.w, wallHeight - 1.6), glassMat);
    pane.position.set(bay.x, 1.05 + (wallHeight - 1.6) / 2, -7.14);
    group.add(pane);

    // Slim horizontal mullion bar
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(bay.w, 0.06, 0.08), wallTrimMat);
    mullion.position.set(bay.x, 2.4, -7.14);
    group.add(mullion);
  }

  // Glowing LED cove light strip along top of North Wall
  const coveMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const northCove = new THREE.Mesh(new THREE.BoxGeometry(23.6, 0.06, 0.06), coveMat);
  northCove.position.set(0, wallHeight - 0.56, -6.97);
  group.add(northCove);

  // "AGENT OFFICE" Neon Sign on North Wall Header (above Whiteboard)
  const signTex = createSignTexture('AGENT OFFICE', '#0f172a', '#38bdf8', '#818cf8');
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const wallSign = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.68, 0.08), signMat);
  wallSign.position.set(-0.4, 3.72, -6.96);
  group.add(wallSign);

  // West Wall (x = -12.14) — full-height panoramic glass wall
  const westLower = new THREE.Mesh(new THREE.BoxGeometry(wallThick, 1.05, 14.28), wallMat);
  westLower.position.set(-12.14, 0.525, 0);
  westLower.castShadow = true;
  westLower.receiveShadow = true;
  group.add(westLower);

  const westHeader = new THREE.Mesh(new THREE.BoxGeometry(wallThick, 0.55, 14.28), wallMat);
  westHeader.position.set(-12.14, wallHeight - 0.275, 0);
  westHeader.castShadow = true;
  group.add(westHeader);

  const westPierZs = [-1.6, 4.2, 7.0];
  for (const pz of westPierZs) {
    const pierD = pz === 7.0 ? 0.56 : 0.7;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(wallThick + 0.06, wallHeight, pierD), wallMat);
    pier.position.set(-12.14, wallHeight / 2, pz);
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);
  }

  const westWindowBays = [
    { z: -4.4, d: 4.8 },
    { z: 1.3, d: 5.1 },
    { z: 5.6, d: 2.2 },
  ];
  for (const bay of westWindowBays) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(bay.d, wallHeight - 1.6), glassMat);
    pane.rotation.y = Math.PI / 2;
    pane.position.set(-12.14, 1.05 + (wallHeight - 1.6) / 2, bay.z);
    group.add(pane);
  }

  const westCove = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 13.6), coveMat);
  westCove.position.set(-11.97, wallHeight - 0.56, 0);
  group.add(westCove);

  // East & South Cutaway Architectural Curbs (keep diorama view unobstructed!)
  const eastCurb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 14.24), wallMat);
  eastCurb.position.set(12.12, 0.18, 0);
  eastCurb.receiveShadow = true;
  group.add(eastCurb);

  // South Curb split around the Exit Doorway at (0, 0, 7.2)
  const southCurbLeft = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.36, 0.24), wallMat);
  southCurbLeft.position.set(-6.9, 0.18, 7.12);
  southCurbLeft.receiveShadow = true;
  group.add(southCurbLeft);

  const southCurbRight = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.36, 0.24), wallMat);
  southCurbRight.position.set(6.9, 0.18, 7.12);
  southCurbRight.receiveShadow = true;
  group.add(southCurbRight);

  // --- 4. Exit Doorway at (0, 0, 7.2) ---
  const exitGroup = new THREE.Group();
  exitGroup.position.set(0, 0, 7.2);

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.35,
    metalness: 0.65,
  });
  const doorPostL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 0.26), frameMat);
  doorPostL.position.set(-1.35, 1.175, 0);
  doorPostL.castShadow = true;
  const doorPostR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 0.26), frameMat);
  doorPostR.position.set(1.35, 1.175, 0);
  doorPostR.castShadow = true;
  const doorLintel = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.2, 0.3), frameMat);
  doorLintel.position.set(0, 2.35, 0);
  doorLintel.castShadow = true;

  // Glowing EXIT sign plaque above doorway
  const exitSignTex = createSignTexture('EXIT', '#052e16', '#4ade80', '#22c55e');
  const exitSignMat = new THREE.MeshStandardMaterial({
    map: exitSignTex,
    emissiveMap: exitSignTex,
    emissive: 0xffffff,
    emissiveIntensity: 1.1,
    roughness: 0.3,
  });
  const exitPlaque = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.28, 0.08), exitSignMat);
  exitPlaque.position.set(0, 2.58, 0);

  // Subtle threshold welcome mat
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.02, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 })
  );
  matMesh.position.set(0, 0.01, -0.45);
  matMesh.receiveShadow = true;

  // Glowing threshold strip
  const threshStrip = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.025, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 0.9,
    })
  );
  threshStrip.position.set(0, 0.015, 0);

  exitGroup.add(doorPostL, doorPostR, doorLintel, exitPlaque, matMesh, threshStrip);
  group.add(exitGroup);

  // --- 5. Stylized Neon City Skyline (outside North & West Windows) ---
  const skylineGroup = new THREE.Group();
  const skylineMaterials = [];
  const beaconMeshes = [];

  const skylineAccents = ['#38bdf8', '#f472b6', '#818cf8', '#34d399', '#fbbf24'];
  const windowTextures = skylineAccents.map((hex) => createSkylineWindowTexture(hex));

  // North skyline row
  const northBuildings = [
    { x: -13.5, z: -10.8, w: 2.4, d: 2.2, h: 9.5, t: 0 },
    { x: -10.6, z: -11.5, w: 2.8, d: 2.4, h: 12.0, t: 1 },
    { x: -7.5, z: -10.6, w: 2.2, d: 2.0, h: 8.2, t: 2 },
    { x: -4.8, z: -12.2, w: 3.1, d: 2.6, h: 14.0, t: 0 },
    { x: -1.4, z: -11.0, w: 2.5, d: 2.2, h: 10.5, t: 3 },
    { x: 1.8, z: -12.4, w: 3.0, d: 2.5, h: 13.2, t: 1 },
    { x: 5.0, z: -10.8, w: 2.4, d: 2.2, h: 9.0, t: 4 },
    { x: 8.0, z: -11.8, w: 2.9, d: 2.4, h: 12.5, t: 2 },
    { x: 11.4, z: -10.9, w: 2.6, d: 2.2, h: 10.0, t: 0 },
    { x: 14.2, z: -11.6, w: 2.4, d: 2.2, h: 8.5, t: 3 },
  ];

  // West skyline row
  const westBuildings = [
    { x: -15.8, z: -7.5, w: 2.4, d: 2.6, h: 11.2, t: 2 },
    { x: -16.4, z: -3.8, w: 2.6, d: 2.8, h: 13.0, t: 0 },
    { x: -15.6, z: 0.2, w: 2.2, d: 2.5, h: 9.2, t: 1 },
    { x: -16.2, z: 4.0, w: 2.5, d: 2.7, h: 11.5, t: 4 },
    { x: -15.5, z: 7.4, w: 2.2, d: 2.4, h: 8.4, t: 3 },
  ];

  const allBuildings = [...northBuildings, ...westBuildings];
  for (let i = 0; i < allBuildings.length; i++) {
    const b = allBuildings[i];
    const tex = windowTextures[b.t % windowTextures.length];
    const bMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      map: tex,
      emissiveMap: tex,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.65,
      metalness: 0.25,
    });
    skylineMaterials.push(bMat);

    const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), bMat);
    mesh.position.set(b.x, b.h / 2 - 4.2, b.z);
    skylineGroup.add(mesh);

    // Rooftop neon spire/beacon on taller buildings
    if (b.h > 10.5) {
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.05, 1.4, 6),
        wallTrimMat
      );
      spire.position.set(b.x, b.h - 4.2 + 0.7, b.z);
      skylineGroup.add(spire);

      const beaconMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf43f5e : 0x38bdf8,
      });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), beaconMat);
      beacon.position.set(b.x, b.h - 4.2 + 1.42, b.z);
      beacon.userData.phase = i * 1.1;
      skylineGroup.add(beacon);
      beaconMeshes.push(beacon);
    }
  }
  group.add(skylineGroup);

  // Decorative corner plants for extra life
  group.add(createCornerPlant(-11.2, 6.1, 1.05));
  group.add(createCornerPlant(11.1, 6.0, 1.0));
  group.add(createCornerPlant(-4.3, -6.2, 0.85));

  // --- 6. Toggleable 3D Placement Grid (20px = 0.4 units) ---
  const gridPoints = [];
  const step = 0.4;
  const gridY = 0.032;
  const minX = -12;
  const maxX = 12;
  const minZ = -7;
  const maxZ = 7;

  for (let x = minX; x <= maxX + 0.001; x += step) {
    gridPoints.push(x, gridY, minZ, x, gridY, maxZ);
  }
  for (let z = minZ; z <= maxZ + 0.001; z += step) {
    gridPoints.push(minX, gridY, z, maxX, gridY, z);
  }

  const gridGeom = new THREE.BufferGeometry();
  gridGeom.setAttribute('position', new THREE.Float32BufferAttribute(gridPoints, 3));
  const gridMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.42,
  });
  const editGrid = new THREE.LineSegments(gridGeom, gridMat);
  editGrid.visible = false;
  editGrid.name = 'EditPlacementGrid';
  group.add(editGrid);

  // --- 7. Architectural Lighting ---
  const hemiLight = new THREE.HemisphereLight(0x818cf8, 0x0f172a, 0.75);
  hemiLight.position.set(0, 14, 0);
  group.add(hemiLight);

  // Key directional light with crisp soft shadows
  const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.35);
  keyLight.position.set(11, 18, 12);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 45;
  keyLight.shadow.camera.left = -16;
  keyLight.shadow.camera.right = 16;
  keyLight.shadow.camera.top = 12;
  keyLight.shadow.camera.bottom = -12;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.025;
  group.add(keyLight);

  // Cool rim / fill light from the NW skyline side
  const rimLight = new THREE.DirectionalLight(0x818cf8, 0.55);
  rimLight.position.set(-14, 9, -12);
  group.add(rimLight);

  // Warm accent point light over Lounge & East side
  const warmAccentLight = new THREE.PointLight(0xf59e0b, 1.6, 13, 1.5);
  warmAccentLight.position.set(8.8, 3.2, 4.4);
  group.add(warmAccentLight);

  // Cool cyan accent light over West Work Pod & Kitchen
  const coolAccentLight = new THREE.PointLight(0x38bdf8, 1.5, 15, 1.5);
  coolAccentLight.position.set(-6.5, 3.4, -1.5);
  group.add(coolAccentLight);

  // --- 8. Disco Party Mode Lights ---
  let discoActive = false;
  const discoRig = new THREE.Group();
  discoRig.position.set(0, 3.8, 0);
  discoRig.visible = false;

  const discoColors = [0xf472b6, 0x38bdf8, 0xfacc15];
  const discoLights = [];
  for (let i = 0; i < discoColors.length; i++) {
    const pLight = new THREE.PointLight(discoColors[i], 3.2, 18, 1.3);
    const angle = (i / discoColors.length) * Math.PI * 2;
    pLight.position.set(Math.cos(angle) * 4.5, 0, Math.sin(angle) * 3.5);
    discoRig.add(pLight);
    discoLights.push(pLight);
  }
  group.add(discoRig);

  // --- Theme & Control API ---
  let currentTheme = 'night';

  function setTheme(themeName) {
    const isDay = themeName === 'day';
    currentTheme = isDay ? 'day' : 'night';

    if (isDay) {
      scene.background = new THREE.Color(0xcce4f7);
      scene.fog = new THREE.FogExp2(0xcce4f7, 0.011);

      hemiLight.color.setHex(0xffffff);
      hemiLight.groundColor.setHex(0x94a3b8);
      hemiLight.intensity = 1.15;

      keyLight.color.setHex(0xfffbeb);
      keyLight.intensity = 1.85;

      rimLight.color.setHex(0x93c5fd);
      rimLight.intensity = 0.5;

      warmAccentLight.intensity = 0.45;
      coolAccentLight.intensity = 0.35;

      mainFloorMat.map = dayFloorTex;
      mainFloorMat.needsUpdate = true;
      kitchenMat.map = dayKitchenTex;
      kitchenMat.needsUpdate = true;

      wallMat.color.setHex(0xe2e8f0);
      plinthMat.color.setHex(0x475569);
      pod1Mat.color.setHex(0x3b82f6);
      pod2Mat.color.setHex(0x7c3aed);
      loungeRugMat.color.setHex(0xd97706);

      coveMat.emissiveIntensity = 0.35;
      rimMat.emissiveIntensity = 0.25;
      signMat.emissiveIntensity = 0.45;
      glassMat.opacity = 0.22;

      for (const m of skylineMaterials) {
        m.color.setHex(0x64748b);
        m.emissiveIntensity = 0.12;
      }
      for (const zm of zoneGlowMaterials) {
        zm.emissiveIntensity = 0.3;
      }
    } else {
      scene.background = new THREE.Color(0x070b18);
      scene.fog = new THREE.FogExp2(0x070b18, 0.014);

      hemiLight.color.setHex(0x818cf8);
      hemiLight.groundColor.setHex(0x0f172a);
      hemiLight.intensity = 0.75;

      keyLight.color.setHex(0xe0f2fe);
      keyLight.intensity = 1.35;

      rimLight.color.setHex(0x818cf8);
      rimLight.intensity = 0.55;

      warmAccentLight.intensity = 1.6;
      coolAccentLight.intensity = 1.5;

      mainFloorMat.map = nightFloorTex;
      mainFloorMat.needsUpdate = true;
      kitchenMat.map = nightKitchenTex;
      kitchenMat.needsUpdate = true;

      wallMat.color.setHex(0x1e293b);
      plinthMat.color.setHex(0x0b1120);
      pod1Mat.color.setHex(0x172554);
      pod2Mat.color.setHex(0x2e1065);
      loungeRugMat.color.setHex(0x7c2d12);

      coveMat.emissiveIntensity = 1.4;
      rimMat.emissiveIntensity = 0.6;
      signMat.emissiveIntensity = 0.9;
      glassMat.opacity = 0.16;

      for (const m of skylineMaterials) {
        m.color.setHex(0x0f172a);
        m.emissiveIntensity = 0.85;
      }
      for (const zm of zoneGlowMaterials) {
        zm.emissiveIntensity = 0.75;
      }
    }
  }

  function setDiscoActive(active) {
    discoActive = Boolean(active);
    discoRig.visible = discoActive;
  }

  function setEditGridVisible(visible) {
    editGrid.visible = Boolean(visible);
  }

  function update(dt, time) {
    // Subtle rooftop beacon blink in skyline
    for (const beacon of beaconMeshes) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.6 + beacon.userData.phase);
      beacon.scale.setScalar(0.75 + pulse * 0.45);
    }

    // Subtle breathing glow on edit grid when visible
    if (editGrid.visible) {
      gridMat.opacity = 0.34 + 0.16 * Math.sin(time * 3.5);
    }

    // Disco party lights spin & color pulse
    if (discoActive) {
      discoRig.rotation.y = time * 2.2;
      for (let i = 0; i < discoLights.length; i++) {
        const l = discoLights[i];
        l.intensity = 2.6 + 1.4 * Math.sin(time * 6.0 + i * 2.1);
      }
    }
  }

  // Initialize default theme ('night')
  setTheme('night');

  return {
    group,
    setTheme,
    setDiscoActive,
    setEditGridVisible,
    update,
  };
}
