const canvas = document.getElementById('snake');
const ctx = canvas.getContext('2d');
const size = 20;
const tileCount = canvas.width / size;
let snake = [{x: 8, y: 10}];
let direction = {x: 1, y: 0};
let food = {x: 15, y: 10};
let score = 0;
let gameOver = false;

function draw() {
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Snake
  ctx.fillStyle = '#4caf50';
  snake.forEach((s, i) => {
    ctx.fillRect(s.x * size, s.y * size, size-2, size-2);
  });
  // Food
  ctx.fillStyle = '#e53935';
  ctx.fillRect(food.x * size, food.y * size, size-2, size-2);
  // Score
  ctx.font = '20px Arial';
  ctx.fillStyle = '#fff';
  ctx.fillText('Score: ' + score, 10, 24);
}

function update() {
  if (gameOver) return;
  // Snake bewegen
  const head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};
  // Kollision mit Wand
  if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
    endGame('Game Over!');
    return;
  }
  // Kollision mit sich selbst
  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    endGame('Game Over!');
    return;
  }
  snake.unshift(head);
  // Food gefressen
  if (head.x === food.x && head.y === food.y) {
    score++;
    placeFood();
  } else {
    snake.pop();
  }
}

function placeFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
  } while (snake.some(s => s.x === newFood.x && s.y === newFood.y));
  food = newFood;
}

function endGame(msg) {
  gameOver = true;
  document.getElementById('status').textContent = msg + ' Score: ' + score;
}

function loop() {
  update();
  draw();
  if (!gameOver) setTimeout(loop, 180);
}
loop();

// Steuerung
function setDir(x, y) {
  // Keine Umkehr in die entgegengesetzte Richtung
  if (snake.length > 1 && snake[1].x === snake[0].x + x && snake[1].y === snake[0].y + y) return;
  direction = {x, y};
}

document.getElementById('up').addEventListener('touchstart', () => setDir(0, -1));
document.getElementById('down').addEventListener('touchstart', () => setDir(0, 1));
document.getElementById('left').addEventListener('touchstart', () => setDir(-1, 0));
document.getElementById('right').addEventListener('touchstart', () => setDir(1, 0));
document.getElementById('up').addEventListener('mousedown', () => setDir(0, -1));
document.getElementById('down').addEventListener('mousedown', () => setDir(0, 1));
document.getElementById('left').addEventListener('mousedown', () => setDir(-1, 0));
document.getElementById('right').addEventListener('mousedown', () => setDir(1, 0));

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') setDir(0, -1);
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') setDir(0, 1);
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') setDir(-1, 0);
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') setDir(1, 0);
});
