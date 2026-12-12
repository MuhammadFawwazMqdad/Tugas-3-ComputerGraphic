import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.FogExp2(0x87ceeb, 0.015);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(4.5, 4.2, 8.5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.appendChild(renderer.domElement);

function createTileTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ece6d8';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#c5bca8';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function createCarpetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#145a32';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 1004, 492);
  const slotW = 1024 / 8;
  for (let i = 0; i < 8; i++) {
    const x = i * slotW;
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 12, 30, slotW - 24, 452);
    ctx.beginPath();
    ctx.arc(x + slotW / 2, 110, 35, Math.PI, 0);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  return tex;
}

function createCalligraphyTexture(text, bg = '#1a252f', fg = '#f1c40f') {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 16;
  ctx.strokeRect(20, 20, 472, 472);
  ctx.fillStyle = fg;
  ctx.font = 'bold 150px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 265);
  return new THREE.CanvasTexture(canvas);
}

function createClockTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 240);
  ctx.fillStyle = '#ff3b30';
  ctx.font = 'bold 78px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('12:05', 256, 105);
  ctx.fillStyle = '#2ecc71';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('DZUHUR 11:58  |  ASHAR 15:18', 256, 185);
  return new THREE.CanvasTexture(canvas);
}

function createFallbackPhotoTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 340;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(0, 0, 512, 340);
  ctx.fillStyle = '#ecf0f1';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOTO PENGURUS DKM', 256, 150);
  ctx.font = '16px sans-serif';
  ctx.fillText('(Simpan foto di assets/foto-kelompok.jpg)', 256, 190);
  return new THREE.CanvasTexture(canvas);
}

const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;
orbit.target.set(0, 1.8, -1.5);

const transformControl = new TransformControls(camera, renderer.domElement);
transformControl.addEventListener('dragging-changed', (e) => {
  orbit.enabled = !e.value;
});
if (transformControl.isObject3D) {
  scene.add(transformControl);
} else if (typeof transformControl.getHelper === 'function') {
  scene.add(transformControl.getHelper());
}

const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd7ccc8, 0.7);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff8e7, 1.2);
sunLight.position.set(8, 12, 8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 35;
const d = 9;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const mainLight = new THREE.PointLight(0xfff5e4, 1.5, 25);
mainLight.position.set(0, 4.3, -1);
mainLight.castShadow = true;
mainLight.shadow.bias = -0.001;
scene.add(mainLight);

const floor = new THREE.Mesh(
  new THREE.BoxGeometry(12, 0.3, 12),
  new THREE.MeshStandardMaterial({ map: createTileTexture(), roughness: 0.3, metalness: 0.1 })
);
floor.position.y = -0.15;
floor.receiveShadow = true;
scene.add(floor);

const wallMat = new THREE.MeshStandardMaterial({ color: 0xf7f5eb, roughness: 0.8 });
const trimMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.5 });

const frontWall = new THREE.Mesh(new THREE.BoxGeometry(12, 5.2, 0.3), wallMat);
frontWall.position.set(0, 2.6, -6);
frontWall.receiveShadow = true;
scene.add(frontWall);

const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(12, 0.25, 0.36), trimMat);
frontTrim.position.set(0, 0.125, -5.98);
scene.add(frontTrim);

const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.2, 12), wallMat);
leftWall.position.set(-6, 2.6, 0);
leftWall.receiveShadow = true;
scene.add(leftWall);

const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.25, 12), trimMat);
leftTrim.position.set(-5.98, 0.125, 0);
scene.add(leftTrim);

const pillarGeo = new THREE.CylinderGeometry(0.28, 0.32, 5.2, 16);
const pillarMat = new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.5 });
[[-5.7, -5.7], [5.7, -5.7], [-5.7, 5.7]].forEach(([px, pz]) => {
  const pillar = new THREE.Mesh(pillarGeo, pillarMat);
  pillar.position.set(px, 2.6, pz);
  pillar.castShadow = true;
  pillar.receiveShadow = true;
  scene.add(pillar);
});

const interactiveObjects = [];

