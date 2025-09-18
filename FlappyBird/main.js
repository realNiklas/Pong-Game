const canvas = document.getElementById('flappy');
const ctx = canvas.getContext('2d');
const gravity = 0.5;
const flapPower = -8;
let bird = { x: 80, y: 300, w: 32, h: 32, vy: 0 };
let pipes = [];
let score = 0;
let gameOver = false;

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Bird
  ctx.fillStyle = '#ffeb3b';
  ctx.fillRect(bird.x, bird.y, bird.w, bird.h);
  // Pipes
  ctx.fillStyle = '#388e3c';
  pipes.forEach(pipe => {
    ctx.fillRect(pipe.x, 0, pipe.w, pipe.top);
    ctx.fillRect(pipe.x, canvas.height-pipe.bottom, pipe.w, pipe.bottom);
  });
  // Score
  ctx.font = '32px Arial';
  ctx.fillStyle = '#fff';
  ctx.fillText(score, 20, 48);
}

function update() {
  if (gameOver) return;
  bird.vy += gravity;
  bird.y += bird.vy;
  // Bird Boden/Decke
  if (bird.y < 0 || bird.y + bird.h > canvas.height) {
    endGame();
    return;
  }
  // Pipes bewegen
  pipes.forEach(pipe => pipe.x -= 3);
  // Neue Pipes
  if (pipes.length === 0 || pipes[pipes.length-1].x < canvas.width-200) {
    const gap = 140;
    const top = Math.floor(Math.random() * (canvas.height-gap-80)) + 40;
    const bottom = canvas.height - top - gap;
    pipes.push({ x: canvas.width, w: 60, top, bottom });
  }
  // Bird trifft Pipe
  pipes.forEach(pipe => {
    if (
      bird.x + bird.w > pipe.x && bird.x < pipe.x + pipe.w &&
      (bird.y < pipe.top || bird.y + bird.h > canvas.height - pipe.bottom)
    ) {
      endGame();
    }
  });
  // Score
  pipes.forEach(pipe => {
    if (!pipe.passed && pipe.x + pipe.w < bird.x) {
      score++;
      pipe.passed = true;
    }
  });
  // Pipes entfernen
  if (pipes.length && pipes[0].x + pipes[0].w < 0) pipes.shift();
}

function endGame() {
  gameOver = true;
  document.getElementById('status').textContent = 'Game Over! Score: ' + score;
}

function loop() {
  update();
  draw();
  if (!gameOver) requestAnimationFrame(loop);
}
loop();

// Steuerung
function flap() {
  if (!gameOver) bird.vy = flapPower;
}
document.getElementById('flap').addEventListener('touchstart', flap);
document.getElementById('flap').addEventListener('mousedown', flap);
document.addEventListener('keydown', e => {
  if (e.key === ' ' || e.key === 'w' || e.key === 'W') flap();
});
