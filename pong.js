const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

const width = canvas.width;
const height = canvas.height;


let leftPaddle = { x: 20, y: height/2 - 30, w: 12, h: 60, dy: 0 };
let rightPaddle = { x: width-32, y: height/2 - 30, w: 12, h: 60 };
let botSpeed = 12;
let ballSpeed = 4;
let ball = { x: width/2, y: height/2, r: 8, dx: 4, dy: 2 };
let leftScore = 0;
let rightScore = 0;
let gameOver = false;
let winScore = 5;

function draw() {
  ctx.clearRect(0, 0, width, height);
  // Mittellinie
  ctx.strokeStyle = '#444';
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(width/2, 0);
  ctx.lineTo(width/2, height);
  ctx.stroke();
  ctx.setLineDash([]);
  // Ball
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI*2);
  ctx.fill();
  // Paddles
  ctx.fillStyle = '#4caf50';
  ctx.fillRect(leftPaddle.x, leftPaddle.y, leftPaddle.w, leftPaddle.h);
  ctx.fillStyle = '#1976d2';
  ctx.fillRect(rightPaddle.x, rightPaddle.y, rightPaddle.w, rightPaddle.h);
  // Score
  ctx.font = '32px Arial';
  ctx.fillStyle = '#fff';
  ctx.fillText(leftScore, width/2 - 48, 40);
  ctx.fillText(rightScore, width/2 + 24, 40);
}

function update() {
  if (gameOver) return;
  // Paddle Bewegung
  leftPaddle.y += leftPaddle.dy;
  leftPaddle.y = Math.max(0, Math.min(height-leftPaddle.h, leftPaddle.y));
  // Bot Bewegung
  let target = ball.y - rightPaddle.h/2;
  let diff = target - rightPaddle.y;
  rightPaddle.y += Math.sign(diff) * Math.min(Math.abs(diff), botSpeed);
  rightPaddle.y = Math.max(0, Math.min(height-rightPaddle.h, rightPaddle.y));
  // Ball Bewegung
  ball.x += ball.dx;
  ball.y += ball.dy;
  // Ball Kollision oben/unten
  if (ball.y-ball.r < 0 || ball.y+ball.r > height) ball.dy *= -1;
  // Ball Kollision mit linkem Paddle (Abprallwinkel)
  if (ball.x-ball.r < leftPaddle.x+leftPaddle.w && ball.y > leftPaddle.y && ball.y < leftPaddle.y+leftPaddle.h) {
    // Berechne Trefferposition
    let hitPos = (ball.y - leftPaddle.y) / leftPaddle.h;
    let angle = (hitPos - 0.5) * Math.PI / 2; // -45° bis +45°
    let speed = Math.abs(ball.dx) + ballSpeed * 0.1;
    ball.dx = speed * Math.cos(angle);
    ball.dy = speed * Math.sin(angle);
    if (ball.dx < 2) ball.dx = 2; // Mindestgeschwindigkeit
    ball.x = leftPaddle.x+leftPaddle.w+ball.r;
  }
  // Ball Kollision mit rechtem Paddle
  if (ball.x+ball.r > rightPaddle.x && ball.y > rightPaddle.y && ball.y < rightPaddle.y+rightPaddle.h) {
    ball.dx = -Math.abs(ball.dx) - ballSpeed * 0.1;
    ball.x = rightPaddle.x-ball.r;
  }
  // Punkte
  if (ball.x < 0) { rightScore++; resetBall(-1); }
  if (ball.x > width) { leftScore++; resetBall(1); }
  // Game Over/Win
  if (leftScore >= winScore) { showStatus('Du hast gewonnen!'); gameOver = true; }
  if (rightScore >= winScore) { showStatus('Game Over!'); gameOver = true; }
  // Ball wird weiterhin schneller
  if ((leftScore + rightScore) % 2 === 0 && ballSpeed < 8) ballSpeed += 0.1;
}

function resetBall(dir) {
  ball.x = width/2;
  ball.y = height/2;
  ball.dx = 4 * dir;
  ball.dy = 2 * (Math.random() > 0.5 ? 1 : -1);
}


function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}
loop();

function showStatus(msg) {
  document.getElementById('status').textContent = msg + ` (Score: ${leftScore} : ${rightScore})`;
}


// Touch & Button Controls für Spieler
function movePaddle(paddle, dir) {
  paddle.dy = dir * 12;
  setTimeout(() => { paddle.dy = 0; }, 120);
}

document.getElementById('playerUp').addEventListener('touchstart', e => { movePaddle(leftPaddle, -1); });
document.getElementById('playerDown').addEventListener('touchstart', e => { movePaddle(leftPaddle, 1); });
document.getElementById('playerUp').addEventListener('mousedown', e => { movePaddle(leftPaddle, -1); });
document.getElementById('playerDown').addEventListener('mousedown', e => { movePaddle(leftPaddle, 1); });

// Optional: Swipe für Touch
let touchY = null;
canvas.addEventListener('touchstart', e => {
  if (e.touches.length === 1) touchY = e.touches[0].clientY;
});
canvas.addEventListener('touchmove', e => {
  if (touchY !== null && e.touches.length === 1) {
    const delta = e.touches[0].clientY - touchY;
    leftPaddle.y += delta/6;
    leftPaddle.y = Math.max(0, Math.min(height-leftPaddle.h, leftPaddle.y));
    touchY = e.touches[0].clientY;
  }
});
canvas.addEventListener('touchend', e => { touchY = null; });