function registerInteractive(obj, name) {
  obj.name = name;
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  scene.add(obj);
  interactiveObjects.push(obj);
  return obj;
}

const karpetMesh = new THREE.Mesh(
  new THREE.BoxGeometry(8.5, 0.04, 4.2),
  new THREE.MeshStandardMaterial({ map: createCarpetTexture(), roughness: 0.9 })
);
karpetMesh.position.set(0, 0.02, -1.8);
registerInteractive(karpetMesh, 'Karpet Sajadah');

const mihrabGroup = new THREE.Group();
const woodDark = new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.4 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.7 });

const mLeft = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 0.45), woodDark);
mLeft.position.set(-1.3, 1.6, 0);
const mRight = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 0.45), woodDark);
mRight.position.set(1.3, 1.6, 0);

const mArch = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, 0.45, 24, 1, false, 0, Math.PI), woodDark);
mArch.rotation.z = Math.PI / 2;
mArch.rotation.y = Math.PI / 2;
mArch.position.set(0, 3.2, 0);

const calCenter = new THREE.Mesh(
  new THREE.BoxGeometry(2.2, 2.8, 0.15),
  new THREE.MeshStandardMaterial({ map: createCalligraphyTexture('الله', '#1b4332', '#f1c40f') })
);
calCenter.position.set(0, 1.7, -0.05);

const goldBorder = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.95, 0.1), goldMat);
goldBorder.position.set(0, 1.7, -0.08);

mihrabGroup.add(mLeft, mRight, mArch, calCenter, goldBorder);
mihrabGroup.position.set(0, 0, -5.65);
registerInteractive(mihrabGroup, 'Mihrab Imam');

const mimbarGroup = new THREE.Group();
const mimbarWood = new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.45 });

const baseMimbar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.4), mimbarWood);
baseMimbar.position.set(0, 0.55, 0);

const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.4), mimbarWood);
step1.position.set(0, 0.175, 0.85);

const frontDesk = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 0.15), woodDark);
frontDesk.position.set(0, 1.3, -0.62);
frontDesk.rotation.x = -0.25;

[[-0.58, -0.6], [0.58, -0.6], [-0.58, 0.6], [0.58, 0.6]].forEach(([x, z]) => {
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 8), goldMat);
  post.position.set(x, 1.45, z);
  mimbarGroup.add(post);
});

mimbarGroup.add(baseMimbar, step1, frontDesk);
mimbarGroup.position.set(2.8, 0, -4.6);
registerInteractive(mimbarGroup, 'Mimbar Khutbah');

const rakGroup = new THREE.Group();
const rakBack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.1, 1.8), woodDark);
rakBack.position.set(-0.18, 1.05, 0);
rakGroup.add(rakBack);

const bookColors = [0x1b5e20, 0x0d47a1, 0x880e4f, 0x4a148c, 0xd4af37];
for (let level = 0; level < 4; level++) {
  const yPos = 0.2 + level * 0.55;
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 1.8), mimbarWood);
  shelf.position.set(0, yPos, 0);
  rakGroup.add(shelf);

  if (level < 3) {
    for (let b = 0; b < 12; b++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.36, 0.08),
        new THREE.MeshStandardMaterial({ color: bookColors[(b + level) % bookColors.length], roughness: 0.6 })
      );
      book.position.set(0.02, yPos + 0.2, -0.7 + b * 0.11);
      rakGroup.add(book);
    }
  }
}
rakGroup.position.set(-5.5, 0, -2.2);
registerInteractive(rakGroup, 'Rak Al-Quran');

const lampGroup = new THREE.Group();
const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 8), woodDark);
cable.position.y = 0.6;
const ringGold = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.04, 12, 32), goldMat);
ringGold.rotation.x = Math.PI / 2;
const bulb = new THREE.Mesh(
  new THREE.SphereGeometry(0.28, 20, 20),
  new THREE.MeshStandardMaterial({ color: 0xfff9c4, emissive: 0xffb300, emissiveIntensity: 1.5 })
);
lampGroup.add(cable, ringGold, bulb);
lampGroup.position.set(0, 4.3, -1);
registerInteractive(lampGroup, 'Lampu Gantung');

