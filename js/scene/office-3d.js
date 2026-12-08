// Agent Office - Stylized 3D Three.js Diorama Engine
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { CONFIG } from '../config.js';
import { sound } from '../audio.js';
import { createOfficeEnvironment } from './office-environment.js';
import { createStationMesh, updateFurnitureMeshes } from './office-furniture.js';
import { createAgentMesh, updateAgentMesh } from './agent-mesh.js';

const DECOR_STATION_MAP = {
  ARCADE: 'arcade_cabinet',
  PINGPONG: 'pingpong_table',
  DISCO_BALL: 'disco_ball'
};

const INTERACTIVE_STATION_IDS = new Set([
  'coffee',
  'arcade',
  'pingpong',
  'disco',
  'whiteboard'
]);

const CAMERA_PRESETS = {
  iso: { pos: new THREE.Vector3(0, 17.5, 20.0), target: new THREE.Vector3(0, 0.2, 0.3) },
  top: { pos: new THREE.Vector3(0, 26.5, 0.05), target: new THREE.Vector3(0, 0, 0) },
  front: { pos: new THREE.Vector3(0, 8.2, 21.5), target: new THREE.Vector3(0, 0.9, -0.6) }
};

function to3D(x, y) {
  return {
    wx: (x - 600) / 50,
    wz: (y - 350) / 50
  };
}

function to2D(wx, wz) {
  return {
    x: Math.round(wx * 50 + 600),
    y: Math.round(wz * 50 + 350)
  };
}

function lerpAngle(current, target, alpha) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

export class Office3DEngine {
  constructor(containerElement, onSelectAgent, onStationInteract = null) {
    this.container = containerElement;
    this.onSelectAgent = onSelectAgent;
    this.onStationInteract = onStationInteract;

    this.agents = [];
    this.agentEntries = new Map(); // agentId -> { group, labelObj, el, speechEl, thinkingEl, nameplateEl, currentYaw, lastSpeechKey }
    this.stationMeshes = new Map(); // stationKey -> THREE.Group
    this.purchasedDecor = [];

    this.selectedAgentId = null;
    this.hoveredAgentId = null;
    this.hoveredStationKey = null;
    this.time = 0;
    this.theme = 'night';

    // Party & interactive states
    this.partyMode = false;
    this.partyTimer = 0;
    this.pingPongMatchActive = false;
    this.pingPongTimer = 0;

    // 3D Layout Editor state
    this.editLayoutMode = false;
    this.draggingStationKey = null;
    this.dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.dragOffset = new THREE.Vector3();

    // Pointer tracking
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };
    this.isPointerDown = false;

    // Camera transition
    this.cameraTransition = null;

    // 3D floating particles (typing sparks, coffee bursts)
    this.particles = [];
    this.particleGeo = new THREE.SphereGeometry(0.055, 6, 6);

    // Load saved layout before constructing stations
    this.loadCustomLayout();

