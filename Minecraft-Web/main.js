// Charakter (Player) erstellen
function createPlayer(x, y, z) {
  // Körper
  const bodyGeometry = new THREE.BoxGeometry(0.7, 1, 0.7);
  const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x2196f3 }); // Blau
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.set(x, y, z);

  // Kopf
  const headGeometry = new THREE.BoxGeometry(0.7, 0.5, 0.7);
  const headMaterial = new THREE.MeshLambertMaterial({ color: 0xffe082 }); // Hautfarbe
  const head = new THREE.Mesh(headGeometry, headMaterial);
  head.position.set(x, y + 0.75, z);

  // Gruppe
  const playerGroup = new THREE.Group();
  playerGroup.add(body);
  playerGroup.add(head);
  playerGroup.position.set(x, y, z);
  scene.add(playerGroup);
  return playerGroup;
}
// Voxel-Welt Grundgerüst mit Three.js

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Licht
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(10, 20, 10);
scene.add(light);

// Einfache Voxel-Blöcke erzeugen
function createBlock(x, y, z, color = 0x00ff00) {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshLambertMaterial({ color });
  const cube = new THREE.Mesh(geometry, material);
  cube.position.set(x, y, z);
  scene.add(cube);
  // Dezente Kanten nur auf Oberseite
  if (y > 0) {
    const edges = new THREE.EdgesGeometry(geometry);
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x888888, linewidth: 1 }));
    line.position.set(x, y, z);
    line.renderOrder = 1;
    scene.add(line);
  }
}




// Blockpositionen speichern für Kollisionen

// Terrain mit sanften Hügeln (Perlin-ähnlich)
const blockPositions = new Set();
const worldSize = 20;
function smoothHeight(x, z) {
  // Einfache Hügel mit Sinus und Zufall
  const base = Math.sin(x / 4) * Math.cos(z / 4) * 2 + 4;
  return Math.floor(base + Math.random() * 2);
}
for (let x = 0; x < worldSize; x++) {
  for (let z = 0; z < worldSize; z++) {
    const height = smoothHeight(x, z);
    for (let y = 0; y < height; y++) {
  // Texturähnliche Farben
  let color = y === height - 1 ? 0x4caf50 : (y > 0 ? 0x8d6e63 : 0x90caf9); // Gras, Erde, Sand
      createBlock(x, y, z, color);
      blockPositions.add(`${x},${y},${z}`);
    }
  }
}


// Player mittig auf der Welt platzieren
let playerY = 6;
let playerX = Math.floor(worldSize / 2);
let playerZ = Math.floor(worldSize / 2);
const player = createPlayer(playerX, playerY, playerZ);

// Bewegung blockweise und mit Kollision
let canMove = true;
function tryMove(dx, dz) {
  if (!canMove) return;
  const newX = playerX + dx;
  const newZ = playerZ + dz;
  // Finde die höchste Blockebene an der Zielposition
  let maxY = -1;
  for (let y = 0; y < worldSize; y++) {
    if (blockPositions.has(`${newX},${y},${newZ}`)) maxY = y;
  }
  if (maxY >= 0) {
    playerX = newX;
    playerY = maxY + 1; // Stehe auf dem Block
    playerZ = newZ;
    player.position.set(playerX, playerY, playerZ);
    canMove = false;
    setTimeout(() => { canMove = true; }, 1000); // 1 Sekunde Sperre
  }
}

// Springen
let isJumping = false;
function jump() {
  if (isJumping) return;
  isJumping = true;
  let jumpHeight = 1;
  let startY = playerY;
  let peakY = startY + jumpHeight;
  let upTime = 200;
  let downTime = 200;
  // Hoch
  player.position.y = peakY;
  setTimeout(() => {
    // Runter
    player.position.y = startY;
    isJumping = false;
  }, upTime + downTime);
}


// Player Bewegung mit Pfeiltasten (blockweise)
document.addEventListener('keydown', (event) => {
  switch(event.key) {
    case 'ArrowUp':
      tryMove(0, -1);
      break;
    case 'ArrowDown':
      tryMove(0, 1);
      break;
    case 'ArrowLeft':
      tryMove(-1, 0);
      break;
    case 'ArrowRight':
      tryMove(1, 0);
      break;
    case ' ':
      jump();
      break;
  }
});



// Kamera folgt dem Spieler (Third-Person)
function updateCamera() {
  // Kamera hinter und leicht über dem Spieler
  camera.position.x = player.position.x - 3;
  camera.position.y = player.position.y + 4;
  camera.position.z = player.position.z - 3;
  camera.lookAt(player.position.x, player.position.y, player.position.z);
}

// Animation

function animate() {
  requestAnimationFrame(animate);
  updateCamera();
  renderer.render(scene, camera);
}
animate();

// Fenstergröße anpassen
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
