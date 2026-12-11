/**
 * THE CLASSIC VAULT — Immersive 3D WebGL Museum Experience
 * Renders actual GLB coachwork assets with Three.js, GLTFLoader,
 * OrbitControls, RoomEnvironment reflections, luxury museum architecture,
 * interior cabin camera mode, lighting moods, and honest fallback handling.
 */

import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';
import { VAULT_CARS, getCarBySlug } from './cars-data.js';

const canvasWrap = document.getElementById('vault-canvas-wrap');
const fallbackWrap = document.getElementById('xp-fallback');
const fallbackImg = document.getElementById('xp-fallback-img');
const fallbackTitle = document.getElementById('xp-fallback-title');
const fallbackNote = document.getElementById('xp-fallback-note');
const modelLoaderPill = document.getElementById('xp-model-loader');

const carNameEl = document.getElementById('xp-car-name');
const carSubEl = document.getElementById('xp-car-sub');
const specDrawer = document.getElementById('xp-spec-drawer');
const specToggleBtn = document.getElementById('btn-toggle-specs');
const autoRotateBtn = document.getElementById('btn-autorotate');
const headlightsBtn = document.getElementById('btn-headlights');
const plateFallbackBtn = document.getElementById('btn-plate-fallback');
const carRail = document.getElementById('xp-car-rail');
const camBtns = document.querySelectorAll('[data-cam]');
const moodBtns = document.querySelectorAll('[data-mood]');

let renderer, scene, camera, controls, loader;
let currentCar = null;
let currentModelGroup = null;
let currentHeadlightBeams = [];
let autoRotate = true;
let headlightsOn = true;
let activeMood = 'showroom';
let isFallbackMode = false;

// Smooth camera animation target state
let camAnim = null;

// Studio Lights references for mood switching
const lights = {
  hemi: null,
  key: null,
  rim: null,
  fill: null,
  plinthRing: null
};

function showFallback(reasonText) {
  isFallbackMode = true;
  if (fallbackWrap) fallbackWrap.classList.add('is-visible');
  if (fallbackImg && currentCar) fallbackImg.src = currentCar.image;
  if (fallbackTitle && currentCar) fallbackTitle.textContent = `${currentCar.name} (${currentCar.year})`;
  if (fallbackNote && reasonText) fallbackNote.textContent = reasonText;
}

function hideFallback() {
  isFallbackMode = false;
  if (fallbackWrap) fallbackWrap.classList.remove('is-visible');
}

