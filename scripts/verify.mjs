import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VAULT_CARS } from '../js/cars-data.js';

if (typeof globalThis.self === 'undefined') globalThis.self = globalThis;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const pages = ['index.html', 'collection.html', 'experience.html', 'about.html', 'contact.html'];
const errors = [];

for (const p of pages) {
  const full = path.join(ROOT, p);
  if (!fs.existsSync(full)) {
    errors.push(`Missing page: ${p}`);
    continue;
  }
  const html = fs.readFileSync(full, 'utf8');
  for (const nav of pages) {
    if (!html.includes(`./${nav}`)) errors.push(`${p} missing link to ./${nav}`);
  }
  if (/href="#[^"]*"/.test(html)) {
    errors.push(`${p} contains anchor-scroll href="#" link`);
  }
  for (const m of html.matchAll(/(?:href|src)="(\.\/[^"?#]+)"/g)) {
    const target = path.join(ROOT, m[1]);
    if (!fs.existsSync(target)) errors.push(`${p} broken local ref: ${m[1]}`);
  }
}

for (const jsFile of ['js/main.js', 'js/cars-data.js', 'js/collection.js', 'js/contact.js', 'js/experience.js']) {
  execFileSync('node', ['--check', path.join(ROOT, jsFile)]);
}

const loader = new GLTFLoader();
for (const car of VAULT_CARS) {
  const imgPath = path.join(ROOT, car.image);
  const glbPath = path.join(ROOT, car.modelPath);
  if (!fs.existsSync(imgPath)) errors.push(`Missing image: ${car.image}`);
  if (!fs.existsSync(glbPath)) {
    errors.push(`Missing GLB: ${car.modelPath}`);
    continue;
  }
  const buf = fs.readFileSync(glbPath);
  if (buf.subarray(0, 4).toString('ascii') !== 'glTF') {
    errors.push(`Invalid GLB magic header: ${car.modelPath}`);
  }
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const gltf = await new Promise((resolve, reject) => loader.parse(ab, '', resolve, reject));
  let hasCabin = false;
  let meshCount = 0;
  gltf.scene.traverse((o) => {
    if (o.name === 'interior_cabin') hasCabin = true;
    if (o.isMesh) meshCount++;
  });
  if (!hasCabin) errors.push(`${car.slug} missing interior_cabin group`);
  if (meshCount < 10) errors.push(`${car.slug} low mesh count: ${meshCount}`);
  console.log(`  [OK] ${car.name} (${car.year}) -> GLB meshes: ${meshCount}, interior_cabin: ${hasCabin}`);
}

const vendorFiles = ['three.module.min.js', 'OrbitControls.js', 'GLTFLoader.js', 'RoomEnvironment.js', 'BufferGeometryUtils.js'];
for (const vf of vendorFiles) {
  if (!fs.existsSync(path.join(ROOT, 'js/vendor/three', vf))) {
    errors.push(`Missing Three.js vendor file: ${vf}`);
  }
}

console.log(`Verified ${pages.length} HTML pages, ${VAULT_CARS.length} classic cars, 5 JS modules, and ${VAULT_CARS.length} binary GLBs.`);
if (errors.length) {
  console.error('ERRORS:', errors);
  process.exit(1);
}
console.log('ALL CHECKS PASSED.');
