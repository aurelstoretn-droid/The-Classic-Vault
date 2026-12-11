/**
 * THE CLASSIC VAULT — Bespoke 3D Coachwork GLB Generator
 * Generates 10 multi-part, smooth-shaded glTF 2.0 binary (.glb) models
 * with sculpted bodywork, era-accurate wheels, chrome trim, lighting lenses,
 * and complete interior cabins.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../assets/models');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Minimal FileReader polyfill for Node.js in case GLTFExporter touches Blob
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        this.onloadend?.({ target: this });
        this.onload?.({ target: this });
      });
    }
  };
}

function makeMaterials(spec) {
  return {
    paint: new THREE.MeshPhysicalMaterial({
      name: 'coachwork_paint',
      color: new THREE.Color(spec.paintHex),
      metalness: spec.paintMetalness ?? 0.42,
      roughness: spec.paintRoughness ?? 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    }),
    stripe: new THREE.MeshPhysicalMaterial({
      name: 'racing_stripe',
      color: new THREE.Color(spec.stripeHex || '#f2efe9'),
      metalness: 0.15,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06
    }),
    chrome: new THREE.MeshStandardMaterial({
      name: 'polished_chrome',
      color: new THREE.Color('#eef2f7'),
      metalness: 1.0,
      roughness: 0.07
    }),
    goldTrim: new THREE.MeshStandardMaterial({
      name: 'champagne_gold',
      color: new THREE.Color('#c79f53'),
      metalness: 0.92,
      roughness: 0.18
    }),
    alloy: new THREE.MeshStandardMaterial({
      name: 'brushed_alloy',
      color: new THREE.Color('#b6bcc4'),
      metalness: 0.86,
      roughness: 0.26
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      name: 'chassis_dark_metal',
      color: new THREE.Color('#17181c'),
      metalness: 0.55,
      roughness: 0.52
    }),
    rubber: new THREE.MeshStandardMaterial({
      name: 'tire_rubber',
      color: new THREE.Color('#16171a'),
      metalness: 0.04,
      roughness: 0.84
    }),
    whitewall: new THREE.MeshStandardMaterial({
      name: 'tire_whitewall',
      color: new THREE.Color('#eae5d9'),
      metalness: 0.02,
      roughness: 0.65
    }),
    glass: new THREE.MeshPhysicalMaterial({
      name: 'cabin_glass',
      color: new THREE.Color('#9fb2c2'),
      metalness: 0.1,
      roughness: 0.06,
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    }),
    leather: new THREE.MeshStandardMaterial({
      name: 'interior_leather',
      color: new THREE.Color(spec.interiorHex),
      metalness: 0.03,
      roughness: 0.66
    }),
    carpet: new THREE.MeshStandardMaterial({
      name: 'cabin_carpet',
      color: new THREE.Color('#121215'),
      metalness: 0.02,
      roughness: 0.92
    }),
    wood: new THREE.MeshStandardMaterial({
      name: 'nardi_walnut',
      color: new THREE.Color('#5c2e14'),
      metalness: 0.08,
      roughness: 0.28
    }),
    headlight: new THREE.MeshStandardMaterial({
      name: 'headlight_lens',
      color: new THREE.Color('#fff6e0'),
      emissive: new THREE.Color('#ffe8b8'),
      emissiveIntensity: 0.45,
      metalness: 0.1,
      roughness: 0.08
    }),
    taillight: new THREE.MeshStandardMaterial({
      name: 'taillight_lens',
      color: new THREE.Color('#a81016'),
      emissive: new THREE.Color('#6b090d'),
      emissiveIntensity: 0.4,
      metalness: 0.15,
      roughness: 0.16
    }),
    amber: new THREE.MeshStandardMaterial({
      name: 'amber_indicator',
      color: new THREE.Color('#d97a16'),
      emissive: new THREE.Color('#613204'),
      emissiveIntensity: 0.25,
      roughness: 0.18
    }),
    gaugeFace: new THREE.MeshStandardMaterial({
      name: 'gauge_face',
      color: new THREE.Color('#18191e'),
      emissive: new THREE.Color('#b69354'),
      emissiveIntensity: 0.28,
      roughness: 0.3
    })
  };
}

/**
 * Sample a smooth Catmull-Rom curve across longitudinal stations.
 * Each station: { z, halfW, botY, midY, shoulderY, crownY, tuck }
 */
