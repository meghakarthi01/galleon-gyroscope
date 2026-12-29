const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const scoreLabel = document.querySelector("#score");
const message = document.querySelector("#message");
const statusLabel = document.querySelector("#game-status");
const startButton = document.querySelector("#start-button");
const restartButton = document.querySelector("#restart-button");

const width = canvas.width;
const height = canvas.height;
const keys = new Set();
const ship = { x: width / 2, y: height * 0.72, angle: -Math.PI / 2 };
let obstacles = [];
let state = "ready";
let distance = 0;
let lastFrame = 0;
let spawnTimer = 0;

function resetGame() {
  ship.x = width / 2;
  ship.y = height * 0.72;
  ship.angle = -Math.PI / 2;
  obstacles = [];
  distance = 0;
  spawnTimer = 0;
  scoreLabel.textContent = "0000";
}

function startGame() {
  resetGame();
  state = "playing";
  statusLabel.textContent = "UNDER WAY";
  message.textContent = "Keep a steady hand, captain.";
  startButton.textContent = "Sailing...";
  startButton.disabled = true;
  canvas.focus();
}

function endGame() {
  state = "over";
  statusLabel.textContent = "RUN AGROUND";
  message.textContent = `Your voyage covered ${String(Math.floor(distance)).padStart(4, "0")} leagues.`;
  startButton.textContent = "Sail again";
  startButton.disabled = false;
}

function spawnObstacle() {
  const radius = 13 + Math.random() * 16;
  obstacles.push({
    x: 70 + Math.random() * (width - 140),
    y: -radius - 10,
    radius,
    speed: 105 + Math.random() * 55,
    rotation: Math.random() * Math.PI,
  });
}

function updateGame(delta) {
  if (keys.has("arrowleft") || keys.has("a")) ship.angle -= 2.5 * delta;
  if (keys.has("arrowright") || keys.has("d")) ship.angle += 2.5 * delta;
  if (keys.has("arrowup") || keys.has("w")) {
    ship.x += Math.cos(ship.angle) * 145 * delta;
    ship.y += Math.sin(ship.angle) * 145 * delta;
  }

  ship.x = Math.max(26, Math.min(width - 26, ship.x));
  ship.y = Math.max(48, Math.min(height - 35, ship.y));
  distance += delta * 12;
  scoreLabel.textContent = String(Math.floor(distance)).padStart(4, "0");

  spawnTimer += delta;
  if (spawnTimer > Math.max(0.52, 1.2 - distance / 700)) {
    spawnObstacle();
    spawnTimer = 0;
  }

  for (const obstacle of obstacles) {
    obstacle.y += obstacle.speed * delta;
    const dx = obstacle.x - ship.x;
    const dy = obstacle.y - ship.y;
    if (Math.hypot(dx, dy) < obstacle.radius + 13) endGame();
  }
  obstacles = obstacles.filter((obstacle) => obstacle.y < height + obstacle.radius);
}

