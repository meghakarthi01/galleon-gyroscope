const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const scoreLabel = document.querySelector("#score");
const message = document.querySelector("#message");
const statusLabel = document.querySelector("#game-status");
const startButton = document.querySelector("#start-button");
const startLabel = document.querySelector("#start-label");
const restartButton = document.querySelector("#restart-button");
const levelSelector = document.querySelector("#level-selector");
const creditsButton = document.querySelector("#credits-button");
const creditsDialog = document.querySelector("#credits-dialog");
const closeCreditsButton = document.querySelector("#close-credits");

const width = canvas.width;
const height = canvas.height;
const levels = {
  shoals: {
    name: "Sunken Shoals",
    status: "SUNKEN SHOALS",
    intro: "A lost galleon waits beneath the waves.",
    interval: 1.45,
    minimumInterval: 0.75,
    minimumSpeed: 82,
    maximumSpeed: 122,
    water: ["#1c4f58", "#103a43", "#081f2b"],
  },
  graveyard: {
    name: "Ship Graveyard",
    status: "SHIP GRAVEYARD",
    intro: "Wrecks drift close in these rough waters.",
    interval: 1.12,
    minimumInterval: 0.58,
    minimumSpeed: 112,
    maximumSpeed: 166,
    water: ["#244a58", "#123444", "#091c2a"],
  },
  abyss: {
    name: "The Drowned Abyss",
    status: "DROWNED ABYSS",
    intro: "The deep is hungry. Keep your bearings.",
    interval: 0.86,
    minimumInterval: 0.46,
    minimumSpeed: 145,
    maximumSpeed: 205,
    water: ["#343f5c", "#202e49", "#101827"],
  },
};
const keys = new Set();
const ship = { x: width / 2, y: height * 0.72, angle: -Math.PI / 2 };
const particles = Array.from({ length: 48 }, (_, index) => ({
  x: (index * 197 + 31) % width,
  y: (index * 113 + 47) % height,
  speed: 5 + (index % 7) * 2.4,
  drift: 5 + (index % 5) * 2,
  size: 2 + (index % 3),
  phase: index * 1.37,
  bubble: index % 6 === 0,
}));
let obstacles = [];
let state = "ready";
let distance = 0;
let lastFrame = 0;
let spawnTimer = 0;
let selectedLevelId = "shoals";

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
  statusLabel.textContent = `UNDER WAY · ${levels[selectedLevelId].status}`;
  message.textContent = "Keep a steady hand, captain.";
  startLabel.textContent = "Sailing...";
  startButton.disabled = true;
  setLevelSelectionDisabled(true);
  canvas.focus();
}

function endGame() {
  state = "over";
  statusLabel.textContent = "RUN AGROUND";
  message.textContent = `Your voyage covered ${String(Math.floor(distance)).padStart(4, "0")} leagues.`;
  startLabel.textContent = "Sail again";
  startButton.disabled = false;
  setLevelSelectionDisabled(false);
}