function buildSculptedCoachwork(stations, frontAxleZ, rearAxleZ, wheelR, options = {}) {
  const zCurve = new THREE.CatmullRomCurve3(
    stations.map((s) => new THREE.Vector3(s.z, s.halfW, s.botY))
  );
  const yCurve = new THREE.CatmullRomCurve3(
    stations.map((s) => new THREE.Vector3(s.midY, s.shoulderY, s.crownY))
  );
  const tuckCurve = new THREE.CatmullRomCurve3(
    stations.map((s) => new THREE.Vector3(s.tuck ?? 0.08, s.fenderFlare ?? 0.0, s.crownFlat ?? 0.45))
  );

  const zSteps = options.zSteps ?? 68;
  // Cross-section points from bottom centerline -> outer sill -> flank -> shoulder -> center crown
  const profileSteps = 14;
  const positions = [];
  const indices = [];

  function sampleProfile(t, sideSign) {
    const p1 = zCurve.getPoint(t);
    const p2 = yCurve.getPoint(t);
    const p3 = tuckCurve.getPoint(t);

    const z = p1.x;
    let halfW = Math.max(0.05, p1.y);
    let botY = p1.z;
    const midY = p2.x;
    const shoulderY = p2.y;
    const crownY = p2.z;
    const tuck = p3.x;
    const flare = p3.y;
    const crownFlat = p3.z;

    // Wheel arch cutout lift + muscular flare around front and rear axles
    const archR = wheelR * 1.24;
    let archLift = 0;
    for (const axZ of [frontAxleZ, rearAxleZ]) {
      const dz = Math.abs(z - axZ);
      if (dz < archR) {
        const arc = Math.sqrt(Math.max(0, archR * archR - dz * dz));
        const lift = arc * 0.62;
        if (lift > archLift) archLift = lift;
        const flareAmt = Math.cos((dz / archR) * Math.PI * 0.5);
        halfW += flare * flareAmt;
      }
    }

    const effectiveBotY = botY + archLift;
    const outerBotY = effectiveBotY + 0.04;
    const midFlankY = Math.max(outerBotY + 0.06, midY + archLift * 0.35);

    // Build half cross-section (14 points from bottom-center up and over to top-center)
    const pts = [
      [0, effectiveBotY],
      [halfW * 0.62, effectiveBotY],
      [halfW * 0.94, outerBotY + 0.02],
      [halfW * 1.0, midFlankY * 0.72 + outerBotY * 0.28],
      [halfW * 1.03, midFlankY],
      [halfW * 1.01, midFlankY * 0.45 + shoulderY * 0.55],
      [halfW * (1.0 - tuck * 0.45), shoulderY * 0.88 + midFlankY * 0.12],
      [halfW * (1.0 - tuck), shoulderY],
      [halfW * (0.82 - tuck * 0.65), shoulderY + (crownY - shoulderY) * 0.42],
      [halfW * crownFlat, shoulderY + (crownY - shoulderY) * 0.78],
      [halfW * 0.22, crownY * 0.98 + shoulderY * 0.02],
      [0, crownY]
    ];

    // Smoothly interpolate into profileSteps points
    const curve2d = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const sampled = curve2d.getPoints(profileSteps - 1);
    return sampled.map((v) => [v.x * sideSign, v.y, z]);
  }

  for (const sideSign of [1, -1]) {
    const baseVertex = positions.length / 3;
    for (let zi = 0; zi <= zSteps; zi++) {
      const t = zi / zSteps;
      const ring = sampleProfile(t, sideSign);
      for (const [x, y, z] of ring) {
        positions.push(x, y, z);
      }
    }

    for (let zi = 0; zi < zSteps; zi++) {
      for (let pi = 0; pi < profileSteps - 1; pi++) {
        const a = baseVertex + zi * profileSteps + pi;
        const b = baseVertex + (zi + 1) * profileSteps + pi;
        const c = baseVertex + (zi + 1) * profileSteps + (pi + 1);
        const d = baseVertex + zi * profileSteps + (pi + 1);
        if (sideSign === 1) {
          indices.push(a, b, c, a, c, d);
        } else {
          indices.push(a, c, b, a, d, c);
        }
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Create a closed sculpted coupe roof/greenhouse or open windshield frame
 */
function buildCoupeGreenhouse(spec, mats) {
  const group = new THREE.Group();
  const {
    cabStartZ,
    cabEndZ,
    roofStartZ,
    roofEndZ,
    beltY,
    roofY,
    cabHalfW,
    roofHalfW,
    fastback = false,
    louvers = false
  } = spec.cabin;

  // Sculpted roof canopy shell (thin sculpted roof plate + pillars)
  const roofStations = [
    { z: cabStartZ, halfW: cabHalfW * 0.94, botY: beltY - 0.02, midY: beltY + 0.02, shoulderY: beltY + 0.04, crownY: beltY + 0.05, tuck: 0.1, crownFlat: 0.55 },
    { z: roofStartZ, halfW: roofHalfW * 1.03, botY: roofY - 0.055, midY: roofY - 0.03, shoulderY: roofY - 0.015, crownY: roofY + 0.02, tuck: 0.16, crownFlat: 0.5 },
    { z: (roofStartZ + roofEndZ) * 0.5, halfW: roofHalfW, botY: roofY - 0.045, midY: roofY - 0.02, shoulderY: roofY, crownY: roofY + 0.032, tuck: 0.18, crownFlat: 0.48 },
    { z: roofEndZ, halfW: roofHalfW * (fastback ? 0.92 : 0.97), botY: roofY - 0.055, midY: roofY - 0.03, shoulderY: roofY - 0.01, crownY: roofY + 0.02, tuck: 0.16, crownFlat: 0.48 },
    { z: cabEndZ, halfW: cabHalfW * 0.9, botY: beltY - 0.03, midY: beltY + 0.01, shoulderY: beltY + 0.03, crownY: beltY + 0.04, tuck: 0.12, crownFlat: 0.52 }
  ];

  // Glass greenhouse core (slightly inset)
  const glassGeo = buildSculptedCoachwork(roofStations, 99, -99, 0.2, { zSteps: 28 });
  const glassMesh = new THREE.Mesh(glassGeo, mats.glass);
  glassMesh.name = 'cabin_glass_shell';
  group.add(glassMesh);

  // Solid painted roof cap sitting on top of the greenhouse
  const capLen = Math.abs(roofStartZ - roofEndZ);
  const capMidZ = (roofStartZ + roofEndZ) * 0.5;
  const capShape = new THREE.Shape();
  capShape.moveTo(-roofHalfW * 0.96, -0.025);
  capShape.quadraticCurveTo(-roofHalfW * 0.85, 0.02, 0, 0.032);
  capShape.quadraticCurveTo(roofHalfW * 0.85, 0.02, roofHalfW * 0.96, -0.025);
  capShape.lineTo(roofHalfW * 0.9, -0.04);
  capShape.quadraticCurveTo(0, 0.008, -roofHalfW * 0.9, -0.04);
  capShape.closePath();

  const capGeo = new THREE.ExtrudeGeometry(capShape, {
    depth: capLen,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 12
  });
  capGeo.translate(0, roofY, -capLen * 0.5);
  const capMesh = new THREE.Mesh(capGeo, mats.paint);
  capMesh.position.z = capMidZ;
  group.add(capMesh);

  // Pillars (A, B/C)
  const makePillar = (x1, y1, z1, x2, y2, z2, r = 0.022, mat = mats.paint) => {
    const start = new THREE.Vector3(x1, y1, z1);
    const end = new THREE.Vector3(x2, y2, z2);
    const len = start.distanceTo(end);
    const geo = new THREE.CylinderGeometry(r * 0.85, r, len, 8);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      end.clone().sub(start).normalize()
    );
    return mesh;
  };

  for (const s of [-1, 1]) {
    // A-pillar (front windshield frame)
    group.add(makePillar(s * cabHalfW * 0.84, beltY + 0.01, roofStartZ + 0.36, s * roofHalfW * 0.9, roofY - 0.01, roofStartZ + 0.04, 0.022, mats.paint));
    group.add(makePillar(s * cabHalfW * 0.86, beltY + 0.01, roofStartZ + 0.365, s * roofHalfW * 0.92, roofY - 0.01, roofStartZ + 0.045, 0.012, mats.chrome));
    // C-pillar (rear fastback buttress)
    group.add(makePillar(s * cabHalfW * 0.82, beltY + 0.01, cabEndZ + 0.05, s * roofHalfW * 0.86, roofY - 0.01, roofEndZ - 0.02, fastback ? 0.036 : 0.028, mats.paint));
    // B-pillar
    group.add(makePillar(s * cabHalfW * 0.88, beltY + 0.01, (roofStartZ + roofEndZ) * 0.5 - 0.08, s * roofHalfW * 0.92, roofY - 0.02, (roofStartZ + roofEndZ) * 0.5 - 0.08, 0.016, mats.chrome));
  }

  // Optional rear engine-bay louvers (Lamborghini Miura)
  if (louvers) {
    for (let i = 0; i < 6; i++) {
      const lz = roofEndZ - 0.06 - i * 0.14;
      const ly = roofY - 0.06 - i * 0.036;
      const lw = roofHalfW * (1.58 - i * 0.05);
      const slat = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.018, 0.095), mats.darkMetal);
      slat.position.set(0, ly, lz);
      slat.rotation.x = 0.24;
      group.add(slat);
    }
  }

  return group;
}

function buildOpenWindshield(spec, mats) {
  const group = new THREE.Group();
  const { windZ, beltY, topY, halfW, rake = 0.48, wrapAround = false } = spec.windshield;

  // Raked chrome frame + tinted glass windshield
  const wWidth = halfW * 1.72;
  const wHeight = (topY - beltY) / Math.cos(rake);

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(wWidth, wHeight, 0.014),
    mats.glass
  );
  glass.position.set(0, (beltY + topY) * 0.5, windZ - Math.sin(rake) * wHeight * 0.25);
  glass.rotation.x = -rake;
  group.add(glass);

  // Chrome top & side surround
  const topBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, wWidth + 0.04, 10),
    mats.chrome
  );
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(0, topY + 0.005, windZ - Math.sin(rake) * wHeight * 0.68);
  group.add(topBar);

  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.018, wHeight + 0.03, 10),
      mats.chrome
    );
    post.position.set(s * (wWidth * 0.5 + 0.01), (beltY + topY) * 0.5, windZ - Math.sin(rake) * wHeight * 0.25);
    post.rotation.x = -rake;
    group.add(post);

    if (wrapAround) {
      const wingGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.014, wHeight * 0.94, 0.24),
        mats.glass
      );
      wingGlass.position.set(s * (wWidth * 0.5 + 0.01), (beltY + topY) * 0.49, windZ - 0.22);
      wingGlass.rotation.y = s * 0.14;
      group.add(wingGlass);
    }
  }

  return group;
}

/**
 * Era-accurate Wheel Assembly (Tire + Rim + Spokes/Disc + Knock-off + Brake)
 */