const fotoGroup = new THREE.Group();
const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.45, 0.08), goldMat);
const fotoMat = new THREE.MeshStandardMaterial({ map: createFallbackPhotoTexture(), roughness: 0.4 });

const textureLoader = new THREE.TextureLoader();
textureLoader.load(
  'assets/foto-kelompok.jpg',
  (loadedTex) => {
    fotoMat.map = loadedTex;
    fotoMat.needsUpdate = true;
  }
);

const fotoPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.25), fotoMat);
fotoPlane.position.z = 0.045;
fotoGroup.add(frameOuter, fotoPlane);
fotoGroup.position.set(-3.6, 2.5, -5.8);
registerInteractive(fotoGroup, 'Foto Pengurus DKM');

const jamMesh = new THREE.Mesh(
  new THREE.BoxGeometry(1.8, 0.9, 0.1),
  new THREE.MeshStandardMaterial({ map: createClockTexture(), emissive: 0x222222 })
);
jamMesh.position.set(3.4, 3.1, -5.8);
registerInteractive(jamMesh, 'Jam Waktu Sholat');

const fanGroup = new THREE.Group();
const fanGuard = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.025, 10, 24), goldMat);
const bladeGroup = new THREE.Group();
for (let i = 0; i < 3; i++) {
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.38, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x263238 })
  );
  blade.position.y = 0.18;
  const pivot = new THREE.Group();
  pivot.rotation.z = (i * Math.PI * 2) / 3;
  pivot.add(blade);
  bladeGroup.add(pivot);
}
fanGroup.add(fanGuard, bladeGroup);
fanGroup.rotation.y = Math.PI / 2;
fanGroup.position.set(-5.75, 3.4, 1.5);
registerInteractive(fanGroup, 'Kipas Angin Dinding');

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('pointerdown', (event) => {
  if (event.target.closest('#ui-panel')) return;

  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(interactiveObjects, true);

  if (intersects.length > 0) {
    let target = intersects[0].object;
    while (target.parent && !interactiveObjects.includes(target)) {
      target = target.parent;
    }
    transformControl.attach(target);
  }
});

document.getElementById('btn-front').addEventListener('click', () => {
  camera.position.set(0, 2.4, 8.8);
  orbit.target.set(0, 2, -2.5);
});

document.getElementById('btn-top').addEventListener('click', () => {
  camera.position.set(0, 12.5, 0.1);
  orbit.target.set(0, 0, -1);
});

document.getElementById('btn-day').addEventListener('click', () => {
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog.color.set(0x87ceeb);
  hemiLight.intensity = 0.7;
  sunLight.intensity = 1.2;
  mainLight.intensity = 1.5;
  mainLight.color.set(0xfff5e4);
  document.getElementById('light-intensity').value = 1.5;
  document.getElementById('val-intensity').innerText = '1.5';
  document.getElementById('light-color').value = '#fff5e4';
});

document.getElementById('btn-night').addEventListener('click', () => {
  scene.background = new THREE.Color(0x090d16);
  scene.fog.color.set(0x090d16);
  hemiLight.intensity = 0.15;
  sunLight.intensity = 0.05;
  mainLight.intensity = 2.8;
  mainLight.color.set(0xffb74d);
  document.getElementById('light-intensity').value = 2.8;
  document.getElementById('val-intensity').innerText = '2.8';
  document.getElementById('light-color').value = '#ffb74d';
});

document.getElementById('light-intensity').addEventListener('input', (e) => {
  const val = parseFloat(e.target.value);
  mainLight.intensity = val;
  document.getElementById('val-intensity').innerText = val;
});

document.getElementById('light-color').addEventListener('input', (e) => {
  mainLight.color.set(e.target.value);
});

document.getElementById('mode-translate').addEventListener('click', () => transformControl.setMode('translate'));
document.getElementById('mode-rotate').addEventListener('click', () => transformControl.setMode('rotate'));
document.getElementById('mode-scale').addEventListener('click', () => transformControl.setMode('scale'));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  bladeGroup.rotation.z += 0.08;
  orbit.update();
  renderer.render(scene, camera);
}
animate();