function spawnObstacle() {
  const radius = 13 + Math.random() * 16;
  const level = levels[selectedLevelId];
  obstacles.push({
    x: 70 + Math.random() * (width - 140),
    y: -radius - 10,
    radius,
    speed: level.minimumSpeed + Math.random() * (level.maximumSpeed - level.minimumSpeed),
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
  const level = levels[selectedLevelId];
  if (spawnTimer > Math.max(level.minimumInterval, level.interval - distance / 900)) {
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
  const water = levels[selectedLevelId].water;
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, water[0]);
  gradient.addColorStop(0.48, water[1]);
  gradient.addColorStop(1, water[2]);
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

function drawFloatingParticles(time) {
  context.save();
  for (const particle of particles) {
    const y = (particle.y - time * particle.speed + height) % height;
    const x = particle.x + Math.sin(time * 0.32 + particle.phase) * particle.drift;
    const opacity = 0.35 + (Math.sin(time + particle.phase) + 1) * 0.2;
    context.globalAlpha = opacity;
    context.fillStyle = particle.bubble ? "#b5dacf" : "#e6c77e";
    if (particle.bubble) {
      context.strokeStyle = context.fillStyle;
      context.lineWidth = 1;
      context.beginPath();
      context.arc(x, y, particle.size + 1, 0, Math.PI * 2);
      context.stroke();
    } else {
      context.fillRect(Math.round(x), Math.round(y), particle.size, particle.size);
    }
  }
  context.restore();
}

function drawGyroscopeDecoration(x, y, scale, time, direction) {
  context.save();
  context.translate(x, y);
  context.globalAlpha = 0.82;
  context.strokeStyle = "#b8914f";
  context.fillStyle = "#283b39";
  context.lineWidth = 4;
  context.shadowColor = "rgba(231, 188, 104, 0.23)";
  context.shadowBlur = 12;

  context.save();
  context.rotate(time * 0.22 * direction);
  context.beginPath();
  context.ellipse(0, 0, scale, scale * 0.46, 0, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.restore();

  context.save();
  context.rotate(-time * 0.34 * direction);
  context.beginPath();
  context.ellipse(0, 0, scale * 0.72, scale, 0, 0, Math.PI * 2);
  context.stroke();
  context.restore();

  context.save();
  context.rotate(time * 0.48 * direction);
  context.beginPath();
  context.ellipse(0, 0, scale * 0.48, scale * 0.81, 0, 0, Math.PI * 2);
  context.stroke();
  context.restore();

  context.shadowBlur = 0;
  context.fillStyle = "#e3bb68";
  context.strokeStyle = "#593e26";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(0, 0, scale * 0.17, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  for (let tooth = 0; tooth < 8; tooth += 1) {
    const angle = (tooth / 8) * Math.PI * 2;
    const inner = scale * 0.25;
    const outer = scale * 0.34;
    context.beginPath();
    context.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    context.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    context.stroke();
  }
  context.restore();
}

function drawAncientGyroscopes(time) {
  drawGyroscopeDecoration(126, 274, 47, time, 1);
  drawGyroscopeDecoration(width - 126, 274, 47, time, -1);
}

function drawChain(x, startY, links, spacing) {
  context.save();
  context.translate(x, startY);
  context.lineWidth = 3;
  for (let link = 0; link < links; link += 1) {
    context.strokeStyle = link % 2 === 0 ? "#8c754b" : "#4d4839";
    context.beginPath();
    context.ellipse(0, link * spacing, 5, 9, link % 2 === 0 ? 0 : Math.PI / 2, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();
}

function drawTreasureChest(x, y, scale) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.lineWidth = 4;
  context.strokeStyle = "#34251c";
  context.fillStyle = "#9a6032";
  context.fillRect(-39, -25, 78, 42);
  context.strokeRect(-39, -25, 78, 42);
  context.fillStyle = "#ba7b3b";
  context.beginPath();
  context.moveTo(-39, -25);
  context.lineTo(-34, -42);
  context.quadraticCurveTo(0, -57, 34, -42);
  context.lineTo(39, -25);
  context.closePath();
  context.fill();
  context.stroke();
  context.strokeStyle = "#e0b65f";
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(-26, -42);
  context.lineTo(-26, 14);
  context.moveTo(26, -42);
  context.lineTo(26, 14);
  context.moveTo(-39, -4);
  context.lineTo(39, -4);
  context.stroke();
  context.fillStyle = "#f4d276";
  context.fillRect(-5, -12, 10, 14);
  context.restore();
}

function drawCannon(x, y) {
  context.save();
  context.translate(x, y);
  context.rotate(-0.12);
  context.lineWidth = 4;
  context.strokeStyle = "#292522";
  context.fillStyle = "#69432a";
  context.beginPath();
  context.moveTo(-28, 12);
  context.lineTo(62, 12);
  context.lineTo(48, 33);
  context.lineTo(-15, 33);
  context.closePath();
  context.fill();
  context.stroke();

  context.fillStyle = "#35413c";
  context.beginPath();
  context.moveTo(-22, -13);
  context.lineTo(57, -18);
  context.lineTo(67, -11);
  context.lineTo(64, 5);
  context.lineTo(-18, 5);
  context.closePath();
  context.fill();
  context.stroke();
  context.fillStyle = "#202c2b";
  context.beginPath();
  context.arc(61, -7, 9, 0, Math.PI * 2);
  context.fill();
  context.stroke();

  context.fillStyle = "#8b623c";
  for (const wheelX of [-8, 39]) {
    context.beginPath();
    context.arc(wheelX, 28, 11, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  context.restore();
}

function drawBallast(x, y, scale) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  const stones = [
    [-34, 3, 20], [-13, -7, 24], [11, 1, 21], [31, 5, 17], [-2, 13, 23],
  ];
  for (const [stoneX, stoneY, radius] of stones) {
    context.fillStyle = radius % 2 === 0 ? "#52605a" : "#414e4a";
    context.strokeStyle = "#263431";
    context.lineWidth = 3;
    context.beginPath();
    context.ellipse(stoneX, stoneY, radius, radius * 0.7, stoneX * 0.02, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  context.restore();
}

function drawSunkenGalleon(time) {
  context.save();

  const light = context.createLinearGradient(0, 0, 0, 340);
  light.addColorStop(0, "rgba(231, 210, 154, 0.1)");
  light.addColorStop(1, "rgba(231, 210, 154, 0)");
  context.fillStyle = light;
  context.beginPath();
  context.moveTo(350, 0);
  context.lineTo(615, 0);
  context.lineTo(760, 355);
  context.lineTo(215, 355);
  context.closePath();
  context.fill();

  context.fillStyle = "#172b2c";
  context.fillRect(120, 42, 720, 316);
  for (let plank = 0; plank < 9; plank += 1) {
    const plankY = 52 + plank * 33;
    context.fillStyle = plank % 2 === 0 ? "#67462f" : "#795338";
    context.fillRect(135, plankY, 690, 29);
    context.strokeStyle = "#35271f";
    context.lineWidth = 3;
    context.strokeRect(135, plankY, 690, 29);
    context.fillStyle = "#c09252";
    context.fillRect(155, plankY + 10, 5, 5);
    context.fillRect(795, plankY + 10, 5, 5);
  }

  context.fillStyle = "#2d3029";
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(310, 0);
  context.lineTo(283, 42);
  context.lineTo(244, 22);
  context.lineTo(215, 66);
  context.lineTo(160, 48);
  context.lineTo(112, 90);
  context.lineTo(62, 74);
  context.lineTo(0, 112);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(960, 0);
  context.lineTo(666, 0);
  context.lineTo(701, 44);
  context.lineTo(747, 25);
  context.lineTo(782, 69);
  context.lineTo(833, 48);
  context.lineTo(884, 91);
  context.lineTo(924, 73);
  context.lineTo(960, 100);
  context.closePath();
  context.fill();

  context.strokeStyle = "#38291e";
  context.lineWidth = 18;
  context.beginPath();
  context.moveTo(123, 43);
  context.lineTo(142, 345);
  context.moveTo(837, 43);
  context.lineTo(817, 345);
  context.stroke();
  context.strokeStyle = "#a36d3d";
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(123, 43);
  context.lineTo(142, 345);
  context.moveTo(837, 43);
  context.lineTo(817, 345);
  context.stroke();

  context.fillStyle = "#182626";
  context.strokeStyle = "#bd8d4c";
  context.lineWidth = 7;
  for (const portX of [91, 869]) {
    context.beginPath();
    context.arc(portX, 203, 38, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.fillStyle = "rgba(150, 203, 188, 0.24)";
    context.beginPath();
    context.arc(portX, 203, 26, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#182626";
  }

  context.strokeStyle = "#a07043";
  context.lineWidth = 12;
  context.beginPath();
  context.moveTo(190, 78);
  context.lineTo(228, 187);
  context.lineTo(207, 274);
  context.moveTo(770, 73);
  context.lineTo(734, 160);
  context.lineTo(753, 252);
  context.stroke();
  context.strokeStyle = "#38271d";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(190, 78);
  context.lineTo(228, 187);
  context.lineTo(207, 274);
  context.moveTo(770, 73);
  context.lineTo(734, 160);
  context.lineTo(753, 252);
  context.stroke();

  context.fillStyle = "#493121";
  context.beginPath();
  context.moveTo(0, 329);
  context.lineTo(960, 329);
  context.lineTo(960, 540);
  context.lineTo(0, 540);
  context.closePath();
  context.fill();
  context.strokeStyle = "#bd8950";
  context.lineWidth = 5;
  for (let seam = 0; seam < 7; seam += 1) {
    const y = 345 + seam * 34;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y - 10);
    context.stroke();
  }
  context.strokeStyle = "#38271d";
  context.lineWidth = 4;
  for (let seam = -2; seam <= 10; seam += 1) {
    context.beginPath();
    context.moveTo(480 + seam * 12, 330);
    context.lineTo(seam * 112, height);
    context.stroke();
  }
  context.fillStyle = "rgba(20, 33, 31, 0.32)";
  context.fillRect(0, 329, width, 15);

  drawChain(252, -4, 12, 15);
  drawChain(706, 8, 9, 15);

  context.strokeStyle = "#c4a06a";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(386, -4);
  context.bezierCurveTo(409, 70, 356, 113, 397, 174);
  context.moveTo(532, 0);
  context.bezierCurveTo(515, 58, 555, 112, 527, 161);
  context.stroke();
  context.strokeStyle = "rgba(48, 36, 27, 0.85)";
  context.lineWidth = 2;
  context.stroke();

  drawTreasureChest(174, 407, 1.08);
  drawTreasureChest(850, 479, 0.7);
  drawCannon(770, 371);
  drawBallast(359, 502, 0.9);
  drawBallast(604, 508, 0.68);

  context.fillStyle = "#193b35";
  context.beginPath();
  context.moveTo(10, 401);
  context.lineTo(20, 342);
  context.lineTo(33, 389);
  context.lineTo(49, 350);
  context.lineTo(57, 420);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(920, 438);
  context.lineTo(936, 369);
  context.lineTo(947, 421);
  context.lineTo(960, 390);
  context.lineTo(960, 454);
  context.closePath();
  context.fill();

  context.globalAlpha = 0.12 + (Math.sin(time * 0.5) + 1) * 0.04;
  context.fillStyle = "#d9c386";
  context.fillRect(0, 0, width, height);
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
  drawSunkenGalleon(seconds);
  if (state === "ready") drawAncientGyroscopes(seconds);
  drawFloatingParticles(seconds);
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
  if (event.type === "click") {
    const levelButton = event.target.closest("[data-level]");
    if (levelButton && levelSelector.contains(levelButton)) selectLevel(levelButton.dataset.level);
    return;
  }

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

function selectLevel(levelId) {
  if (!levels[levelId] || state === "playing") return;
  selectedLevelId = levelId;
  for (const button of levelSelector.querySelectorAll("[data-level]")) {
    const isSelected = button.dataset.level === levelId;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  }
  statusLabel.textContent = levels[levelId].status;
  message.textContent = levels[levelId].intro;
}

function setLevelSelectionDisabled(disabled) {
  for (const button of levelSelector.querySelectorAll("[data-level]")) {
    button.disabled = disabled;
  }
}

function initializeGame() {
  startButton.addEventListener("click", startGame);
  restartButton.addEventListener("click", startGame);
  levelSelector.addEventListener("click", handleInput);
  creditsButton.addEventListener("click", () => creditsDialog.showModal());
  closeCreditsButton.addEventListener("click", () => creditsDialog.close());
  window.addEventListener("keydown", handleInput);
  window.addEventListener("keyup", handleInput);
  window.addEventListener("blur", handleInput);
  canvas.addEventListener("pointerdown", handleInput);
  canvas.addEventListener("pointerup", handleInput);
  canvas.addEventListener("pointercancel", handleInput);

  resetGame();
  selectLevel(selectedLevelId);
  renderGame(0);
  requestAnimationFrame(gameLoop);
}

initializeGame();