function buildWheelAssembly(wheelSpec, mats, isRightSide) {
  const wheel = new THREE.Group();
  const { radius = 0.33, width = 0.21, style = 'wire', whitewall = false } = wheelSpec;
  const rimR = radius * 0.64;

  // Lathe tire cross-section for rounded sidewall shoulder
  const tirePts = [
    new THREE.Vector2(rimR * 0.96, -width * 0.44),
    new THREE.Vector2(radius * 0.88, -width * 0.5),
    new THREE.Vector2(radius, -width * 0.4),
    new THREE.Vector2(radius, width * 0.4),
    new THREE.Vector2(radius * 0.88, width * 0.5),
    new THREE.Vector2(rimR * 0.96, width * 0.44),
    new THREE.Vector2(rimR * 0.96, -width * 0.44)
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 32);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  wheel.add(tire);

  const dir = isRightSide ? 1 : -1;

  if (whitewall) {
    const wwGeo = new THREE.RingGeometry(rimR * 1.02, radius * 0.83, 32);
    wwGeo.rotateY(dir * (Math.PI / 2));
    const ww = new THREE.Mesh(wwGeo, mats.whitewall);
    ww.position.x = dir * (width * 0.495);
    wheel.add(ww);
  }

  // Rim barrel + chrome outer lip
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(rimR, rimR, width * 0.82, 28, 1, true),
    mats.darkMetal
  );
  barrel.rotation.z = Math.PI / 2;
  wheel.add(barrel);

  const lip = new THREE.Mesh(
    new THREE.TorusGeometry(rimR * 0.98, 0.016, 10, 32),
    mats.chrome
  );
  lip.rotation.y = Math.PI / 2;
  lip.position.x = dir * (width * 0.38);
  wheel.add(lip);

  // Inner brake disc & caliper
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(rimR * 0.72, rimR * 0.72, 0.022, 24),
    mats.alloy
  );
  disc.rotation.z = Math.PI / 2;
  disc.position.x = -dir * 0.02;
  wheel.add(disc);

  const caliper = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.09, 0.065),
    mats.darkMetal
  );
  caliper.position.set(-dir * 0.02, rimR * 0.45, 0.04);
  wheel.add(caliper);

  // Style-specific wheel center
  const hubX = dir * (width * 0.24);
  if (style === 'wire') {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.1, 16), mats.chrome);
    hub.rotation.z = Math.PI / 2;
    hub.position.x = hubX;
    wheel.add(hub);

    // 20 crossed wire spokes
    const spokeGeo = new THREE.CylinderGeometry(0.0038, 0.0038, rimR * 0.96, 5);
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2;
      const spoke = new THREE.Mesh(spokeGeo, mats.chrome);
      const midR = rimR * 0.52;
      spoke.position.set(
        hubX + (i % 2 === 0 ? 0.025 : -0.025),
        Math.cos(ang) * midR,
        Math.sin(ang) * midR
      );
      spoke.rotation.x = ang + (i % 2 === 0 ? 0.28 : -0.28);
      spoke.rotation.z = Math.PI / 2 + (i % 2 === 0 ? 0.14 : -0.14);
      wheel.add(spoke);
    }

    // Two-ear knock-off spinner
    const spinner = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.13, 0.02), mats.chrome);
    spinner.position.x = dir * (width * 0.44);
    spinner.rotation.x = 0.6;
    wheel.add(spinner);
  } else if (style === 'campagnolo' || style === 'halibrand') {
    const dishMat = style === 'campagnolo' ? mats.goldTrim : mats.alloy;
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(rimR * 0.88, rimR * 0.88, 0.04, 24), dishMat);
    dish.rotation.z = Math.PI / 2;
    dish.position.x = hubX;
    wheel.add(dish);

    const holeCount = style === 'campagnolo' ? 5 : 6;
    for (let i = 0; i < holeCount; i++) {
      const a = (i / holeCount) * Math.PI * 2;
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.046, 12), mats.darkMetal);
      hole.rotation.z = Math.PI / 2;
      hole.position.set(hubX + dir * 0.002, Math.cos(a) * rimR * 0.54, Math.sin(a) * rimR * 0.54);
      wheel.add(hole);
    }

    const spinner = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.022), mats.chrome);
    spinner.position.x = dir * (width * 0.42);
    wheel.add(spinner);
  } else {
    // Classic German/American steel dish + chrome moon hubcap
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(rimR * 0.9, rimR * 0.9, 0.035, 24), mats.paint);
    dish.rotation.z = Math.PI / 2;
    dish.position.x = hubX;
    wheel.add(dish);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(rimR * 0.56, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      mats.chrome
    );
    cap.rotation.z = -dir * (Math.PI / 2);
    cap.scale.set(1, 0.35, 1);
    cap.position.x = dir * (width * 0.31);
    wheel.add(cap);
  }

  return wheel;
}

/**
 * Complete Sculpted Interior Cabin (Seats, Dash, Gauges, Steering Wheel, Shifter)
 */
function buildInteriorCabin(spec, mats) {
  const cabin = new THREE.Group();
  cabin.name = 'interior_cabin';
  const {
    seatZ = -0.15,
    floorY = 0.22,
    dashZ = 0.56,
    dashY = 0.72,
    seatOffset = 0.32,
    rhd = false,
    bench = false,
    woodWheel = true
  } = spec.interior;

  const driverX = rhd ? seatOffset : -seatOffset;

  // Floor carpet & central transmission tunnel
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 1.35), mats.carpet);
  floor.position.set(0, floorY, (seatZ + dashZ) * 0.5 - 0.1);
  cabin.add(floor);

  const tunnel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 1.25), mats.leather);
  tunnel.position.set(0, floorY + 0.08, (seatZ + dashZ) * 0.5 - 0.08);
  cabin.add(tunnel);

  // Seats (either twin bolstered buckets or wide Eldorado bench)
  if (bench) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 0.52), mats.leather);
    base.position.set(0, floorY + 0.14, seatZ);
    cabin.add(base);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.44, 0.14), mats.leather);
    back.position.set(0, floorY + 0.38, seatZ - 0.22);
    back.rotation.x = -0.18;
    cabin.add(back);
  } else {
    for (const sx of [-seatOffset, seatOffset]) {
      const seat = new THREE.Group();
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.46), mats.leather);
      cushion.position.set(0, floorY + 0.11, 0);
      seat.add(cushion);

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.48, 0.11), mats.leather);
      backrest.position.set(0, floorY + 0.36, -0.2);
      backrest.rotation.x = -0.2;
      seat.add(backrest);

      // Side bolsters
      for (const b of [-0.19, 0.19]) {
        const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.15), mats.leather);
        bolster.position.set(b, floorY + 0.34, -0.17);
        bolster.rotation.x = -0.2;
        seat.add(bolster);
      }

      seat.position.set(sx, 0, seatZ);
      cabin.add(seat);
    }
  }

  // Sculpted Dashboard & Cowled Binnacle
  const dashW = bench ? 1.44 : 1.18;
  const dash = new THREE.Mesh(new THREE.BoxGeometry(dashW, 0.2, 0.26), mats.leather);
  dash.position.set(0, dashY, dashZ);
  cabin.add(dash);

  const dashFascia = new THREE.Mesh(new THREE.BoxGeometry(dashW * 0.94, 0.13, 0.03), spec.dashMat === 'paint' ? mats.paint : mats.alloy);
  dashFascia.position.set(0, dashY - 0.01, dashZ - 0.125);
  cabin.add(dashFascia);

  // Instrument Binnacle & Analog Dials (facing driver)
  const binnacle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.16, 16, 1, false, 0, Math.PI), mats.leather);
  binnacle.rotation.z = Math.PI / 2;
  binnacle.rotation.y = Math.PI / 2;
  binnacle.position.set(driverX, dashY + 0.04, dashZ - 0.08);
  cabin.add(binnacle);

  const dialOffsets = [-0.095, -0.032, 0.032, 0.095];
  for (let i = 0; i < dialOffsets.length; i++) {
    const r = i === 0 || i === 3 ? 0.038 : 0.025;
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(r, 0.005, 8, 20), mats.chrome);
    bezel.position.set(driverX + dialOffsets[i], dashY + 0.02, dashZ - 0.142);
    cabin.add(bezel);

    const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.94, 18), mats.gaugeFace);
    face.rotation.y = Math.PI;
    face.position.set(driverX + dialOffsets[i], dashY + 0.02, dashZ - 0.141);
    cabin.add(face);
  }

  // Classic 3-Spoke Steering Wheel
  const wheelGroup = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.175, 0.014, 10, 28),
    woodWheel ? mats.wood : mats.leather
  );
  wheelGroup.add(rim);

  const centerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.04, 16), mats.chrome);
  centerHub.rotation.x = Math.PI / 2;
  wheelGroup.add(centerHub);

  for (const ang of [Math.PI * 0.12, Math.PI * 0.88, -Math.PI * 0.5]) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.008), mats.alloy);
    spoke.position.set(Math.cos(ang) * 0.085, Math.sin(ang) * 0.085, 0);
    spoke.rotation.z = ang;
    wheelGroup.add(spoke);
  }

  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.34, 10), mats.darkMetal);
  col.rotation.x = Math.PI / 2 - 0.35;
  col.position.set(0, 0.04, 0.17);
  wheelGroup.add(col);

  wheelGroup.position.set(driverX, dashY + 0.03, dashZ - 0.32);
  wheelGroup.rotation.x = -0.35;
  cabin.add(wheelGroup);

  // Gated Chrome Shifter & Knob
  const gate = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.015, 0.12), mats.chrome);
  gate.position.set(0, floorY + 0.165, dashZ - 0.25);
  cabin.add(gate);

  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, 0.18, 8), mats.chrome);
  stalk.position.set(0, floorY + 0.25, dashZ - 0.26);
  stalk.rotation.x = -0.18;
  cabin.add(stalk);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), mats.wood);
  knob.position.set(0, floorY + 0.34, dashZ - 0.28);
  cabin.add(knob);

  // Rearview Mirror
  const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.042, 0.02), mats.chrome);
  mirror.position.set(0, dashY + 0.34, dashZ - 0.12);
  cabin.add(mirror);

  return cabin;
}

/**
 * Shared Chrome Bumpers, Exhausts, Headlights, Taillights & Signature Details
 */