function buildMuseumEnvironment() {
  // Subtle dark subterranean fog
  scene.fog = new THREE.FogExp2(0x06070a, 0.036);

  // Polished dark basalt floor
  const floorGeo = new THREE.CircleGeometry(28, 72);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c10,
    roughness: 0.28,
    metalness: 0.45
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.receiveShadow = true;
  scene.add(floor);

  // Raised circular obsidian museum turntable plinth
  const plinthGeo = new THREE.CylinderGeometry(3.45, 3.62, 0.08, 64);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x13151b,
    roughness: 0.22,
    metalness: 0.35
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = 0.04;
  plinth.receiveShadow = true;
  scene.add(plinth);

  // Recessed champagne-gold halo ring around turntable edge
  const ringGeo = new THREE.RingGeometry(3.43, 3.49, 72);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xd4b475,
    transparent: true,
    opacity: 0.72
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.y = 0.082;
  scene.add(ring);
  lights.plinthRing = ringMat;

  // Outer architectural rotunda wall & 12 fluted obsidian columns
  const wallGeo = new THREE.CylinderGeometry(18, 18, 9, 48, 1, true);
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c11,
    roughness: 0.85,
    metalness: 0.1,
    side: THREE.BackSide
  });
  const wall = new THREE.Mesh(wallGeo, wallMat);
  wall.position.y = 4.5;
  scene.add(wall);

  const colGeo = new THREE.CylinderGeometry(0.42, 0.45, 8.8, 14);
  const colMat = new THREE.MeshStandardMaterial({
    color: 0x14151b,
    roughness: 0.65,
    metalness: 0.25
  });
  const stripGeo = new THREE.BoxGeometry(0.04, 7.6, 0.04);
  const stripMat = new THREE.MeshBasicMaterial({ color: 0x9e7343 });

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 13.8;
    const col = new THREE.Mesh(colGeo, colMat);
    col.position.set(Math.cos(a) * r, 4.4, Math.sin(a) * r);
    scene.add(col);

    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(Math.cos(a) * (r - 0.44), 4.0, Math.sin(a) * (r - 0.44));
    strip.lookAt(0, 4.0, 0);
    scene.add(strip);
  }

  // Overhead studio softbox frame
  const softboxGeo = new THREE.PlaneGeometry(5.8, 2.8);
  softboxGeo.rotateX(Math.PI / 2);
  const softboxMat = new THREE.MeshBasicMaterial({
    color: 0xf7e7c8,
    transparent: true,
    opacity: 0.85
  });
  const softbox = new THREE.Mesh(softboxGeo, softboxMat);
  softbox.position.set(0, 5.6, 0);
  scene.add(softbox);

  // Studio Lighting Rig
  lights.hemi = new THREE.HemisphereLight(0xf6ead4, 0x101218, 0.75);
  scene.add(lights.hemi);

  lights.key = new THREE.SpotLight(0xfff1d6, 55, 28, Math.PI * 0.28, 0.55, 1.35);
  lights.key.position.set(4.5, 6.8, 4.8);
  lights.key.castShadow = true;
  lights.key.shadow.mapSize.set(2048, 2048);
  lights.key.shadow.bias = -0.0004;
  scene.add(lights.key);

  lights.rim = new THREE.SpotLight(0xc98c4b, 42, 26, Math.PI * 0.34, 0.65, 1.35);
  lights.rim.position.set(-5.2, 4.4, -5.2);
  scene.add(lights.rim);

  lights.fill = new THREE.DirectionalLight(0xa8bdd4, 0.85);
  lights.fill.position.set(-4.5, 2.6, 4.0);
  scene.add(lights.fill);
}

function applyLightingMood(mood) {
  activeMood = mood;
  moodBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.mood === mood));
  if (!lights.key) return;

  if (mood === 'showroom') {
    lights.hemi.intensity = 0.85;
    lights.key.color.setHex(0xfff1d6);
    lights.key.intensity = 58;
    lights.rim.color.setHex(0xc98c4b);
    lights.rim.intensity = 40;
    lights.fill.intensity = 0.9;
    renderer.toneMappingExposure = 1.15;
  } else if (mood === 'chiaroscuro') {
    lights.hemi.intensity = 0.28;
    lights.key.color.setHex(0xffe7bd);
    lights.key.intensity = 72;
    lights.rim.color.setHex(0xd4b475);
    lights.rim.intensity = 55;
    lights.fill.intensity = 0.25;
    renderer.toneMappingExposure = 1.05;
  } else if (mood === 'bronze') {
    lights.hemi.intensity = 0.65;
    lights.key.color.setHex(0xffc988);
    lights.key.intensity = 62;
    lights.rim.color.setHex(0x9e632f);
    lights.rim.intensity = 58;
    lights.fill.intensity = 0.55;
    renderer.toneMappingExposure = 1.12;
  }
}

function applyHeadlightsState() {
  if (!currentModelGroup) return;
  currentModelGroup.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    if (obj.name === 'headlight_lens') {
      obj.material.emissiveIntensity = headlightsOn ? 1.85 : 0.08;
    } else if (obj.name === 'taillight_lens') {
      obj.material.emissiveIntensity = headlightsOn ? 1.15 : 0.12;
    }
  });
  currentHeadlightBeams.forEach((spot) => {
    spot.intensity = headlightsOn ? 22 : 0;
  });
  if (headlightsBtn) {
    headlightsBtn.classList.toggle('is-active', headlightsOn);
    headlightsBtn.textContent = headlightsOn ? 'Lights: On' : 'Lights: Off';
  }
}

