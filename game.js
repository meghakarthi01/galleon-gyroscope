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
  gradient.addColorStop(0, "#1c4f58");
  gradient.addColorStop(0.48, "#103a43");
  gradient.addColorStop(1, "#081f2b");
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  context.save();
  context.globalAlpha = 0.075;
  context.strokeStyle = "#c1d4c8";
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
  glow.addColorStop(0, "rgba(240, 197, 117, 0.2)");
  glow.addColorStop(1, "rgba(240, 197, 117, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
}

function drawSunkenGalleon(time) {
  context.save();

  for (let ray = 0; ray < 4; ray += 1) {
    const originX = 570 + ray * 90;
    const drift = Math.sin(time * 0.18 + ray) * 18;
    const beam = context.createLinearGradient(originX, 0, originX + drift, 430);
    beam.addColorStop(0, "rgba(235, 206, 145, 0.12)");
    beam.addColorStop(1, "rgba(145, 206, 194, 0)");
    context.fillStyle = beam;
    context.beginPath();
    context.moveTo(originX - 18, 0);
    context.lineTo(originX + 18, 0);
    context.lineTo(originX + 105 + drift, 440);
    context.lineTo(originX - 125 + drift, 440);
    context.closePath();
    context.fill();
  }

  const seabed = context.createLinearGradient(0, 405, 0, height);
  seabed.addColorStop(0, "rgba(12, 39, 43, 0)");
  seabed.addColorStop(1, "rgba(7, 23, 27, 0.88)");
  context.fillStyle = seabed;
  context.fillRect(0, 390, width, height - 390);

  context.save();
  context.translate(635, 370);
  context.rotate(-0.08);

  context.fillStyle = "rgba(21, 29, 29, 0.88)";
  context.strokeStyle = "rgba(190, 151, 87, 0.5)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(-225, -6);
  context.lineTo(198, -6);
  context.lineTo(153, 55);
  context.quadraticCurveTo(0, 82, -179, 47);
  context.closePath();
  context.fill();
  context.stroke();

  context.strokeStyle = "rgba(183, 142, 79, 0.56)";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(-172, 13);
  context.quadraticCurveTo(-3, 35, 166, 14);
  context.stroke();

  context.strokeStyle = "rgba(192, 162, 107, 0.72)";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(-103, 1);
  context.lineTo(-94, -160);
  context.lineTo(-99, -214);
  context.moveTo(20, -1);
  context.lineTo(29, -184);
  context.lineTo(23, -235);
  context.moveTo(121, -5);
  context.lineTo(130, -120);
  context.stroke();

  context.strokeStyle = "rgba(190, 167, 120, 0.42)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-95, -139);
  context.lineTo(24, -152);
  context.lineTo(126, -95);
  context.moveTo(-98, -82);
  context.lineTo(28, -99);
  context.moveTo(-92, -160);
  context.lineTo(-165, -16);
  context.moveTo(27, -181);
  context.lineTo(177, -9);
  context.stroke();

  context.fillStyle = "rgba(107, 97, 74, 0.72)";
  context.beginPath();
  context.moveTo(-93, -151);
  context.lineTo(-22, -142);
  context.lineTo(-55, -78);
  context.lineTo(-100, -87);
  context.closePath();
  context.moveTo(31, -170);
  context.lineTo(89, -147);
  context.lineTo(52, -90);
  context.lineTo(28, -99);
  context.closePath();
  context.fill();

  context.fillStyle = "rgba(223, 183, 102, 0.75)";
  for (const portholeX of [-135, -88, -41, 7, 55, 103]) {
    context.beginPath();
    context.arc(portholeX, 25, 4, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  context.fillStyle = "rgba(22, 48, 43, 0.9)";
  context.beginPath();
  context.moveTo(177, 470);
  context.quadraticCurveTo(192, 417, 180, 388);
  context.quadraticCurveTo(215, 420, 207, 469);
  context.quadraticCurveTo(231, 424, 221, 404);
  context.quadraticCurveTo(253, 443, 240, 478);
  context.closePath();
  context.fill();

  context.fillStyle = "rgba(215, 172, 86, 0.72)";
  context.fillRect(268, 442, 52, 33);
  context.fillStyle = "rgba(92, 54, 29, 0.9)";
  context.fillRect(264, 437, 60, 10);
  context.strokeStyle = "rgba(250, 212, 129, 0.8)";
  context.lineWidth = 2;
  context.strokeRect(268, 442, 52, 33);
  context.beginPath();
  context.moveTo(294, 442);
  context.lineTo(294, 475);
  context.stroke();

  context.fillStyle = "rgba(191, 226, 216, 0.28)";
  for (let bubble = 0; bubble < 9; bubble += 1) {
    const x = 740 + Math.sin(time * 0.3 + bubble * 1.7) * 24;
    const y = height - ((time * 13 + bubble * 59) % 310);
    context.beginPath();
    context.arc(x, y, 2 + (bubble % 3), 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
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
  const panel = context.createLinearGradient(0, height * 0.28, 0, height * 0.64);
  panel.addColorStop(0, "rgba(5, 17, 22, 0)");
  panel.addColorStop(0.48, "rgba(5, 17, 22, 0.46)");
  panel.addColorStop(1, "rgba(5, 17, 22, 0)");
  context.fillStyle = panel;
  context.fillRect(0, height * 0.25, width, height * 0.42);
  context.textAlign = "center";
  context.shadowColor = "rgba(0, 0, 0, 0.55)";
  context.shadowBlur = 12;
  context.fillStyle = "#e7c783";
  context.font = "600 13px Georgia, serif";
  context.letterSpacing = "3px";
  context.fillText("✦  THE LOST FLEET  ✦", width / 2, height / 2 - 43);
  context.fillStyle = "#f7efdb";
  context.font = "600 38px Georgia, serif";
  context.letterSpacing = "-1px";
  context.fillText(title, width / 2, height / 2 + 5);
  context.fillStyle = "rgba(235, 230, 214, 0.88)";
  context.font = "400 14px Georgia, serif";
  context.letterSpacing = "0px";
  context.fillText(subtitle, width / 2, height / 2 + 36);
  context.shadowBlur = 0;
}

function renderGame(time) {
  const seconds = time / 1000;
  drawSea(seconds);
  if (state !== "playing") drawSunkenGalleon(seconds);
  obstacles.forEach(drawObstacle);
  drawShip();

  if (state === "ready") {
    drawOverlay("The deep remembers", "A lost galleon waits below. Begin your voyage.");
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