function addCommonDetails(root, spec, mats) {
  const { frontZ, rearZ, wheelR, frontAxleZ, rearAxleZ, trackHalfW } = spec;

  // 4 Wheels + dark inner wheel well drums
  for (const [axZ, isFront] of [[frontAxleZ, true], [rearAxleZ, false]]) {
    // Wheel well inner shadow arch (positioned cleanly above & behind tire inside fender)
    for (const side of [-1, 1]) {
      const wheel = buildWheelAssembly(spec.wheel, mats, side === 1);
      wheel.position.set(side * trackHalfW, wheelR, axZ);
      root.add(wheel);

      const liner = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelR * 1.06, wheelR * 1.06, spec.wheel.width * 1.05, 20, 1, false, -Math.PI * 0.5, Math.PI),
        mats.darkMetal
      );
      liner.rotation.z = Math.PI / 2;
      liner.position.set(side * (trackHalfW - 0.08), wheelR + 0.02, axZ);
      root.add(liner);
    }
  }

  // Headlights
  for (const s of [-1, 1]) {
    const hlGroup = new THREE.Group();
    const { x, y, z, r = 0.095, covered = false, quad = false } = spec.headlights;
    const offsets = quad ? [0, s * 0.18] : [0];
    for (const dx of offsets) {
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 10, 24), mats.chrome);
      bezel.position.set(s * x - dx, y, z);
      hlGroup.add(bezel);

      const lens = new THREE.Mesh(new THREE.SphereGeometry(r * 0.94, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), mats.headlight);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(s * x - dx, y, z - 0.01);
      lens.name = 'headlight_lens';
      hlGroup.add(lens);

      if (covered) {
        const cover = new THREE.Mesh(new THREE.SphereGeometry(r * 1.12, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), mats.glass);
        cover.rotation.x = Math.PI / 2 - 0.28;
        cover.scale.set(1.0, 1.35, 0.8);
        cover.position.set(s * x - dx, y + 0.015, z + 0.025);
        hlGroup.add(cover);
      }
    }
    root.add(hlGroup);
  }

  // Taillights
  for (const s of [-1, 1]) {
    const { x, y, z, style = 'round' } = spec.taillights;
    if (style === 'vertical') {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.19, 0.05), mats.chrome);
      housing.position.set(s * x, y, z);
      root.add(housing);
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.055), mats.taillight);
      lens.position.set(s * x, y, z - 0.005);
      lens.name = 'taillight_lens';
      root.add(lens);
    } else if (style === 'bullets') {
      for (const dy of [0, 0.14]) {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 0.16, 16), mats.chrome);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(s * x, y + dy, z);
        root.add(pod);
        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), mats.taillight);
        lens.position.set(s * x, y + dy, z - 0.08);
        lens.name = 'taillight_lens';
        root.add(lens);
      }
    } else {
      for (const dx of [0, s * 0.11]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.007, 8, 18), mats.chrome);
        ring.position.set(s * x - dx, y, z);
        root.add(ring);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.022, 16), mats.taillight);
        lens.rotation.x = Math.PI / 2;
        lens.position.set(s * x - dx, y, z - 0.005);
        lens.name = 'taillight_lens';
        root.add(lens);
      }
    }
  }

  // Exhaust tips (unless Cobra side pipes)
  if (!spec.sidePipes) {
    const exCount = spec.quadExhaust ? [-0.52, -0.43, 0.43, 0.52] : [-0.46, 0.46];
    const exOff = spec.centerExhaust ? [-0.055, 0.055] : exCount;
    for (const ex of exOff) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.18, 14), mats.chrome);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(ex, 0.19, rearZ - 0.02);
      root.add(pipe);
    }
  }

  // Chrome Bumpers
  if (spec.bumpers === 'full') {
    for (const [bz, dir] of [[frontZ + 0.045, 1], [rearZ - 0.045, -1]]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(spec.bumperW || 1.54, 0.065, 0.065), mats.chrome);
      bar.position.set(0, 0.34, bz);
      root.add(bar);
      for (const sx of [-0.42, 0.42]) {
        const over = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.085), mats.chrome);
        over.position.set(sx, 0.35, bz + dir * 0.025);
        root.add(over);
      }
    }
  } else if (spec.bumpers === 'split') {
    for (const [bz, dir] of [[frontZ + 0.04, 1], [rearZ - 0.04, -1]]) {
      for (const sx of [-1, 1]) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.052, 0.055), mats.chrome);
        blade.position.set(sx * 0.52, 0.33, bz);
        blade.rotation.y = sx * dir * 0.14;
        root.add(blade);
      }
    }
  }

  // Grille
  const g = spec.grille;
  const gFrame = new THREE.Mesh(new THREE.TorusGeometry(g.w * 0.5, 0.015, 10, 28), mats.chrome);
  gFrame.scale.set(1, g.h / g.w, 1);
  gFrame.position.set(0, g.y, frontZ + 0.015);
  root.add(gFrame);

  const gBack = new THREE.Mesh(new THREE.CircleGeometry(g.w * 0.48, 24), mats.darkMetal);
  gBack.scale.set(1, g.h / g.w, 1);
  gBack.position.set(0, g.y, frontZ + 0.008);
  root.add(gBack);

  if (g.style === 'eggcrate' || g.style === 'slats') {
    for (let r = -1; r <= 1; r++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(g.w * 0.82, 0.012, 0.022), mats.chrome);
      slat.position.set(0, g.y + r * g.h * 0.22, frontZ + 0.018);
      root.add(slat);
    }
    if (g.style === 'eggcrate') {
      for (let c = -3; c <= 3; c++) {
        const vbar = new THREE.Mesh(new THREE.BoxGeometry(0.01, g.h * 0.72, 0.02), mats.chrome);
        vbar.position.set(c * g.w * 0.1, g.y, frontZ + 0.018);
        root.add(vbar);
      }
    }
  } else if (g.style === 'starBar') {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(g.w * 0.88, 0.026, 0.03), mats.chrome);
    bar.position.set(0, g.y, frontZ + 0.022);
    root.add(bar);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.01, 8, 20), mats.chrome);
    ring.position.set(0, g.y, frontZ + 0.034);
    root.add(ring);
  }
}

/**
 * Car-Specific Architectural Specifications (all 10 icons!)
 */