function drawSea(time) {
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#174653");
  gradient.addColorStop(0.52, "#0c3947");
  gradient.addColorStop(1, "#082b3a");
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  context.save();
  context.globalAlpha = 0.11;
  context.strokeStyle = "#b4d2c8";
  context.lineWidth = 1;
  for (let row = 0; row < 13; row += 1) {
    const y = ((row * 53 + time * 18) % (height + 60)) - 30;
    context.beginPath();
    for (let x = 0; x <= width; x += 16) {
      const wave = Math.sin(x * 0.018 + row * 0.75 + time * 0.7) * 5;
      if (x === 0) context.moveTo(x, y + wave);
      else context.lineTo(x, y + wave);
    }
    context.stroke();
  }
  context.restore();

  const glow = context.createRadialGradient(width * 0.5, 0, 20, width * 0.5, 0, 410);
  glow.addColorStop(0, "rgba(242, 189, 97, 0.13)");
  glow.addColorStop(1, "rgba(242, 189, 97, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
}

function drawShip() {
  context.save();
  context.translate(ship.x, ship.y);
  context.rotate(ship.angle + Math.PI / 2);
  context.shadowColor = "rgba(0, 0, 0, 0.35)";
  context.shadowBlur = 12;
  context.shadowOffsetY = 5;

  context.fillStyle = "#6b3927";
  context.beginPath();
  context.moveTo(0, 22);
  context.quadraticCurveTo(-20, 10, -15, -16);
  context.lineTo(15, -16);
  context.quadraticCurveTo(20, 10, 0, 22);
  context.fill();
  context.shadowColor = "transparent";

  context.fillStyle = "#efc879";
  context.beginPath();
  context.moveTo(-2, 1);
  context.lineTo(-2, -15);
  context.lineTo(-13, -9);
  context.closePath();
  context.fill();
  context.fillStyle = "#f4dda5";
  context.beginPath();
  context.moveTo(2, 1);
  context.lineTo(2, -17);
  context.lineTo(13, -9);
  context.closePath();
  context.fill();
  context.strokeStyle = "#8b5937";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(0, -19);
  context.lineTo(0, 13);
  context.stroke();
  context.restore();
}

function drawObstacle(obstacle) {
  context.save();
  context.translate(obstacle.x, obstacle.y);
  context.rotate(obstacle.rotation);
  context.fillStyle = "#273b40";
  context.strokeStyle = "#648080";
  context.lineWidth = 2;
  context.beginPath();
  for (let point = 0; point < 9; point += 1) {
    const angle = (point / 9) * Math.PI * 2;
    const radius = obstacle.radius * (point % 2 === 0 ? 1 : 0.73);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * 0.76;
    if (point === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fill();
  context.stroke();
  context.restore();
}

function drawOverlay(title, subtitle) {
  context.fillStyle = "rgba(4, 20, 29, 0.35)";
  context.fillRect(0, 0, width, height);
  context.textAlign = "center";
  context.fillStyle = "#f1d08c";
  context.font = "600 13px 'DM Sans', sans-serif";
  context.letterSpacing = "4px";
  context.fillText("THE OPEN SEA AWAITS", width / 2, height / 2 - 43);
  context.fillStyle = "#f5f1e7";
  context.font = "600 39px 'Space Grotesk', sans-serif";
  context.letterSpacing = "-1px";
  context.fillText(title, width / 2, height / 2 + 5);
  context.fillStyle = "rgba(231, 240, 233, 0.8)";
  context.font = "400 14px 'DM Sans', sans-serif";
  context.letterSpacing = "0px";
  context.fillText(subtitle, width / 2, height / 2 + 36);
}

function renderGame(time) {
  const seconds = time / 1000;
  drawSea(seconds);
  obstacles.forEach(drawObstacle);
  drawShip();

  if (state === "ready") {
    drawOverlay("Galleon Gyroscope", "Press “Set sail” to begin your voyage");
  } else if (state === "over") {
    drawOverlay("Voyage ended", "Restart and see if you can sail a little farther");
  }
}

function gameLoop(time) {
  const delta = Math.min((time - (lastFrame || time)) / 1000, 0.04);
  lastFrame = time;
  if (state === "playing") updateGame(delta);
  renderGame(time);
  requestAnimationFrame(gameLoop);
}

function handleInput(event) {
  if (event.type === "keydown") {
    const key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", " "].includes(key)) event.preventDefault();
    keys.add(key);
    if (key === " " && state !== "playing") startGame();
    return;
  }

  if (event.type === "keyup") {
    keys.delete(event.key.toLowerCase());
    return;
  }

  if (event.type === "blur" || event.type === "pointerup" || event.type === "pointercancel") {
    keys.clear();
    return;
  }

  if (event.type === "pointerdown" && state === "playing") {
    const bounds = canvas.getBoundingClientRect();
    const relativeX = (event.clientX - bounds.left) / bounds.width;
    const key = relativeX < 0.35 ? "arrowleft" : relativeX > 0.65 ? "arrowright" : "arrowup";
    keys.add(key);
    canvas.setPointerCapture(event.pointerId);
  }
}

function initializeGame() {
  startButton.addEventListener("click", startGame);
  restartButton.addEventListener("click", startGame);
  window.addEventListener("keydown", handleInput);
  window.addEventListener("keyup", handleInput);
  window.addEventListener("blur", handleInput);
  canvas.addEventListener("pointerdown", handleInput);
  canvas.addEventListener("pointerup", handleInput);
  canvas.addEventListener("pointercancel", handleInput);

  resetGame();
  renderGame(0);
  requestAnimationFrame(gameLoop);
}

initializeGame();
