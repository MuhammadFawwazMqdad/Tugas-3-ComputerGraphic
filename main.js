import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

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

const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;
orbit.target.set(0, 1.8, -1.5);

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

const floor = new THREE.Mesh(
  new THREE.BoxGeometry(12, 0.3, 12),
  new THREE.MeshStandardMaterial({ color: 0xece6d8, roughness: 0.3, metalness: 0.1 })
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

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  orbit.update();
  renderer.render(scene, camera);
}
animate();