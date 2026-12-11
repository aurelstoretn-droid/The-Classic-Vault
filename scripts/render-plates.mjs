/**
 * THE CLASSIC VAULT — Software 3D Studio Plate Renderer
 * Loads actual binary .glb models via Three.js GLTFLoader in Node.js,
 * rasterizes with Z-buffer, Blinn-Phong + Fresnel clearcoat reflections,
 * dark museum fluted backdrop, and floor spotlight, outputting .ppm for JPEG conversion.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VAULT_CARS } from '../js/cars-data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets/images/cars');

// Polyfill minimal browser globals for GLTFLoader in Node
if (typeof globalThis.self === 'undefined') globalThis.self = globalThis;

const TARGETS = [
  'lamborghini-miura-p400',
  'porsche-356-speedster',
  'bugatti-type-57-atlantic',
  'ferrari-250-gt-swb',
  'cadillac-eldorado-biarritz'
];

const W = 1280;
const H = 720;

function clamp(v, lo = 0, hi = 1) {
  return v < lo ? lo : v > hi ? hi : v;
}

function renderCarPlate(sceneRoot, car) {
  const camPos = new THREE.Vector3(...car.cameraPresets.threeQuarter.pos).multiplyScalar(0.95);
  const camTarget = new THREE.Vector3(...car.cameraPresets.threeQuarter.target);
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 100);
  camera.position.copy(camPos);
  camera.lookAt(camTarget);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();

  const viewProj = new THREE.Matrix4().multiplyMatrices(
    camera.projectionMatrix,
    camera.matrixWorldInverse
  );

  // Framebuffers
  const colorBuf = new Float32Array(W * H * 3);
  const depthBuf = new Float32Array(W * H).fill(Infinity);

  // 1. Paint dark luxury obsidian museum background + fluted columns + floor spotlight
  for (let y = 0; y < H; y++) {
    const ny = y / H;
    for (let x = 0; x < W; x++) {
      const nx = x / W;
      const idx = (y * W + x) * 3;
      const dx = (nx - 0.5) * 1.6;
      const dy = ny - 0.58;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Base charcoal/obsidian gradient
      let r = 11 + Math.max(0, 1 - dist * 1.45) * 16;
      let g = 12 + Math.max(0, 1 - dist * 1.45) * 14;
      let b = 16 + Math.max(0, 1 - dist * 1.45) * 13;

      // Subtle architectural fluted wall bands in upper half
      if (ny < 0.62) {
        const flute = Math.pow(0.5 + 0.5 * Math.sin(nx * 46), 3);
        const wallFade = Math.max(0, 1 - ny / 0.62);
        const warmGlow = Math.max(0, 1 - Math.abs(nx - 0.5) * 1.8) * wallFade;
        r += flute * 5 + warmGlow * 14;
        g += flute * 4 + warmGlow * 10;
        b += flute * 4 + warmGlow * 6;
      } else {
        // Polished basalt floor with warm spotlight pool & soft car shadow ellipse
        const floorT = (ny - 0.62) / 0.38;
        const pool = Math.exp(-((nx - 0.5) * (nx - 0.5) * 9 + (ny - 0.72) * (ny - 0.72) * 36));
        const shadow = Math.exp(-((nx - 0.5) * (nx - 0.5) * 18 + (ny - 0.69) * (ny - 0.69) * 95));
        r = (14 + pool * 38) * (1 - shadow * 0.78) + floorT * 4;
        g = (14 + pool * 30) * (1 - shadow * 0.78) + floorT * 4;
        b = (18 + pool * 18) * (1 - shadow * 0.78) + floorT * 5;
      }

      colorBuf[idx] = r / 255;
      colorBuf[idx + 1] = g / 255;
      colorBuf[idx + 2] = b / 255;
    }
  }

  // Lighting vectors
  const L1 = new THREE.Vector3(4.5, 6.8, 4.8).normalize(); // Champagne key
  const L2 = new THREE.Vector3(-5.2, 3.8, -4.5).normalize(); // Warm bronze rim
  const L3 = new THREE.Vector3(0, 7.0, 0).normalize(); // Overhead softbox

  // Gather triangles
  sceneRoot.updateMatrixWorld(true);
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3();
  const nA = new THREE.Vector3(), nB = new THREE.Vector3(), nC = new THREE.Vector3();
  const cA = new THREE.Vector4(), cB = new THREE.Vector4(), cC = new THREE.Vector4();
  const normalMat = new THREE.Matrix3();

  sceneRoot.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry) return;
    const geo = obj.geometry;
    const pos = geo.attributes.position;
    if (!pos) return;
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const norm = geo.attributes.normal;
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (!mat) return;

    const baseCol = mat.color || new THREE.Color(0x888888);
    const emisCol = mat.emissive || new THREE.Color(0x000000);
    const emisInt = mat.emissiveIntensity ?? 0;
    const metalness = mat.metalness ?? 0.2;
    const roughness = mat.roughness ?? 0.4;
    const opacity = mat.transparent ? (mat.opacity ?? 0.4) : 1.0;

    normalMat.getNormalMatrix(obj.matrixWorld);
    const index = geo.index;
    const triCount = index ? index.count / 3 : pos.count / 3;

    for (let t = 0; t < triCount; t++) {
      const i0 = index ? index.getX(t * 3) : t * 3;
      const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;

      vA.fromBufferAttribute(pos, i0).applyMatrix4(obj.matrixWorld);
      vB.fromBufferAttribute(pos, i1).applyMatrix4(obj.matrixWorld);
      vC.fromBufferAttribute(pos, i2).applyMatrix4(obj.matrixWorld);

      nA.fromBufferAttribute(norm, i0).applyMatrix3(normalMat).normalize();
      nB.fromBufferAttribute(norm, i1).applyMatrix3(normalMat).normalize();
      nC.fromBufferAttribute(norm, i2).applyMatrix3(normalMat).normalize();

      cA.set(vA.x, vA.y, vA.z, 1).applyMatrix4(viewProj);
      cB.set(vB.x, vB.y, vB.z, 1).applyMatrix4(viewProj);
      cC.set(vC.x, vC.y, vC.z, 1).applyMatrix4(viewProj);

      if (cA.w <= 0.05 || cB.w <= 0.05 || cC.w <= 0.05) continue;

      const sx0 = (cA.x / cA.w * 0.5 + 0.5) * W;
      const sy0 = (-cA.y / cA.w * 0.5 + 0.5) * H;
      const sz0 = cA.z / cA.w;

      const sx1 = (cB.x / cB.w * 0.5 + 0.5) * W;
      const sy1 = (-cB.y / cB.w * 0.5 + 0.5) * H;
      const sz1 = cB.z / cB.w;

      const sx2 = (cC.x / cC.w * 0.5 + 0.5) * W;
      const sy2 = (-cC.y / cC.w * 0.5 + 0.5) * H;
      const sz2 = cC.z / cC.w;

      const area = (sx1 - sx0) * (sy2 - sy0) - (sx2 - sx0) * (sy1 - sy0);
      if (Math.abs(area) < 0.01) continue;
      const invArea = 1 / area;

      const minX = Math.max(0, Math.floor(Math.min(sx0, sx1, sx2)));
      const maxX = Math.min(W - 1, Math.ceil(Math.max(sx0, sx1, sx2)));
      const minY = Math.max(0, Math.floor(Math.min(sy0, sy1, sy2)));
      const maxY = Math.min(H - 1, Math.ceil(Math.max(sy0, sy1, sy2)));

      for (let py = minY; py <= maxY; py++) {
        for (let px = minX; px <= maxX; px++) {
          const w0 = ((sx1 - px - 0.5) * (sy2 - py - 0.5) - (sx2 - px - 0.5) * (sy1 - py - 0.5)) * invArea;
          const w1 = ((sx2 - px - 0.5) * (sy0 - py - 0.5) - (sx0 - px - 0.5) * (sy2 - py - 0.5)) * invArea;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;

          const z = w0 * sz0 + w1 * sz1 + w2 * sz2;
          const pIdx = py * W + px;
          if (z >= depthBuf[pIdx]) continue;
          if (opacity > 0.85) depthBuf[pIdx] = z;

          // Interpolated world position & normal
          const wx = w0 * vA.x + w1 * vB.x + w2 * vC.x;
          const wy = w0 * vA.y + w1 * vB.y + w2 * vC.y;
          const wz = w0 * vA.z + w1 * vB.z + w2 * vC.z;

          let nx = w0 * nA.x + w1 * nB.x + w2 * nC.x;
          let ny = w0 * nA.y + w1 * nB.y + w2 * nC.y;
          let nz = w0 * nA.z + w1 * nB.z + w2 * nC.z;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nx /= nLen; ny /= nLen; nz /= nLen;

          // View vector
          let vx = camPos.x - wx, vy = camPos.y - wy, vz = camPos.z - wz;
          const vLen = Math.hypot(vx, vy, vz) || 1;
          vx /= vLen; vy /= vLen; vz /= vLen;

          if (nx * vx + ny * vy + nz * vz < 0) {
            nx = -nx; ny = -ny; nz = -nz;
          }

          // Diffuse & Studio Specular
          const ndotl1 = Math.max(0, nx * L1.x + ny * L1.y + nz * L1.z);
          const ndotl2 = Math.max(0, nx * L2.x + ny * L2.y + nz * L2.z);
          const ndotl3 = Math.max(0, nx * L3.x + ny * L3.y + nz * L3.z);

          // Half-vectors
          let hx1 = L1.x + vx, hy1 = L1.y + vy, hz1 = L1.z + vz;
          const h1Len = Math.hypot(hx1, hy1, hz1) || 1;
          hx1 /= h1Len; hy1 /= h1Len; hz1 /= h1Len;
          const shininess = 18 + (1 - roughness) * 140;
          const spec1 = Math.pow(Math.max(0, nx * hx1 + ny * hy1 + nz * hz1), shininess);

          let hx3 = L3.x + vx, hy3 = L3.y + vy, hz3 = L3.z + vz;
          const h3Len = Math.hypot(hx3, hy3, hz3) || 1;
          hx3 /= h3Len; hy3 /= h3Len; hz3 /= h3Len;
          const spec3 = Math.pow(Math.max(0, nx * hx3 + ny * hy3 + nz * hz3), shininess * 1.4);

          const fresnel = Math.pow(1 - Math.max(0, nx * vx + ny * vy + nz * vz), 3.5);
          const envY = 0.5 + 0.5 * ny;
          const envR = 0.08 + envY * 0.22;
          const envG = 0.08 + envY * 0.19;
          const envB = 0.1 + envY * 0.16;

          const diffFactor = (1 - metalness * 0.65) * (0.22 + ndotl1 * 0.92 + ndotl3 * 0.32);
          const specFactor = (0.22 + metalness * 0.78) * (spec1 * 1.1 + spec3 * 0.8);
          const rimFactor = ndotl2 * 0.45 + fresnel * (0.24 + metalness * 0.4);

          const specTintR = metalness > 0.45 ? (0.45 + 0.55 * baseCol.r) : 1.0;
          const specTintG = metalness > 0.45 ? (0.42 + 0.55 * baseCol.g) : 0.94;
          const specTintB = metalness > 0.45 ? (0.38 + 0.55 * baseCol.b) : 0.82;

          let rr = baseCol.r * diffFactor + specTintR * specFactor + 0.88 * rimFactor * (0.35 + 0.65 * baseCol.r) + envR * baseCol.r * (metalness * 0.85 + 0.25) + emisCol.r * emisInt;
          let gg = baseCol.g * diffFactor + specTintG * specFactor + 0.72 * rimFactor * (0.35 + 0.65 * baseCol.g) + envG * baseCol.g * (metalness * 0.85 + 0.25) + emisCol.g * emisInt;
          let bb = baseCol.b * diffFactor + specTintB * specFactor + 0.45 * rimFactor * (0.35 + 0.65 * baseCol.b) + envB * baseCol.b * (metalness * 0.85 + 0.25) + emisCol.b * emisInt;

          // Simple ACES-ish tone curve
          rr = clamp((rr * (2.51 * rr + 0.03)) / (rr * (2.43 * rr + 0.59) + 0.14));
          gg = clamp((gg * (2.51 * gg + 0.03)) / (gg * (2.43 * gg + 0.59) + 0.14));
          bb = clamp((bb * (2.51 * bb + 0.03)) / (bb * (2.43 * bb + 0.59) + 0.14));

          // Gamma sRGB
          rr = Math.pow(rr, 1 / 2.2);
          gg = Math.pow(gg, 1 / 2.2);
          bb = Math.pow(bb, 1 / 2.2);

          const cIdx = pIdx * 3;
          if (opacity < 1.0) {
            colorBuf[cIdx] = colorBuf[cIdx] * (1 - opacity) + rr * opacity;
            colorBuf[cIdx + 1] = colorBuf[cIdx + 1] * (1 - opacity) + gg * opacity;
            colorBuf[cIdx + 2] = colorBuf[cIdx + 2] * (1 - opacity) + bb * opacity;
          } else {
            colorBuf[cIdx] = rr;
            colorBuf[cIdx + 1] = gg;
            colorBuf[cIdx + 2] = bb;
          }
        }
      }
    }
  });

  // Encode PPM P6
  const header = Buffer.from(`P6\n${W} ${H}\n255\n`, 'ascii');
  const pixels = Buffer.allocUnsafe(W * H * 3);
  for (let i = 0; i < W * H * 3; i++) {
    pixels[i] = Math.round(clamp(colorBuf[i]) * 255);
  }
  return Buffer.concat([header, pixels]);
}

async function run() {
  const loader = new GLTFLoader();
  for (const slug of TARGETS) {
    const car = VAULT_CARS.find((c) => c.slug === slug);
    const glbPath = path.join(ROOT, 'assets/models', `${slug}.glb`);
    const buf = fs.readFileSync(glbPath);
    const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

    const gltf = await new Promise((resolve, reject) => loader.parse(ab, '', resolve, reject));
    const ppmBuf = renderCarPlate(gltf.scene, car);
    const ppmPath = path.join(OUT_DIR, `${slug}.ppm`);
    const jpgPath = path.join(OUT_DIR, `${slug}.jpg`);
    fs.writeFileSync(ppmPath, ppmBuf);

    execFileSync('python', [
      '-c',
      `from PIL import Image; im = Image.open(r"${ppmPath}"); im.save(r"${jpgPath}", quality=92)`
    ]);
    fs.unlinkSync(ppmPath);
    console.log(`Rendered ${slug}.jpg`);
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