const CAR_SPECS = [
  {
    slug: 'ferrari-250-gto',
    paintHex: '#9e171b',
    paintMetalness: 0.22,
    paintRoughness: 0.14,
    interiorHex: '#1b1a1e',
    frontZ: 2.15,
    rearZ: -2.15,
    frontAxleZ: 1.24,
    rearAxleZ: -1.18,
    wheelR: 0.32,
    trackHalfW: 0.73,
    wheel: { radius: 0.32, width: 0.21, style: 'wire' },
    headlights: { x: 0.59, y: 0.58, z: 1.88, r: 0.095, covered: true },
    taillights: { x: 0.56, y: 0.64, z: -2.13, style: 'round' },
    grille: { w: 0.66, h: 0.24, y: 0.34, style: 'eggcrate' },
    bumpers: 'none',
    quadExhaust: true,
    stations: [
      { z: -2.16, halfW: 0.64, botY: 0.24, midY: 0.45, shoulderY: 0.72, crownY: 0.78, tuck: 0.08, crownFlat: 0.55 },
      { z: -1.78, halfW: 0.78, botY: 0.2, midY: 0.48, shoulderY: 0.76, crownY: 0.81, tuck: 0.09, fenderFlare: 0.04 },
      { z: -1.18, halfW: 0.82, botY: 0.19, midY: 0.5, shoulderY: 0.79, crownY: 0.82, tuck: 0.1, fenderFlare: 0.06 },
      { z: -0.45, halfW: 0.79, botY: 0.18, midY: 0.48, shoulderY: 0.76, crownY: 0.79, tuck: 0.1 },
      { z: 0.45, halfW: 0.79, botY: 0.18, midY: 0.48, shoulderY: 0.76, crownY: 0.79, tuck: 0.09 },
      { z: 1.24, halfW: 0.8, botY: 0.2, midY: 0.48, shoulderY: 0.74, crownY: 0.73, tuck: 0.1, fenderFlare: 0.05 },
      { z: 1.82, halfW: 0.7, botY: 0.22, midY: 0.42, shoulderY: 0.6, crownY: 0.59, tuck: 0.12 },
      { z: 2.16, halfW: 0.52, botY: 0.25, midY: 0.36, shoulderY: 0.46, crownY: 0.46, tuck: 0.14 }
    ],
    cabin: {
      cabStartZ: 0.48, roofStartZ: 0.05, roofEndZ: -0.78, cabEndZ: -1.68,
      beltY: 0.77, roofY: 1.15, cabHalfW: 0.69, roofHalfW: 0.56, fastback: true
    },
    interior: { seatZ: -0.35, floorY: 0.21, dashZ: 0.42, dashY: 0.68, seatOffset: 0.28, woodWheel: true },
    custom: (root, mats) => {
      // Iconic Kammback rear ducktail lip
      const lip = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.12), mats.paint);
      lip.position.set(0, 0.79, -2.06);
      lip.rotation.x = 0.22;
      root.add(lip);
      // Triple hood cooling vents
      for (const vx of [-0.18, 0, 0.18]) {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.14), mats.darkMetal);
        vent.position.set(vx, 0.73, 1.32);
        vent.rotation.x = 0.15;
        root.add(vent);
      }
      // Side gill vents
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const gill = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.03), mats.darkMetal);
          gill.position.set(s * 0.805, 0.52, 0.76 - i * 0.075);
          root.add(gill);
        }
      }
    }
  },
  {
    slug: 'mercedes-300sl-gullwing',
    paintHex: '#a3aab3',
    paintMetalness: 0.72,
    paintRoughness: 0.16,
    interiorHex: '#731d25',
    frontZ: 2.2,
    rearZ: -2.2,
    frontAxleZ: 1.26,
    rearAxleZ: -1.16,
    wheelR: 0.33,
    trackHalfW: 0.74,
    wheel: { radius: 0.33, width: 0.2, style: 'moondisc' },
    headlights: { x: 0.61, y: 0.63, z: 2.02, r: 0.1 },
    taillights: { x: 0.58, y: 0.65, z: -2.16, style: 'round' },
    grille: { w: 0.68, h: 0.28, y: 0.44, style: 'starBar' },
    bumpers: 'full',
    bumperW: 1.56,
    stations: [
      { z: -2.2, halfW: 0.68, botY: 0.25, midY: 0.5, shoulderY: 0.74, crownY: 0.79, tuck: 0.1 },
      { z: -1.72, halfW: 0.8, botY: 0.22, midY: 0.52, shoulderY: 0.79, crownY: 0.85, tuck: 0.09 },
      { z: -1.16, halfW: 0.84, botY: 0.2, midY: 0.54, shoulderY: 0.82, crownY: 0.87, tuck: 0.1, fenderFlare: 0.06 },
      { z: -0.35, halfW: 0.82, botY: 0.19, midY: 0.53, shoulderY: 0.81, crownY: 0.84, tuck: 0.1 },
      { z: 0.48, halfW: 0.82, botY: 0.19, midY: 0.53, shoulderY: 0.81, crownY: 0.84, tuck: 0.09 },
      { z: 1.26, halfW: 0.82, botY: 0.21, midY: 0.52, shoulderY: 0.8, crownY: 0.82, tuck: 0.1, fenderFlare: 0.06 },
      { z: 1.88, halfW: 0.73, botY: 0.23, midY: 0.47, shoulderY: 0.69, crownY: 0.7, tuck: 0.12 },
      { z: 2.2, halfW: 0.54, botY: 0.26, midY: 0.4, shoulderY: 0.54, crownY: 0.55, tuck: 0.14 }
    ],
    cabin: {
      cabStartZ: 0.52, roofStartZ: 0.1, roofEndZ: -0.78, cabEndZ: -1.68,
      beltY: 0.82, roofY: 1.24, cabHalfW: 0.72, roofHalfW: 0.58, fastback: true
    },
    interior: { seatZ: -0.32, floorY: 0.25, dashZ: 0.45, dashY: 0.73, seatOffset: 0.28, woodWheel: false },
    custom: (root, mats) => {
      // Wheel eyebrow arches & side fender chrome strakes
      for (const s of [-1, 1]) {
        for (const az of [1.26, -1.16]) {
          const brow = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.022, 8, 20, Math.PI * 0.72), mats.paint);
          brow.rotation.y = Math.PI / 2;
          brow.rotation.z = 0.45;
          brow.position.set(s * 0.84, 0.34, az);
          root.add(brow);
        }
        const strake = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.42), mats.chrome);
        strake.position.set(s * 0.835, 0.64, 0.72);
        root.add(strake);
        // Gullwing roof hinge seam highlight
        const seam = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.015, 0.88), mats.chrome);
        seam.position.set(s * 0.08, 1.255, -0.34);
        root.add(seam);
      }
      // Twin hood power domes
      for (const hx of [-0.22, 0.22]) {
        const dome = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.95), mats.paint);
        dome.position.set(hx, 0.81, 1.28);
        dome.rotation.x = 0.08;
        root.add(dome);
      }
    }
  },
  {
    slug: 'aston-martin-db5',
    paintHex: '#b6bbc2',
    paintMetalness: 0.76,
    paintRoughness: 0.15,
    interiorHex: '#232127',
    frontZ: 2.24,
    rearZ: -2.24,
    frontAxleZ: 1.32,
    rearAxleZ: -1.18,
    wheelR: 0.33,
    trackHalfW: 0.72,
    wheel: { radius: 0.33, width: 0.2, style: 'wire' },
    headlights: { x: 0.6, y: 0.63, z: 2.04, r: 0.095, covered: true },
    taillights: { x: 0.66, y: 0.65, z: -2.21, style: 'vertical' },
    grille: { w: 0.72, h: 0.24, y: 0.4, style: 'slats' },
    bumpers: 'full',
    bumperW: 1.54,
    stations: [
      { z: -2.24, halfW: 0.68, botY: 0.25, midY: 0.52, shoulderY: 0.76, crownY: 0.8, tuck: 0.08 },
      { z: -1.75, halfW: 0.78, botY: 0.21, midY: 0.53, shoulderY: 0.8, crownY: 0.84, tuck: 0.09 },
      { z: -1.18, halfW: 0.81, botY: 0.2, midY: 0.54, shoulderY: 0.82, crownY: 0.86, tuck: 0.09, fenderFlare: 0.03 },
      { z: -0.3, halfW: 0.8, botY: 0.19, midY: 0.53, shoulderY: 0.82, crownY: 0.84, tuck: 0.09 },
      { z: 0.52, halfW: 0.8, botY: 0.19, midY: 0.53, shoulderY: 0.82, crownY: 0.84, tuck: 0.09 },
      { z: 1.32, halfW: 0.79, botY: 0.21, midY: 0.52, shoulderY: 0.8, crownY: 0.81, tuck: 0.1, fenderFlare: 0.03 },
      { z: 1.94, halfW: 0.71, botY: 0.23, midY: 0.46, shoulderY: 0.67, crownY: 0.68, tuck: 0.12 },
      { z: 2.24, halfW: 0.56, botY: 0.26, midY: 0.4, shoulderY: 0.53, crownY: 0.54, tuck: 0.14 }
    ],
    cabin: {
      cabStartZ: 0.56, roofStartZ: 0.1, roofEndZ: -0.82, cabEndZ: -1.72,
      beltY: 0.82, roofY: 1.24, cabHalfW: 0.7, roofHalfW: 0.57, fastback: true
    },
    interior: { seatZ: -0.32, floorY: 0.23, dashZ: 0.48, dashY: 0.73, seatOffset: 0.29, rhd: true, woodWheel: true },
    custom: (root, mats) => {
      // DB5 hood scoop & side chrome strake
      const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.65), mats.paint);
      scoop.position.set(0, 0.81, 1.32);
      scoop.rotation.x = 0.08;
      root.add(scoop);
      for (const s of [-1, 1]) {
        const strake = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.035, 0.36), mats.chrome);
        strake.position.set(s * 0.805, 0.62, 0.76);
        root.add(strake);
      }
    }
  },
  {
    slug: 'jaguar-e-type',
    paintHex: '#0f3828',
    paintMetalness: 0.42,
    paintRoughness: 0.15,
    interiorHex: '#8d5b34',
    frontZ: 2.28,
    rearZ: -2.16,
    frontAxleZ: 1.3,
    rearAxleZ: -1.16,
    wheelR: 0.31,
    trackHalfW: 0.68,
    wheel: { radius: 0.31, width: 0.19, style: 'wire' },
    headlights: { x: 0.52, y: 0.55, z: 1.98, r: 0.092, covered: true },
    taillights: { x: 0.5, y: 0.56, z: -2.14, style: 'round' },
    grille: { w: 0.54, h: 0.17, y: 0.33, style: 'starBar' },
    bumpers: 'split',
    centerExhaust: true,
    stations: [
      { z: -2.16, halfW: 0.6, botY: 0.24, midY: 0.44, shoulderY: 0.68, crownY: 0.73, tuck: 0.1 },
      { z: -1.72, halfW: 0.73, botY: 0.2, midY: 0.46, shoulderY: 0.73, crownY: 0.77, tuck: 0.1 },
      { z: -1.16, halfW: 0.76, botY: 0.18, midY: 0.47, shoulderY: 0.74, crownY: 0.78, tuck: 0.1, fenderFlare: 0.04 },
      { z: -0.35, halfW: 0.75, botY: 0.17, midY: 0.45, shoulderY: 0.72, crownY: 0.75, tuck: 0.1 },
      { z: 0.35, halfW: 0.75, botY: 0.17, midY: 0.45, shoulderY: 0.72, crownY: 0.75, tuck: 0.1 },
      { z: 1.3, halfW: 0.74, botY: 0.19, midY: 0.45, shoulderY: 0.71, crownY: 0.74, tuck: 0.11, fenderFlare: 0.04 },
      { z: 1.95, halfW: 0.63, botY: 0.22, midY: 0.39, shoulderY: 0.56, crownY: 0.58, tuck: 0.14 },
      { z: 2.28, halfW: 0.46, botY: 0.26, midY: 0.33, shoulderY: 0.43, crownY: 0.44, tuck: 0.16 }
    ],
    cabin: {
      cabStartZ: 0.28, roofStartZ: -0.18, roofEndZ: -0.95, cabEndZ: -1.78,
      beltY: 0.73, roofY: 1.12, cabHalfW: 0.66, roofHalfW: 0.52, fastback: true
    },
    interior: { seatZ: -0.48, floorY: 0.19, dashZ: 0.26, dashY: 0.64, seatOffset: 0.27, rhd: true, woodWheel: true },
    custom: (root, mats) => {
      // Iconic long E-Type bonnet power bulge + chrome strips
      const bulge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 1.35), mats.paint);
      bulge.position.set(0, 0.71, 1.18);
      bulge.rotation.x = 0.09;
      root.add(bulge);
      const spear = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.015, 1.38), mats.chrome);
      spear.position.set(0, 0.735, 1.18);
      spear.rotation.x = 0.09;
      root.add(spear);
    }
  },
  {
    slug: 'lamborghini-miura-p400',
    paintHex: '#d99111',
    paintMetalness: 0.38,
    paintRoughness: 0.15,
    interiorHex: '#18181c',
    frontZ: 2.12,
    rearZ: -2.14,
    frontAxleZ: 1.26,
    rearAxleZ: -1.2,
    wheelR: 0.32,
    trackHalfW: 0.77,
    wheel: { radius: 0.32, width: 0.23, style: 'campagnolo' },
    headlights: { x: 0.6, y: 0.46, z: 1.82, r: 0.082 },
    taillights: { x: 0.58, y: 0.56, z: -2.12, style: 'round' },
    grille: { w: 0.84, h: 0.16, y: 0.26, style: 'slats' },
    bumpers: 'none',
    quadExhaust: true,
    stations: [
      { z: -2.14, halfW: 0.74, botY: 0.22, midY: 0.44, shoulderY: 0.69, crownY: 0.72, tuck: 0.08 },
      { z: -1.72, halfW: 0.85, botY: 0.18, midY: 0.46, shoulderY: 0.73, crownY: 0.74, tuck: 0.09 },
      { z: -1.2, halfW: 0.88, botY: 0.17, midY: 0.47, shoulderY: 0.75, crownY: 0.74, tuck: 0.1, fenderFlare: 0.06 },
      { z: -0.45, halfW: 0.84, botY: 0.16, midY: 0.44, shoulderY: 0.7, crownY: 0.72, tuck: 0.12 },
      { z: 0.48, halfW: 0.84, botY: 0.16, midY: 0.43, shoulderY: 0.69, crownY: 0.7, tuck: 0.11 },
      { z: 1.26, halfW: 0.85, botY: 0.18, midY: 0.42, shoulderY: 0.68, crownY: 0.65, tuck: 0.12, fenderFlare: 0.05 },
      { z: 1.84, halfW: 0.78, botY: 0.19, midY: 0.36, shoulderY: 0.52, crownY: 0.5, tuck: 0.14 },
      { z: 2.12, halfW: 0.62, botY: 0.21, midY: 0.28, shoulderY: 0.35, crownY: 0.35, tuck: 0.16 }
    ],
    cabin: {
      cabStartZ: 0.62, roofStartZ: 0.18, roofEndZ: -0.62, cabEndZ: -1.68,
      beltY: 0.69, roofY: 1.04, cabHalfW: 0.73, roofHalfW: 0.58, fastback: true, louvers: true
    },
    interior: { seatZ: -0.15, floorY: 0.18, dashZ: 0.62, dashY: 0.6, seatOffset: 0.28, woodWheel: false },
    custom: (root, mats) => {
      // Iconic Miura headlight eyelashes & B-pillar horn intakes + gold lower rocker sill
      for (const s of [-1, 1]) {
        const lash = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.018, 0.11), mats.darkMetal);
        lash.position.set(s * 0.6, 0.515, 1.8);
        lash.rotation.x = 0.28;
        root.add(lash);
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.16), mats.darkMetal);
        intake.position.set(s * 0.68, 0.77, -0.58);
        intake.rotation.z = -s * 0.28;
        root.add(intake);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 1.95), mats.goldTrim);
        sill.position.set(s * 0.84, 0.21, 0.02);
        root.add(sill);
      }
    }
  },
  {
    slug: 'porsche-356-speedster',
    paintHex: '#181a20',
    paintMetalness: 0.3,
    paintRoughness: 0.12,
    interiorHex: '#9c673b',
    frontZ: 1.94,
    rearZ: -1.94,
    frontAxleZ: 1.06,
    rearAxleZ: -1.04,
    wheelR: 0.3,
    trackHalfW: 0.66,
    wheel: { radius: 0.3, width: 0.18, style: 'moondisc' },
    headlights: { x: 0.55, y: 0.6, z: 1.72, r: 0.095 },
    taillights: { x: 0.55, y: 0.55, z: -1.9, style: 'round' },
    grille: { w: 0.42, h: 0.08, y: 0.29, style: 'slats' },
    bumpers: 'full',
    bumperW: 1.44,
    stations: [
      { z: -1.94, halfW: 0.6, botY: 0.23, midY: 0.43, shoulderY: 0.62, crownY: 0.64, tuck: 0.12 },
      { z: -1.48, halfW: 0.74, botY: 0.2, midY: 0.48, shoulderY: 0.71, crownY: 0.74, tuck: 0.1 },
      { z: -1.04, halfW: 0.77, botY: 0.18, midY: 0.5, shoulderY: 0.74, crownY: 0.76, tuck: 0.1, fenderFlare: 0.04 },
      { z: -0.35, halfW: 0.75, botY: 0.17, midY: 0.49, shoulderY: 0.73, crownY: 0.46, tuck: 0.12 },
      { z: 0.35, halfW: 0.75, botY: 0.17, midY: 0.49, shoulderY: 0.73, crownY: 0.5, tuck: 0.11 },
      { z: 1.06, halfW: 0.76, botY: 0.19, midY: 0.5, shoulderY: 0.73, crownY: 0.71, tuck: 0.11, fenderFlare: 0.04 },
      { z: 1.62, halfW: 0.68, botY: 0.22, midY: 0.44, shoulderY: 0.62, crownY: 0.61, tuck: 0.13 },
      { z: 1.94, halfW: 0.52, botY: 0.25, midY: 0.36, shoulderY: 0.46, crownY: 0.46, tuck: 0.15 }
    ],
    windshield: { windZ: 0.55, beltY: 0.72, topY: 1.03, halfW: 0.66, rake: 0.56 },
    interior: { seatZ: -0.22, floorY: 0.2, dashZ: 0.52, dashY: 0.68, seatOffset: 0.26, woodWheel: false },
    dashMat: 'paint',
    custom: (root, mats) => {
      // Gold side spear trim & rear engine bay dual cooling grilles
      for (const s of [-1, 1]) {
        const spear = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.02, 1.5), mats.goldTrim);
        spear.position.set(s * 0.76, 0.56, 0.0);
        root.add(spear);
        const grille = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.26), mats.chrome);
        grille.position.set(s * 0.16, 0.73, -1.48);
        grille.rotation.x = -0.24;
        root.add(grille);
      }
    }
  },
  {
    slug: 'shelby-cobra-427',
    paintHex: '#15396d',
    stripeHex: '#f4f1ea',
    paintMetalness: 0.52,
    paintRoughness: 0.15,
    interiorHex: '#1a1a1f',
    frontZ: 1.96,
    rearZ: -1.96,
    frontAxleZ: 1.14,
    rearAxleZ: -1.12,
    wheelR: 0.32,
    trackHalfW: 0.77,
    wheel: { radius: 0.32, width: 0.24, style: 'halibrand' },
    headlights: { x: 0.57, y: 0.61, z: 1.78, r: 0.095 },
    taillights: { x: 0.62, y: 0.62, z: -1.94, style: 'round' },
    grille: { w: 0.68, h: 0.28, y: 0.38, style: 'none' },
    bumpers: 'none',
    sidePipes: true,
    stations: [
      { z: -1.96, halfW: 0.68, botY: 0.24, midY: 0.48, shoulderY: 0.72, crownY: 0.75, tuck: 0.1 },
      { z: -1.55, halfW: 0.82, botY: 0.2, midY: 0.52, shoulderY: 0.78, crownY: 0.8, tuck: 0.09, fenderFlare: 0.05 },
      { z: -1.12, halfW: 0.86, botY: 0.19, midY: 0.53, shoulderY: 0.81, crownY: 0.82, tuck: 0.1, fenderFlare: 0.08 },
      { z: -0.35, halfW: 0.8, botY: 0.18, midY: 0.5, shoulderY: 0.74, crownY: 0.46, tuck: 0.12 },
      { z: 0.42, halfW: 0.8, botY: 0.18, midY: 0.5, shoulderY: 0.74, crownY: 0.5, tuck: 0.11 },
      { z: 1.14, halfW: 0.84, botY: 0.2, midY: 0.52, shoulderY: 0.78, crownY: 0.76, tuck: 0.1, fenderFlare: 0.07 },
      { z: 1.72, halfW: 0.72, botY: 0.22, midY: 0.46, shoulderY: 0.66, crownY: 0.65, tuck: 0.13 },
      { z: 1.96, halfW: 0.54, botY: 0.25, midY: 0.38, shoulderY: 0.5, crownY: 0.51, tuck: 0.15 }
    ],
    windshield: { windZ: 0.54, beltY: 0.74, topY: 1.07, halfW: 0.68, rake: 0.48 },
    interior: { seatZ: -0.24, floorY: 0.21, dashZ: 0.52, dashY: 0.7, seatOffset: 0.27, woodWheel: false },
    custom: (root, mats) => {
      // Twin Wimbledon White Le Mans Stripes on hood and trunk
      for (const sx of [-0.14, 0.14]) {
        const frontStripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 1.18), mats.stripe);
        frontStripe.position.set(sx, 0.72, 1.24);
        frontStripe.rotation.x = 0.18;
        root.add(frontStripe);
        const rearStripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.92), mats.stripe);
        rearStripe.position.set(sx, 0.79, -1.42);
        rearStripe.rotation.x = -0.06;
        root.add(rearStripe);
      }
      // Hood Scoop
      const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.44), mats.paint);
      scoop.position.set(0, 0.76, 1.18);
      root.add(scoop);
      // Driver single chrome Roll Hoop
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 10, 22, Math.PI), mats.chrome);
      hoop.position.set(-0.27, 0.82, -0.64);
      root.add(hoop);
      // Exposed Chrome Side Pipes
      for (const s of [-1, 1]) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.55, 16), mats.chrome);
        pipe.rotation.x = Math.PI / 2;
        pipe.position.set(s * 0.85, 0.24, 0.02);
        root.add(pipe);
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 14), mats.chrome);
        tip.rotation.x = Math.PI / 2;
        tip.rotation.y = s * 0.35;
        tip.position.set(s * 0.87, 0.24, -0.78);
        root.add(tip);
      }
    }
  },
  {
    slug: 'bugatti-type-57-atlantic',
    paintHex: '#111a2e',
    paintMetalness: 0.65,
    paintRoughness: 0.15,
    interiorHex: '#7a4f2b',
    frontZ: 2.38,
    rearZ: -2.36,
    frontAxleZ: 1.58,
    rearAxleZ: -1.4,
    wheelR: 0.37,
    trackHalfW: 0.73,
    wheel: { radius: 0.37, width: 0.16, style: 'wire' },
    headlights: { x: 0.56, y: 0.74, z: 1.88, r: 0.105 },
    taillights: { x: 0.48, y: 0.58, z: -2.28, style: 'round' },
    grille: { w: 0.44, h: 0.52, y: 0.6, style: 'slats' },
    bumpers: 'split',
    quadExhaust: true,
    stations: [
      { z: -2.36, halfW: 0.5, botY: 0.26, midY: 0.42, shoulderY: 0.56, crownY: 0.62, tuck: 0.14 },
      { z: -1.85, halfW: 0.66, botY: 0.24, midY: 0.5, shoulderY: 0.72, crownY: 0.8, tuck: 0.12 },
      { z: -1.4, halfW: 0.74, botY: 0.22, midY: 0.55, shoulderY: 0.8, crownY: 0.88, tuck: 0.11, fenderFlare: 0.08 },
      { z: -0.45, halfW: 0.72, botY: 0.21, midY: 0.55, shoulderY: 0.84, crownY: 0.89, tuck: 0.1 },
      { z: 0.45, halfW: 0.64, botY: 0.22, midY: 0.56, shoulderY: 0.86, crownY: 0.92, tuck: 0.1 },
      { z: 1.58, halfW: 0.62, botY: 0.24, midY: 0.56, shoulderY: 0.84, crownY: 0.9, tuck: 0.12, fenderFlare: 0.1 },
      { z: 2.1, halfW: 0.44, botY: 0.26, midY: 0.54, shoulderY: 0.78, crownY: 0.84, tuck: 0.14 },
      { z: 2.38, halfW: 0.3, botY: 0.28, midY: 0.5, shoulderY: 0.72, crownY: 0.76, tuck: 0.16 }
    ],
    cabin: {
      cabStartZ: 0.25, roofStartZ: -0.2, roofEndZ: -0.95, cabEndZ: -1.88,
      beltY: 0.86, roofY: 1.32, cabHalfW: 0.63, roofHalfW: 0.52, fastback: true
    },
    interior: { seatZ: -0.56, floorY: 0.24, dashZ: 0.2, dashY: 0.78, seatOffset: 0.24, rhd: true, woodWheel: true },
    custom: (root, mats) => {
      // Iconic Bugatti Type 57 Atlantic Riveted Dorsal Spine!
      const spineCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.77, 2.32),
        new THREE.Vector3(0, 0.93, 1.25),
        new THREE.Vector3(0, 0.94, 0.35),
        new THREE.Vector3(0, 1.33, -0.22),
        new THREE.Vector3(0, 1.34, -0.92),
        new THREE.Vector3(0, 0.9, -1.78),
        new THREE.Vector3(0, 0.64, -2.33)
      ]);
      const spineGeo = new THREE.TubeGeometry(spineCurve, 44, 0.022, 8, false);
      const spine = new THREE.Mesh(spineGeo, mats.paint);
      root.add(spine);
      const rivetLine = new THREE.Mesh(new THREE.TubeGeometry(spineCurve, 44, 0.008, 6, false), mats.chrome);
      rivetLine.position.y = 0.015;
      root.add(rivetLine);

      // Sweeping Teardrop Pontoon Fenders arching cleanly over front & rear wire wheels
      for (const s of [-1, 1]) {
        const fCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.72, 0.28, 2.08),
          new THREE.Vector3(s * 0.72, 0.8, 1.72),
          new THREE.Vector3(s * 0.72, 0.78, 1.32),
          new THREE.Vector3(s * 0.72, 0.34, 0.75)
        ]);
        const fArch = new THREE.Mesh(new THREE.TubeGeometry(fCurve, 26, 0.125, 12, false), mats.paint);
        root.add(fArch);

        const rCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.72, 0.34, -0.82),
          new THREE.Vector3(s * 0.72, 0.81, -1.36),
          new THREE.Vector3(s * 0.72, 0.7, -1.8),
          new THREE.Vector3(s * 0.66, 0.28, -2.14)
        ]);
        const rArch = new THREE.Mesh(new THREE.TubeGeometry(rCurve, 26, 0.125, 12, false), mats.paint);
        root.add(rArch);
      }
    }
  },
  {
    slug: 'ferrari-250-gt-swb',
    paintHex: '#43474f',
    paintMetalness: 0.74,
    paintRoughness: 0.16,
    interiorHex: '#6f1d24',
    frontZ: 2.14,
    rearZ: -2.14,
    frontAxleZ: 1.24,
    rearAxleZ: -1.16,
    wheelR: 0.32,
    trackHalfW: 0.72,
    wheel: { radius: 0.32, width: 0.2, style: 'wire' },
    headlights: { x: 0.59, y: 0.62, z: 1.98, r: 0.095 },
    taillights: { x: 0.62, y: 0.64, z: -2.11, style: 'vertical' },
    grille: { w: 0.76, h: 0.22, y: 0.38, style: 'eggcrate' },
    bumpers: 'split',
    quadExhaust: true,
    stations: [
      { z: -2.14, halfW: 0.67, botY: 0.24, midY: 0.5, shoulderY: 0.75, crownY: 0.79, tuck: 0.08 },
      { z: -1.7, halfW: 0.78, botY: 0.21, midY: 0.52, shoulderY: 0.78, crownY: 0.82, tuck: 0.09 },
      { z: -1.16, halfW: 0.81, botY: 0.19, midY: 0.53, shoulderY: 0.81, crownY: 0.84, tuck: 0.09, fenderFlare: 0.04 },
      { z: -0.35, halfW: 0.79, botY: 0.18, midY: 0.51, shoulderY: 0.79, crownY: 0.81, tuck: 0.09 },
      { z: 0.48, halfW: 0.79, botY: 0.18, midY: 0.51, shoulderY: 0.79, crownY: 0.81, tuck: 0.09 },
      { z: 1.24, halfW: 0.79, botY: 0.2, midY: 0.51, shoulderY: 0.78, crownY: 0.79, tuck: 0.1, fenderFlare: 0.04 },
      { z: 1.84, halfW: 0.7, botY: 0.22, midY: 0.45, shoulderY: 0.66, crownY: 0.67, tuck: 0.12 },
      { z: 2.14, halfW: 0.55, botY: 0.25, midY: 0.38, shoulderY: 0.5, crownY: 0.52, tuck: 0.14 }
    ],
    cabin: {
      cabStartZ: 0.52, roofStartZ: 0.06, roofEndZ: -0.8, cabEndZ: -1.68,
      beltY: 0.79, roofY: 1.2, cabHalfW: 0.69, roofHalfW: 0.56, fastback: true
    },
    interior: { seatZ: -0.32, floorY: 0.22, dashZ: 0.45, dashY: 0.71, seatOffset: 0.28, woodWheel: true },
    custom: (root, mats) => {
      // SWB front-wing and C-pillar chrome vents + nose driving lights
      for (const s of [-1, 1]) {
        const fog = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 14), mats.headlight);
        fog.rotation.x = Math.PI / 2;
        fog.position.set(s * 0.24, 0.39, 2.155);
        fog.name = 'headlight_lens';
        root.add(fog);
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.09, 0.14), mats.chrome);
        vent.position.set(s * 0.795, 0.56, 0.76);
        root.add(vent);
      }
      const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.48), mats.paint);
      scoop.position.set(0, 0.79, 1.32);
      scoop.rotation.x = 0.08;
      root.add(scoop);
    }
  },
  {
    slug: 'cadillac-eldorado-biarritz',
    paintHex: '#dfd3bc',
    paintMetalness: 0.32,
    paintRoughness: 0.14,
    interiorHex: '#8d5b34',
    frontZ: 2.74,
    rearZ: -2.74,
    frontAxleZ: 1.66,
    rearAxleZ: -1.58,
    wheelR: 0.35,
    trackHalfW: 0.82,
    wheel: { radius: 0.35, width: 0.22, style: 'moondisc', whitewall: true },
    headlights: { x: 0.66, y: 0.63, z: 2.66, r: 0.088, quad: true },
    taillights: { x: 0.88, y: 0.92, z: -2.62, style: 'bullets' },
    grille: { w: 1.15, h: 0.22, y: 0.44, style: 'eggcrate' },
    bumpers: 'full',
    bumperW: 1.88,
    stations: [
      { z: -2.74, halfW: 0.84, botY: 0.26, midY: 0.54, shoulderY: 0.79, crownY: 0.76, tuck: 0.06 },
      { z: -2.18, halfW: 0.94, botY: 0.24, midY: 0.56, shoulderY: 0.83, crownY: 0.82, tuck: 0.06 },
      { z: -1.58, halfW: 0.96, botY: 0.22, midY: 0.58, shoulderY: 0.86, crownY: 0.84, tuck: 0.06, fenderFlare: 0.03 },
      { z: -0.5, halfW: 0.95, botY: 0.2, midY: 0.56, shoulderY: 0.84, crownY: 0.52, tuck: 0.07 },
      { z: 0.62, halfW: 0.95, botY: 0.2, midY: 0.56, shoulderY: 0.84, crownY: 0.56, tuck: 0.07 },
      { z: 1.66, halfW: 0.95, botY: 0.22, midY: 0.58, shoulderY: 0.86, crownY: 0.86, tuck: 0.07, fenderFlare: 0.03 },
      { z: 2.38, halfW: 0.92, botY: 0.24, midY: 0.54, shoulderY: 0.78, crownY: 0.8, tuck: 0.08 },
      { z: 2.74, halfW: 0.84, botY: 0.27, midY: 0.48, shoulderY: 0.68, crownY: 0.7, tuck: 0.09 }
    ],
    windshield: { windZ: 0.74, beltY: 0.83, topY: 1.24, halfW: 0.86, rake: 0.42, wrapAround: true },
    interior: { seatZ: -0.18, floorY: 0.24, dashZ: 0.72, dashY: 0.8, seatOffset: 0.36, bench: true, woodWheel: false },
    dashMat: 'paint',
    custom: (root, mats) => {
      // Iconic 1959 Eldorado Soaring Jet-Age Tailfins + Chrome Spears
      const finShape = new THREE.Shape();
      finShape.moveTo(0, 0);
      finShape.lineTo(1.58, 0.02);
      finShape.lineTo(1.86, 0.46);
      finShape.lineTo(1.52, 0.43);
      finShape.lineTo(0, 0.04);
      finShape.closePath();

      const finGeo = new THREE.ExtrudeGeometry(finShape, {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 2
      });
      finGeo.rotateY(Math.PI / 2);

      for (const s of [-1, 1]) {
        const fin = new THREE.Mesh(finGeo, mats.paint);
        fin.position.set(s * 0.88 - (s === 1 ? 0.06 : 0), 0.79, -0.82);
        root.add(fin);

        const finTrim = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 1.88), mats.chrome);
        finTrim.position.set(s * 0.88, 1.03, -1.74);
        finTrim.rotation.x = 0.23;
        root.add(finTrim);

        // Full-length side chrome spear
        const spear = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.04, 4.6), mats.chrome);
        spear.position.set(s * 0.955, 0.56, 0);
        root.add(spear);

        // Front Dagmar chrome bumper bullets
        const dagmar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.18, 16), mats.chrome);
        dagmar.rotation.x = Math.PI / 2;
        dagmar.position.set(s * 0.58, 0.34, 2.86);
        root.add(dagmar);
      }
    }
  }
];