    // Initialize Three.js scene, renderers, controls, environment, stations
    this.initScene();
    this.initStations();
    this.setupInteractions();
    this.setupResizeObserver();
  }

  initScene() {
    const width = Math.max(1, this.container.clientWidth || 960);
    const height = Math.max(1, this.container.clientHeight || 600);

    this.scene = new THREE.Scene();

    // Perspective Camera
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 160);
    this.camera.position.copy(CAMERA_PRESETS.iso.pos);

    // WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.domElement.className = 'office-webgl-canvas';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    // CSS2D Renderer for crisp floating nameplates, THINKING indicators & speech bubbles
    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(width, height);
    this.labelRenderer.domElement.className = 'office-label-layer';
    this.labelRenderer.domElement.style.position = 'absolute';
    this.labelRenderer.domElement.style.inset = '0';
    this.labelRenderer.domElement.style.pointerEvents = 'none';
    this.labelRenderer.domElement.style.overflow = 'hidden';
    this.container.appendChild(this.labelRenderer.domElement);

    // OrbitControls with smooth damping and floor-safe limits
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.rotateSpeed = 0.75;
    this.controls.zoomSpeed = 0.95;
    this.controls.panSpeed = 0.75;
    this.controls.minDistance = 6.5;
    this.controls.maxDistance = 38;
    this.controls.minPolarAngle = 0.12;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.08;
    this.controls.target.copy(CAMERA_PRESETS.iso.target);
    this.controls.update();

    // Cancel camera preset lerp if user manually orbits/zooms
    this.controls.addEventListener('start', () => {
      this.cameraTransition = null;
    });

    // Environment (floor, walls, city skyline, lighting, edit grid)
    this.environment = createOfficeEnvironment(this.scene);
    if (this.environment && typeof this.environment.setTheme === 'function') {
      this.environment.setTheme(this.theme);
    }

    // Scene containers
    this.furnitureGroup = new THREE.Group();
    this.furnitureGroup.name = 'FurnitureGroup';
    this.scene.add(this.furnitureGroup);

    this.agentsGroup = new THREE.Group();
    this.agentsGroup.name = 'AgentsGroup';
    this.scene.add(this.agentsGroup);

    this.particlesGroup = new THREE.Group();
    this.particlesGroup.name = 'ParticlesGroup';
    this.scene.add(this.particlesGroup);
  }

  initStations() {
    for (const [key, stationCfg] of Object.entries(CONFIG.STATIONS)) {
      const group = createStationMesh(key, stationCfg);
      if (!group) continue;

      const { wx, wz } = to3D(stationCfg.x, stationCfg.y);
      group.position.x = wx;
      group.position.z = wz;

      group.userData = {
        ...group.userData,
        stationKey: key,
        stationId: stationCfg.id,
        stationType: stationCfg.type,
        draggable:
          group.userData?.draggable !== undefined
            ? group.userData.draggable
            : stationCfg.id !== 'disco' && stationCfg.id !== 'whiteboard'
      };

      // Tag descendants so raycasting hits resolve cleanly
      group.traverse((child) => {
        child.userData.stationKey = key;
        child.userData.stationId = stationCfg.id;
      });

      const decorReq = DECOR_STATION_MAP[key];
      if (decorReq) {
        group.visible = this.hasDecor(decorReq);
      }

      this.furnitureGroup.add(group);
      this.stationMeshes.set(key, group);
    }

    // Add decorative potted plant clusters (matching original 2D lounge & east wall plants)
    const plantSpots = [
      { key: 'PLANTS_1', x: 920, y: 560 },
      { key: 'PLANTS_2', x: 1120, y: 200 }
    ];
    for (const spot of plantSpots) {
      const plantCfg = { id: 'plants', name: 'Monstera Cluster', x: spot.x, y: spot.y, type: 'decor' };
      const plantGroup = createStationMesh(spot.key, plantCfg);
      if (plantGroup) {
        const { wx, wz } = to3D(spot.x, spot.y);
        plantGroup.position.x = wx;
        plantGroup.position.z = wz;
        plantGroup.userData.draggable = false;
        this.furnitureGroup.add(plantGroup);
        this.stationMeshes.set(spot.key, plantGroup);
      }
    }
  }

  setupResizeObserver() {
    this.resizeObserver = new ResizeObserver(() => {
      this.handleResize();
    });
    this.resizeObserver.observe(this.container);
    window.addEventListener('resize', () => this.handleResize());
  }

  handleResize() {
    if (!this.container) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.labelRenderer.setSize(width, height);
  }

  // ==================== CAMERA & THEME CONTROLS ====================

  setCameraPreset(preset = 'iso') {
    const key = preset === 'reset' ? 'iso' : preset;
    const cfg = CAMERA_PRESETS[key] || CAMERA_PRESETS.iso;
    this.cameraTransition = {
      startPos: this.camera.position.clone(),
      endPos: cfg.pos.clone(),
      startTarget: this.controls.target.clone(),
      endTarget: cfg.target.clone(),
      elapsed: 0,
      duration: 0.45
    };
  }

  toggleTheme() {
    this.theme = this.theme === 'night' ? 'day' : 'night';
    if (this.environment && typeof this.environment.setTheme === 'function') {
      this.environment.setTheme(this.theme);
    }
    return this.theme;
  }

  // ==================== LAYOUT PERSISTENCE ====================

  loadCustomLayout() {
    try {
      const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.FURNITURE_LAYOUT);
      if (saved) {
        const layout = JSON.parse(saved);
        for (const [key, pos] of Object.entries(layout)) {
          if (CONFIG.STATIONS[key] && typeof pos.x === 'number' && typeof pos.y === 'number') {
            CONFIG.STATIONS[key].x = pos.x;
            CONFIG.STATIONS[key].y = pos.y;
            this.syncApproachWaypoint(CONFIG.STATIONS[key]);
          }
        }
      }
    } catch (e) {
      console.warn('Could not load custom furniture layout:', e);
    }
  }

  saveCustomLayout() {
    try {
      const layout = {};
      for (const [key, station] of Object.entries(CONFIG.STATIONS)) {
        layout[key] = { x: station.x, y: station.y };
      }
      localStorage.setItem(CONFIG.STORAGE_KEYS.FURNITURE_LAYOUT, JSON.stringify(layout));
    } catch (e) {
      console.warn('Could not save custom furniture layout:', e);
    }
  }

  syncApproachWaypoint(station) {
    if (station.approach && CONFIG.WAYPOINTS[station.approach]) {
      if (station.type === 'work') {
        CONFIG.WAYPOINTS[station.approach].x = station.x;
        CONFIG.WAYPOINTS[station.approach].y = station.y + 40;
      } else {
        CONFIG.WAYPOINTS[station.approach].x = station.x;
        CONFIG.WAYPOINTS[station.approach].y = Math.min(650, station.y + 50);
      }
    }
  }

  setEditLayoutMode(enabled) {
    this.editLayoutMode = !!enabled;
    this.draggingStationKey = null;
    this.controls.enabled = true;

    if (this.environment && typeof this.environment.setEditGridVisible === 'function') {
      this.environment.setEditGridVisible(this.editLayoutMode);
    }

    if (!this.editLayoutMode) {
      this.saveCustomLayout();
    }

    this.container.classList.toggle('edit-layout-active', this.editLayoutMode);
    this.renderer.domElement.style.cursor = this.editLayoutMode ? 'default' : 'grab';
  }

  // ==================== AGENTS & DECOR SYNC ====================

  setAgents(agents) {
    this.agents = agents || [];
    const activeIds = new Set(this.agents.map((a) => a.id));

    // Remove meshes for agents no longer in the roster
    for (const [id, entry] of this.agentEntries.entries()) {
      if (!activeIds.has(id)) {
        if (entry.labelObj && entry.labelObj.parent) {
          entry.labelObj.parent.remove(entry.labelObj);
        }
        if (entry.el && entry.el.parentNode) {
          entry.el.parentNode.removeChild(entry.el);
        }
        this.agentsGroup.remove(entry.group);
        this.agentEntries.delete(id);
      }
    }

    // Create meshes for newly added agents
    for (const agent of this.agents) {
      if (!this.agentEntries.has(agent.id)) {
        this.createAgentEntry(agent);
      }
    }
  }

  createAgentEntry(agent) {
    const group = createAgentMesh(agent);
    const { wx, wz } = to3D(agent.x ?? 580, agent.y ?? 380);
    group.position.set(wx, 0, wz);

    // Ensure every child carries agentId for raycasting
    group.userData.agentId = agent.id;
    group.traverse((child) => {
      child.userData.agentId = agent.id;
    });

    // Build CSS2D overlay (speech bubble + THINKING indicator + nameplate)
    const el = document.createElement('div');
    el.className = 'agent-3d-overlay';

    const speechEl = document.createElement('div');
    speechEl.className = 'agent-speech-bubble';
    speechEl.style.display = 'none';

    const thinkingEl = document.createElement('div');
    thinkingEl.className = 'agent-thinking-pill';
    thinkingEl.textContent = '⚡ THINKING...';
    thinkingEl.style.display = 'none';

    const nameplateEl = document.createElement('div');
    nameplateEl.className = 'agent-nameplate';
    const shortName = agent.name.split(' ')[0];
    nameplateEl.innerHTML = `<span class="agent-nameplate-dot"></span><span class="agent-nameplate-text">${shortName}</span>`;

    el.appendChild(speechEl);
    el.appendChild(thinkingEl);
    el.appendChild(nameplateEl);

    const labelObj = new CSS2DObject(el);
    labelObj.position.set(0, 2.32, 0);
    group.add(labelObj);

    this.agentsGroup.add(group);
    this.agentEntries.set(agent.id, {
      group,
      labelObj,
      el,
      speechEl,
      thinkingEl,
      nameplateEl,
      currentYaw: 0,
      lastSpeechKey: ''
    });
  }

  setPurchasedDecor(decorList) {
    this.purchasedDecor = decorList || [];
    for (const [stationKey, decorId] of Object.entries(DECOR_STATION_MAP)) {
      const mesh = this.stationMeshes.get(stationKey);
      if (mesh) {
        mesh.visible = this.hasDecor(decorId);
      }
    }
  }

  hasDecor(decorId) {
    return Array.isArray(this.purchasedDecor) && this.purchasedDecor.includes(decorId);
  }

  // ==================== RAYCASTING & INTERACTION ====================

  updatePointerNDC(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  raycastAgent() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.agentsGroup.children, true);
    for (const hit of hits) {
      let obj = hit.object;
      while (obj) {
        if (obj.userData && obj.userData.agentId) {
          return this.agents.find((a) => a.id === obj.userData.agentId) || null;
        }
        obj = obj.parent;
      }
    }
    return null;
  }

  raycastStation(draggableOnly = false) {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const visibleStations = [];
    for (const mesh of this.stationMeshes.values()) {
      if (mesh.visible) visibleStations.push(mesh);
    }
    const hits = this.raycaster.intersectObjects(visibleStations, true);
    for (const hit of hits) {
      let obj = hit.object;
      while (obj && obj !== this.furnitureGroup) {
        if (obj.userData && obj.userData.stationKey) {
          const key = obj.userData.stationKey;
          const root = this.stationMeshes.get(key);
          if (!root || !root.visible) break;
          if (draggableOnly) {
            if (root.userData.draggable) return key;
          } else {
            return key;
          }
          break;
        }
        obj = obj.parent;
      }
    }
    return null;
  }

  setupInteractions() {
    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.isPointerDown = true;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.updatePointerNDC(e);

      if (this.editLayoutMode) {
        const stationKey = this.raycastStation(true);
        if (stationKey) {
          const mesh = this.stationMeshes.get(stationKey);
          const hitPoint = new THREE.Vector3();
          this.raycaster.setFromCamera(this.pointer, this.camera);
          if (this.raycaster.ray.intersectPlane(this.dragPlane, hitPoint)) {
            this.draggingStationKey = stationKey;
            this.dragOffset.set(mesh.position.x - hitPoint.x, 0, mesh.position.z - hitPoint.z);
            this.controls.enabled = false;
            dom.style.cursor = 'grabbing';
            sound.playClick();
          }
        }
      }
    });

    dom.addEventListener('pointermove', (e) => {
      this.updatePointerNDC(e);

      if (this.editLayoutMode && this.draggingStationKey) {
        const hitPoint = new THREE.Vector3();
        this.raycaster.setFromCamera(this.pointer, this.camera);
        if (this.raycaster.ray.intersectPlane(this.dragPlane, hitPoint)) {
          let wx = hitPoint.x + this.dragOffset.x;
          let wz = hitPoint.z + this.dragOffset.z;

          // Snap to 0.4-unit (20px) grid
          wx = Math.round(wx / 0.4) * 0.4;
          wz = Math.round(wz / 0.4) * 0.4;

          // Clamp inside office bounds
          wx = Math.max(-10.2, Math.min(10.2, wx));
          wz = Math.max(-5.2, Math.min(5.2, wz));

          const mesh = this.stationMeshes.get(this.draggingStationKey);
          const stationCfg = CONFIG.STATIONS[this.draggingStationKey];
          if (mesh && stationCfg) {
            mesh.position.x = wx;
            mesh.position.z = wz;
            const { x, y } = to2D(wx, wz);
            stationCfg.x = x;
            stationCfg.y = y;
            this.syncApproachWaypoint(stationCfg);
          }
        }
        dom.style.cursor = 'grabbing';
        return;
      }

      if (this.editLayoutMode) {
        const hoverKey = this.raycastStation(true);
        this.hoveredStationKey = hoverKey;
        dom.style.cursor = hoverKey ? 'grab' : 'default';
        return;
      }

      // Normal mode hover detection
      if (!this.isPointerDown) {
        const hoveredAgent = this.raycastAgent();
        this.hoveredAgentId = hoveredAgent ? hoveredAgent.id : null;
        if (hoveredAgent) {
          this.hoveredStationKey = null;
          dom.style.cursor = 'pointer';
          return;
        }

        const hoveredStationKey = this.raycastStation(false);
        const stationCfg = hoveredStationKey ? CONFIG.STATIONS[hoveredStationKey] : null;
        if (stationCfg && INTERACTIVE_STATION_IDS.has(stationCfg.id)) {
          this.hoveredStationKey = hoveredStationKey;
          dom.style.cursor = 'pointer';
        } else {
          this.hoveredStationKey = null;
          dom.style.cursor = 'grab';
        }
      }
    });

    const finishPointer = (e) => {
      if (this.editLayoutMode && this.draggingStationKey) {
        this.saveCustomLayout();
        this.draggingStationKey = null;
        this.controls.enabled = true;
        dom.style.cursor = 'grab';
        sound.playClick();
        this.isPointerDown = false;
        return;
      }

      if (!this.isPointerDown) return;
      this.isPointerDown = false;

      if (this.editLayoutMode) return;

      // Only treat as a click if pointer barely moved (not an orbit drag)
      const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (moved > 6) return;

      this.updatePointerNDC(e);

      // 1. Check clicked agent
      const clickedAgent = this.raycastAgent();
      if (clickedAgent) {
        sound.playClick();
        this.selectedAgentId = clickedAgent.id;
        if (this.onSelectAgent) {
          this.onSelectAgent(clickedAgent);
        }
        return;
      }

      // 2. Check clicked interactive station
      const clickedStationKey = this.raycastStation(false);
      if (clickedStationKey) {
        const stationCfg = CONFIG.STATIONS[clickedStationKey];
        if (stationCfg && INTERACTIVE_STATION_IDS.has(stationCfg.id)) {
          this.handleStationClick(stationCfg);
          if (this.onStationInteract) {
            this.onStationInteract(stationCfg);
          }
          return;
        }
      }
    };

    dom.addEventListener('pointerup', finishPointer);
    dom.addEventListener('pointercancel', () => {
      if (this.draggingStationKey) {
        this.saveCustomLayout();
        this.draggingStationKey = null;
        this.controls.enabled = true;
      }
      this.isPointerDown = false;
    });
  }

  handleStationClick(station) {
    if (station.id === 'coffee') {
      sound.playCoffee();
      const { wx, wz } = to3D(CONFIG.STATIONS.COFFEE.x, CONFIG.STATIONS.COFFEE.y);
      for (let i = 0; i < 8; i++) {
        this.spawnParticle(
          wx + (Math.random() - 0.5) * 0.4,
          1.2,
          wz + (Math.random() - 0.5) * 0.4,
          (Math.random() - 0.5) * 0.4,
          0.9 + Math.random() * 0.5,
          (Math.random() - 0.5) * 0.4,
          0xe2e8f0,
          1.0
        );
      }
    } else if (station.id === 'arcade') {
      sound.playArcade();
      const idleAgent = this.agents.find((a) => a.status === 'idle');
      if (idleAgent) {
        this.sendAgentTo(idleAgent, 'arcade_approach', (a) => {
          a.status = 'idle';
          this.showSpeech(a.id, 'New High Score on Cyber Strike! 🎮', 4, '🕹️');
        });
      }
    } else if (station.id === 'pingpong') {
      sound.playPingPong();
      const idles = this.agents.filter((a) => a.status === 'idle');
      if (idles.length >= 2) {
        this.startPingPongMatch(idles[0], idles[1]);
      } else {
        this.pingPongMatchActive = true;
        this.pingPongTimer = 6;
      }
    } else if (station.id === 'disco') {
      sound.playDiscoParty();
      this.partyMode = !this.partyMode;
      this.partyTimer = this.partyMode ? 12 : 0;
      if (this.environment && typeof this.environment.setDiscoActive === 'function') {
        this.environment.setDiscoActive(this.partyMode);
      }
      if (this.partyMode) {
        this.agents.forEach((a) => {
          if (a.status === 'idle') {
            this.showSpeech(a.id, 'DISCO TIME! 🪩✨', 4, '🪩');
          }
        });
      }
    } else if (station.id === 'whiteboard') {
      sound.playMarkerSqueak();
      const idleAgent = this.agents.find((a) => a.status === 'idle');
      if (idleAgent) {
        this.sendAgentTo(idleAgent, 'whiteboard_approach', (a) => {
          a.status = 'idle';
          this.showSpeech(a.id, 'Mapping out the 10x roadmap! 📊', 4, '📊');
        });
      }
    }
  }

  startPingPongMatch(agentA, agentB) {
    this.sendAgentTo(agentA, 'pingpong_left', (a) => {
      a.status = 'idle';
      a.facing = 1;
      this.showSpeech(a.id, 'Your serve, buddy!', 3, '🏓');
    });
    this.sendAgentTo(agentB, 'pingpong_right', (b) => {
      b.status = 'idle';
      b.facing = -1;
      this.showSpeech(b.id, 'Spin smash incoming!', 3, '🏓');
    });

    this.pingPongMatchActive = true;
    this.pingPongTimer = 6;
  }

  // ==================== FIRING DEPARTURE ANIMATION ====================

  fireAgent(agent, onDone) {
    const departureQuotes = [
      "I'm taking my mechanical keyboard and starting a stealth startup!",
      'Deleting node_modules on my way out!',
      'My git commit history will echo through eternity!',
      "You haven't seen the last of my O(1) algorithms!",
      'Off to drink artisanal espresso in the metaverse.'
    ];
    const quote = departureQuotes[Math.floor(Math.random() * departureQuotes.length)];
    this.showSpeech(agent.id, quote, 6, '👋');

    this.sendAgentTo(agent, 'office_exit', (a) => {
      a.status = 'departing';
      a.opacity = 1.0;
      a._onDepartDone = onDone;
    });
  }

  // ==================== WAYPOINT PATHFINDING ====================

  findWaypointPath(startKey, targetKey) {
    if (startKey === targetKey) {
      return [{ ...CONFIG.WAYPOINTS[targetKey], key: targetKey }];
    }

    // Route exit walks cleanly via hall_south -> office_exit
    if (targetKey === 'office_exit') {
      const toSouth = this.findWaypointPath(startKey, 'hall_south');
      return [...toSouth, { ...CONFIG.WAYPOINTS.office_exit, key: 'office_exit' }];
    }

    const queue = [[startKey]];
    const visited = new Set([startKey]);

    while (queue.length > 0) {
      const path = queue.shift();
      const current = path[path.length - 1];

      if (current === targetKey) {
        return path.map((k) => ({ ...CONFIG.WAYPOINTS[k], key: k }));
      }

      const neighbors = CONFIG.NAV_GRAPH[current] || [];
      for (const next of neighbors) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push([...path, next]);
        }
      }
    }

    return [{ ...(CONFIG.WAYPOINTS[targetKey] || { x: 580, y: 380 }), key: targetKey }];
  }

  findNearestWaypoint(x, y) {
    let bestKey = 'hall_center';
    let bestDist = Infinity;
    for (const [key, wp] of Object.entries(CONFIG.WAYPOINTS)) {
      if (key === 'office_exit') continue;
      const d = Math.hypot(wp.x - x, wp.y - y);
      if (d < bestDist) {
        bestDist = d;
        bestKey = key;
      }
    }
    return bestKey;
  }

  sendAgentTo(agent, destinationWaypointKey, onArrival = null) {
    const startWp = this.findNearestWaypoint(agent.x ?? 580, agent.y ?? 380);
    const path = this.findWaypointPath(startWp, destinationWaypointKey);

    agent.currentPath = path;
    agent.pathIndex = 0;
    agent.status = 'walking';
    agent.onArrival = onArrival;
    agent.targetWaypointKey = destinationWaypointKey;
  }

  // ==================== SPEECH BUBBLES ====================

  showSpeech(agentId, text, duration = 4.5, emotion = null) {
    const agent = this.agents.find((a) => a.id === agentId);
    if (agent) {
      agent.speechBubble = {
        text,
        timer: duration,
        maxDuration: duration,
        emotion: emotion || (agent.status === 'working' ? '💻' : agent.status === 'coffee' ? '☕' : '💬')
      };
    }
  }

  // ==================== 3D PARTICLES ====================

  spawnParticle(x, y, z, vx, vy, vz, colorHex, life) {
    if (this.particles.length > 80) return;
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9
    });
    const mesh = new THREE.Mesh(this.particleGeo, mat);
    mesh.position.set(x, y, z);
    this.particlesGroup.add(mesh);
    this.particles.push({ mesh, vx, vy, vz, life, maxLife: life });
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particlesGroup.remove(p.mesh);
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const t = p.life / p.maxLife;
      p.mesh.material.opacity = t * 0.9;
      const scale = 0.5 + t * 0.7;
      p.mesh.scale.setScalar(scale);
    }
  }

  // ==================== SIMULATION UPDATE & RENDER ====================

  update(deltaTime) {
    const dt = Math.min(deltaTime, 0.1);
    this.time += dt;

    // Smooth camera preset transition
    if (this.cameraTransition) {
      const tr = this.cameraTransition;
      tr.elapsed += dt;
      const rawT = Math.min(1, tr.elapsed / tr.duration);
      const ease = 1 - Math.pow(1 - rawT, 3);
      this.camera.position.lerpVectors(tr.startPos, tr.endPos, ease);
      this.controls.target.lerpVectors(tr.startTarget, tr.endTarget, ease);
      if (rawT >= 1) {
        this.cameraTransition = null;
      }
    }

    this.controls.update();

    // Party mode & ping-pong timers
    if (this.partyMode && this.partyTimer > 0) {
      this.partyTimer -= dt;
      if (this.partyTimer <= 0) {
        this.partyMode = false;
        if (this.environment && typeof this.environment.setDiscoActive === 'function') {
          this.environment.setDiscoActive(false);
        }
      }
    }
    if (this.pingPongMatchActive && this.pingPongTimer > 0) {
      this.pingPongTimer -= dt;
      if (this.pingPongTimer <= 0) {
        this.pingPongMatchActive = false;
      }
    }

    // Update environment & furniture animations
    if (this.environment && typeof this.environment.update === 'function') {
      this.environment.update(dt, this.time);
    }
    updateFurnitureMeshes(this.stationMeshes, this.agents, dt, this.time, {
      partyMode: this.partyMode,
      pingPongMatchActive: this.pingPongMatchActive,
      editLayoutMode: this.editLayoutMode,
      draggingStationKey: this.draggingStationKey,
      theme: this.theme
    });

    // Update agents movement, facing, meshes & CSS2D overlays
    const departedAgents = [];
    for (const agent of this.agents) {
      this.updateAgentSimulation(agent, dt, departedAgents);
    }

    // Clean up departed agents after fade finishes
    for (const departed of departedAgents) {
      const cb = departed._onDepartDone;
      departed._onDepartDone = null;
      this.agents = this.agents.filter((a) => a.id !== departed.id);
      this.setAgents(this.agents);
      if (cb) cb(departed);
    }

    // Update 3D particles
    this.updateParticles(dt);
  }

  updateAgentSimulation(agent, dt, departedAgents) {
    let targetYaw = null;

    // 1. Waypoint movement
    if (agent.status === 'walking' && agent.currentPath && agent.currentPath.length > 0) {
      const target = agent.currentPath[agent.pathIndex];
      if (target) {
        const dx = target.x - agent.x;
        const dy = target.y - agent.y;
        const dist = Math.hypot(dx, dy);
        const speed = (agent.stats?.speed || 80) * 1.8 * dt;

        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          targetYaw = Math.atan2(dx, dy);
          if (Math.abs(dx) > 2) {
            agent.facing = dx > 0 ? 1 : -1;
          }
        }

        if (dist <= speed) {
          agent.x = target.x;
          agent.y = target.y;
          agent.pathIndex++;

          if (agent.pathIndex >= agent.currentPath.length) {
            agent.currentPath = null;
            if (agent.onArrival) {
              const fn = agent.onArrival;
              agent.onArrival = null;
              fn(agent);
            } else {
              agent.status = 'idle';
            }
          }
        } else {
          agent.x += (dx / dist) * speed;
          agent.y += (dy / dist) * speed;
          agent.walkCycle = (agent.walkCycle || 0) + dt * 12;
        }
      }
    }

    // 2. Departing fade-out
    if (agent.status === 'departing') {
      agent.opacity = Math.max(0, (agent.opacity ?? 1) - dt * 1.1);
      if (agent.opacity <= 0) {
        departedAgents.push(agent);
      }
    }

    // 3. Working spark particles
    if (agent.status === 'working' && Math.random() < 0.12) {
      const { wx, wz } = to3D(agent.x, agent.y);
      const colors = [0x38bdf8, 0x818cf8, 0x34d399, 0xf472b6];
      this.spawnParticle(
        wx + (Math.random() - 0.5) * 0.45,
        1.15,
        wz - 0.25 + (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.3,
        0.7 + Math.random() * 0.5,
        (Math.random() - 0.5) * 0.3,
        colors[Math.floor(Math.random() * colors.length)],
        0.75
      );
    }

    // 4. Decay speech bubble
    if (agent.speechBubble) {
      agent.speechBubble.timer -= dt;
      if (agent.speechBubble.timer <= 0) {
        agent.speechBubble = null;
      }
    }

    // 5. Sync 3D mesh transform, smooth facing & animation
    let entry = this.agentEntries.get(agent.id);
    if (!entry) {
      this.createAgentEntry(agent);
      entry = this.agentEntries.get(agent.id);
    }

    const { wx, wz } = to3D(agent.x ?? 580, agent.y ?? 380);
    entry.group.position.x = wx;
    entry.group.position.z = wz;

    // Determine desired facing when stationary
    if (targetYaw === null) {
      if (agent.status === 'working') {
        // Face monitors (north / -Z)
        targetYaw = Math.PI;
      } else if (agent.status === 'coffee') {
        targetYaw = Math.PI;
      } else if (agent.facing === 1) {
        targetYaw = Math.PI * 0.18;
      } else if (agent.facing === -1) {
        targetYaw = -Math.PI * 0.18;
      } else {
        targetYaw = 0;
      }
    }

    entry.currentYaw = lerpAngle(entry.currentYaw, targetYaw, Math.min(1, dt * 10));
    entry.group.rotation.y = entry.currentYaw;

    const isSelected = agent.id === this.selectedAgentId;
    const isHovered = agent.id === this.hoveredAgentId;
    updateAgentMesh(entry.group, agent, dt, this.time, isSelected, isHovered);

    // 6. Update CSS2D overlays
    this.updateAgentOverlay(entry, agent, isSelected);
  }

  updateAgentOverlay(entry, agent, isSelected) {
    entry.el.style.opacity = agent.status === 'departing' ? String(Math.max(0, agent.opacity ?? 1)) : '1';
    entry.nameplateEl.classList.toggle('selected', isSelected);
    entry.nameplateEl.dataset.status = agent.status || 'idle';

    // Live THINKING... indicator while working
    const isWorking = agent.status === 'working';
    if (entry.thinkingEl.style.display !== (isWorking ? 'inline-flex' : 'none')) {
      entry.thinkingEl.style.display = isWorking ? 'inline-flex' : 'none';
    }

    // Comic speech bubble
    if (agent.speechBubble) {
      const key = `${agent.speechBubble.emotion}|${agent.speechBubble.text}`;
      if (entry.lastSpeechKey !== key) {
        entry.lastSpeechKey = key;
        entry.speechEl.innerHTML = `<span class="speech-emoji">${agent.speechBubble.emotion}</span><span class="speech-text"></span>`;
        entry.speechEl.querySelector('.speech-text').textContent = agent.speechBubble.text;
      }
      entry.speechEl.style.display = 'flex';
    } else if (entry.lastSpeechKey !== '') {
      entry.lastSpeechKey = '';
      entry.speechEl.style.display = 'none';
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  }
}