function moveCameraToPreset(presetKey) {
  if (!currentCar || !camera || !controls) return;
  const preset = currentCar.cameraPresets[presetKey] || currentCar.cameraPresets.threeQuarter;

  camBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.cam === presetKey));

  const isInterior = presetKey === 'interior';
  if (isInterior) {
    autoRotate = false;
    controls.autoRotate = false;
    if (autoRotateBtn) {
      autoRotateBtn.classList.remove('is-active');
      autoRotateBtn.textContent = 'Orbit: Manual';
    }
    controls.minDistance = 0.15;
    controls.maxDistance = 1.9;
    controls.maxPolarAngle = Math.PI * 0.65;
  } else {
    controls.minDistance = 2.1;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.485;
  }

  camAnim = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...preset.pos),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...preset.target),
    progress: 0
  };
}

function populateCarMetadata(car) {
  if (carNameEl) carNameEl.textContent = car.name;
  if (carSubEl) carSubEl.textContent = `${car.year} · ${car.origin} · ${car.colorName}`;

  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setTxt('spec-drawer-title', `${car.name} (${car.year})`);
  setTxt('spec-drawer-note', car.curatorialNote);
  setTxt('xp-s-chassis', car.chassisCode);
  setTxt('xp-s-coach', car.coachbuilder);
  setTxt('xp-s-engine', car.engine);
  setTxt('xp-s-power', car.power);
  setTxt('xp-s-trans', car.transmission);
  setTxt('xp-s-speed', car.topSpeed);
  setTxt('xp-s-weight', car.weight);
  setTxt('xp-s-prod', car.production);
  setTxt('xp-s-val', car.valuation);

  document.title = `${car.name} (${car.year}) — 3D Experience | THE CLASSIC VAULT`;

  document.querySelectorAll('.rail-item').forEach((item) => {
    item.classList.toggle('is-active', item.dataset.slug === car.slug);
  });
}

function loadCarModel(slug) {
  const car = getCarBySlug(slug);
  currentCar = car;
  populateCarMetadata(car);

  // Update URL query string cleanly without page reload when switching inside Experience
  const url = new URL(window.location.href);
  url.searchParams.set('car', car.slug);
  window.history.replaceState({}, '', url);

  if (!renderer) {
    showFallback('WebGL 3D acceleration is unavailable in this browser; displaying archival museum studio plate.');
    return;
  }

  if (!isFallbackMode) {
    hideFallback();
  }

  if (modelLoaderPill) modelLoaderPill.classList.add('is-visible');

  // Clear previous car group & headlight beams
  if (currentModelGroup) {
    scene.remove(currentModelGroup);
    currentModelGroup.traverse((child) => {
      if (child.isMesh) {
        child.geometry?.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else {
          child.material?.dispose();
        }
      }
    });
    currentModelGroup = null;
  }
  currentHeadlightBeams.forEach((b) => {
    scene.remove(b.target);
    scene.remove(b);
  });
  currentHeadlightBeams = [];

  loader.load(
    car.modelPath,
    (gltf) => {
      const model = gltf.scene;
      // Place cleanly on plinth top (y = 0.08)
      const box = new THREE.Box3().setFromObject(model);
      model.position.y = 0.08 - box.min.y;

      model.traverse((node) => {
        if (node.isMesh) {
          node.castShadow = true;
          node.receiveShadow = true;
          if (node.material && node.material.isMeshStandardMaterial) {
            node.material.envMapIntensity = 1.25;
          }
        }
      });

      scene.add(model);
      currentModelGroup = model;

      // Add forward floor headlight beams
      for (const sx of [-0.55, 0.55]) {
        const beam = new THREE.SpotLight(0xfff2d2, 22, 12, Math.PI * 0.22, 0.7, 1.5);
        beam.position.set(sx, 0.65, 2.05);
        beam.target.position.set(sx * 1.3, 0.08, 7.2);
        scene.add(beam);
        scene.add(beam.target);
        currentHeadlightBeams.push(beam);
      }

      applyHeadlightsState();
      moveCameraToPreset('threeQuarter');
      if (modelLoaderPill) modelLoaderPill.classList.remove('is-visible');
    },
    undefined,
    (err) => {
      console.error('Failed to load GLB model:', err);
      if (modelLoaderPill) modelLoaderPill.classList.remove('is-visible');
      showFallback(
        `Interactive 3D GLB model (${car.modelPath}) could not be fetched. When running locally, serve the site over HTTP (e.g. npx serve .) rather than file://. Displaying high-resolution studio plate.`
      );
    }
  );
}