async function generateAll() {
  const exporter = new GLTFExporter();
  for (const spec of CAR_SPECS) {
    const root = new THREE.Group();
    root.name = spec.slug;
    const mats = makeMaterials(spec);

    // Sculpted Coachwork Shell
    const bodyGeo = buildSculptedCoachwork(
      spec.stations,
      spec.frontAxleZ,
      spec.rearAxleZ,
      spec.wheelR
    );
    const bodyMesh = new THREE.Mesh(bodyGeo, mats.paint);
    bodyMesh.name = 'coachwork_body';
    root.add(bodyMesh);

    // Chassis Undertray
    const trayLen = (spec.frontZ - spec.rearZ) * 0.86;
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(spec.trackHalfW * 1.48, 0.08, trayLen),
      mats.darkMetal
    );
    tray.position.set(0, 0.21, 0);
    root.add(tray);

    // Greenhouse or Open Windshield
    if (spec.cabin) {
      root.add(buildCoupeGreenhouse(spec, mats));
    } else if (spec.windshield) {
      root.add(buildOpenWindshield(spec, mats));
    }

    // Complete Interior Cabin
    root.add(buildInteriorCabin(spec, mats));

    // Wheels, Brakes, Bumpers, Grilles, Headlights, Taillights
    addCommonDetails(root, spec, mats);

    // Signature Coachwork Details
    if (spec.custom) {
      spec.custom(root, mats);
    }

    // Export binary GLB
    const glbBuffer = await exporter.parseAsync(root, { binary: true });
    const outPath = path.join(OUT_DIR, `${spec.slug}.glb`);
    fs.writeFileSync(outPath, Buffer.from(glbBuffer));
    const kb = (glbBuffer.byteLength / 1024).toFixed(1);
    console.log(`Generated ${spec.slug}.glb (${kb} KB)`);
  }
}

generateAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