function buildCarRail() {
  if (!carRail) return;
  carRail.innerHTML = VAULT_CARS.map(
    (c) => `
    <button type="button" class="rail-item" data-slug="${c.slug}">
      <span class="ryear">${c.year} · NO. ${String(c.id).padStart(2, '0')}</span>
      <span class="rname">${c.name}</span>
    </button>
  `
  ).join('');

  carRail.querySelectorAll('.rail-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      hideFallback();
      if (plateFallbackBtn) plateFallbackBtn.classList.remove('is-active');
      loadCarModel(btn.dataset.slug);
    });
  });
}

function initThreeStudio() {
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvasWrap.clientWidth, canvasWrap.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    canvasWrap.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06070a);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    camera = new THREE.PerspectiveCamera(
      42,
      canvasWrap.clientWidth / canvasWrap.clientHeight,
      0.08,
      80
    );
    camera.position.set(4.2, 1.55, 4.4);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.55;
    controls.minDistance = 2.1;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.485;

    loader = new GLTFLoader();
    buildMuseumEnvironment();
    applyLightingMood('showroom');

    window.addEventListener('resize', () => {
      if (!renderer || !camera || !canvasWrap) return;
      camera.aspect = canvasWrap.clientWidth / canvasWrap.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(canvasWrap.clientWidth, canvasWrap.clientHeight);
    });

    const animate = () => {
      requestAnimationFrame(animate);
      if (camAnim) {
        camAnim.progress = Math.min(1, camAnim.progress + 0.045);
        const ease = 1 - Math.pow(1 - camAnim.progress, 3);
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
        controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
        if (camAnim.progress >= 1) camAnim = null;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
  } catch (err) {
    console.warn('WebGL initialization failed:', err);
    renderer = null;
  }
}

function wireControls() {
  camBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      hideFallback();
      if (plateFallbackBtn) plateFallbackBtn.classList.remove('is-active');
      moveCameraToPreset(btn.dataset.cam);
    });
  });

  moodBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyLightingMood(btn.dataset.mood));
  });

  if (autoRotateBtn) {
    autoRotateBtn.addEventListener('click', () => {
      autoRotate = !autoRotate;
      if (controls) controls.autoRotate = autoRotate;
      autoRotateBtn.classList.toggle('is-active', autoRotate);
      autoRotateBtn.textContent = autoRotate ? 'Turntable: On' : 'Turntable: Off';
    });
  }

  if (headlightsBtn) {
    headlightsBtn.addEventListener('click', () => {
      headlightsOn = !headlightsOn;
      applyHeadlightsState();
    });
  }

  if (specToggleBtn && specDrawer) {
    specToggleBtn.addEventListener('click', () => {
      const open = specDrawer.classList.toggle('is-open');
      specToggleBtn.classList.toggle('is-active', open);
    });
  }

  if (plateFallbackBtn) {
    plateFallbackBtn.addEventListener('click', () => {
      if (isFallbackMode) {
        hideFallback();
        plateFallbackBtn.classList.remove('is-active');
      } else {
        showFallback(
          'Studio Plate Mode: Viewing curated still imagery. Click "Return to 3D Model" or any Camera View below to resume real-time interactive WebGL inspection.'
        );
        plateFallbackBtn.classList.add('is-active');
      }
    });
  }

  const resume3dBtn = document.getElementById('btn-resume-3d');
  if (resume3dBtn) {
    resume3dBtn.addEventListener('click', () => {
      hideFallback();
      if (plateFallbackBtn) plateFallbackBtn.classList.remove('is-active');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const cleanStudio = params.get('hud') === '0';
  if (cleanStudio) {
    autoRotate = false;
    document.querySelectorAll('.xp-hud-top, .xp-hud-bottom, .vault-header, #vault-preloader').forEach((el) => {
      el.style.display = 'none';
    });
    const shell = document.querySelector('.xp-shell');
    if (shell) shell.style.paddingTop = '0';
  }

  buildCarRail();
  initThreeStudio();
  wireControls();

  const initialSlug = params.get('car') || VAULT_CARS[0].slug;
  loadCarModel(initialSlug);
});
