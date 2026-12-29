const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const scoreLabel = document.querySelector("#score");
const scoreCaption = document.querySelector("#score-caption");
const message = document.querySelector("#message");
const statusLabel = document.querySelector("#game-status");
const levelHudName = document.querySelector("#hud-level-name");
const objectiveHudText = document.querySelector("#hud-objective");
const hudStabilityValue = document.querySelector("#hud-stability-value");
const hudStabilityMeter = document.querySelector("#hud-stability-meter");
const hudStabilityFill = document.querySelector("#hud-stability-fill");
const hudAuxiliaryStatus = document.querySelector("#hud-aux-platform-status");
const hudTimer = document.querySelector("#hud-timer");
const hudGyroscopeStatus = document.querySelector("#hud-gyro-status");
const hudBallastStatus = document.querySelector("#hud-ballast-status");
const pauseButton = document.querySelector("#pause-button");
const pauseIcon = document.querySelector("#pause-icon");
const pauseLabel = document.querySelector("#pause-label");
const pauseOverlay = document.querySelector("#pause-overlay");
const pauseResumeButton = document.querySelector("#pause-resume");
const audioToggleButton = document.querySelector("#audio-toggle");
const audioIcon = document.querySelector("#audio-icon");
const audioLabel = document.querySelector("#audio-label");
const mechanismTooltip = document.querySelector("#mechanism-tooltip");
const controlHelp = document.querySelector("#control-help");
const tutorialGuide = document.querySelector("#tutorial-guide");
const tutorialProgress = document.querySelector("#tutorial-progress");
const tutorialHeading = document.querySelector("#tutorial-heading");
const tutorialInstruction = document.querySelector("#tutorial-instruction");
const tutorialChecklist = document.querySelector(".tutorial-checklist");
const tutorialGyroStatus = document.querySelector("#tutorial-gyro-status");
const tutorialStabilityValue = document.querySelector("#tutorial-stability-value");
const tutorialStabilityMeter = document.querySelector("#tutorial-stability-meter");
const tutorialStabilityFill = document.querySelector("#tutorial-stability-fill");
const tutorialCountdown = document.querySelector("#tutorial-countdown");
const mechanismGoal = document.querySelector("#mechanism-goal");
const ringControlsCopy = document.querySelector("#ring-controls-copy");
const ballastControlsCopy = document.querySelector("#ballast-controls-copy");
const goalSummary = document.querySelector("#goal-summary");
const goalDetail = document.querySelector("#goal-detail");
const puzzleConsole = document.querySelector(".puzzle-console");
const gearControlBank = document.querySelector("[data-control-bank='gear-train']");
const balanceBadge = document.querySelector("#hud-stability");
const platformStatusLabel = document.querySelector("#platform-status");
const platformAngleLabel = document.querySelector("#platform-angle");
const startButton = document.querySelector("#start-button");
const startLabel = document.querySelector("#start-label");
const restartButton = document.querySelector("#restart-button");
const menuButton = document.querySelector("#menu-button");
const mechanismActivateButton = document.querySelector("#mechanism-activate");
const mechanismResetButton = document.querySelector("#mechanism-reset");
const ringControls = document.querySelector("#ring-controls");
const gearControls = document.querySelector("#gear-controls");
const levelSelector = document.querySelector("#level-selector");
const creditsButton = document.querySelector("#credits-button");
const creditsDialog = document.querySelector("#credits-dialog");
const closeCreditsButton = document.querySelector("#close-credits");
const levelOutcomeDialog = document.querySelector("#level-outcome");
const outcomeCard = document.querySelector("#outcome-card");
const outcomeEmblem = document.querySelector(".success-emblem");
const outcomeEyebrow = document.querySelector("#outcome-eyebrow");
const outcomeTitle = document.querySelector("#outcome-title");
const outcomeCopy = document.querySelector("#outcome-copy");
const outcomeDetail = document.querySelector("#outcome-detail");
const outcomeRestartButton = document.querySelector("#outcome-restart");
const outcomeMenuButton = document.querySelector("#outcome-menu");
const outcomeNextButton = document.querySelector("#outcome-next");
const engineRoomObjectives = document.querySelector("#engine-room-objectives");
const engineRoomProgress = document.querySelector("#engine-room-progress");
const engineGearStatus = document.querySelector("#engine-gear-status");
const enginePrimaryStatus = document.querySelector("#engine-primary-status");
const engineAuxiliaryStatus = document.querySelector("#engine-auxiliary-status");
const engineRoomInstruction = document.querySelector("#engine-room-instruction");
const engineJoltStatus = document.querySelector("#engine-jolt-status");
const engineBallastControls = document.querySelector("#engine-ballast-controls");

const width = canvas.width;
const height = canvas.height;

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * pixelRatio);
  const pixelHeight = Math.round(height * pixelRatio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}
const levels = {
  shoals: {
    name: "Sunken Shoals",
    status: "TUTORIAL · SUNKEN SHOALS",
    intro: "A quiet training deck introduces the gyroscope and balance platform.",
    movementSpeed: 175,
    timeLimit: 120,
    stableDuration: 3,
    water: ["#1c4f58", "#103a43", "#081f2b"],
    tutorial: true,
  },
  graveyard: {
    name: "Galleon Engine Room",
    status: "GALLEON ENGINE ROOM",
    intro: "Twin balance platforms and a linked gear train power the drowned engine.",
    movementSpeed: 155,
    timeLimit: 180,
    stableDuration: 1.5,
    water: ["#244a58", "#123444", "#091c2a"],
    tutorial: false,
  },
  abyss: {
    name: "The Drowned Abyss",
    status: "DROWNED ABYSS",
    intro: "Deep water slows your steps. Align all four brass gears.",
    movementSpeed: 135,
    timeLimit: 180,
    stableDuration: 3,
    water: ["#343f5c", "#202e49", "#101827"],
    tutorial: false,
  },
};
const keys = new Set();
const player = {
  x: width / 2,
  y: height * 0.8,
  velocityX: 0,
  velocityY: 0,
  facing: -Math.PI / 2,
  walkPhase: 0,
};
const particles = Array.from({ length: 48 }, (_, index) => ({
  x: (index * 197 + 31) % width,
  y: (index * 113 + 47) % height,
  speed: 5 + (index % 7) * 2.4,
  drift: 5 + (index % 5) * 2,
  size: 2 + (index % 3),
  phase: index * 1.37,
  bubble: index % 6 === 0,
}));
const bubbleSprite = createBubbleSprite();
const largeGearSprite = createGearSprite(128, 12);
const smallGearSprite = createGearSprite(96, 10);
const gearStepAngle = Math.PI / 2;
const puzzleGears = [
  { x: 307, y: 168, radius: 37, teeth: 12, sprite: largeGearSprite, step: 1, angle: gearStepAngle, targetStep: 0 },
  { x: 365, y: 169, radius: 27, teeth: 9, sprite: smallGearSprite, step: 3, angle: 3 * gearStepAngle, targetStep: 0 },
  { x: 648, y: 168, radius: 37, teeth: 12, sprite: largeGearSprite, step: 1, angle: gearStepAngle, targetStep: 0 },
  { x: 706, y: 169, radius: 27, teeth: 9, sprite: smallGearSprite, step: 3, angle: 3 * gearStepAngle, targetStep: 0 },
];
const gimbalCenter = { x: width / 2, y: 218 };
const gimbalPhysics = {
  driveTorque: 3.2,
  precessionCoupling: 0.09,
  maximumAngularSpeed: 5,
  maximumPrecessionSpeed: 0.65,
};
const gimbalRings = [
  {
    name: "Outer",
    radiusX: 116,
    radiusY: 76,
    angle: -0.2,
    angularVelocity: 0,
    precessionVelocity: 0,
    inertia: 1.8,
    friction: 2.1,
  },
  {
    name: "Middle",
    radiusX: 86,
    radiusY: 110,
    angle: 0.45,
    angularVelocity: 0,
    precessionVelocity: 0,
    inertia: 1.2,
    friction: 2.5,
  },
  {
    name: "Inner",
    radiusX: 59,
    radiusY: 93,
    angle: -0.55,
    angularVelocity: 0,
    precessionVelocity: 0,
    inertia: 0.8,
    friction: 2.9,
  },
];
const gearTrain = {
  angle: puzzleGears[0].step * gearStepAngle,
  referenceAngle: puzzleGears[0].step * gearStepAngle,
  referenceGearAngles: puzzleGears.map((gear) => gear.step * gearStepAngle),
  activeTimer: 0,
  activeRingIndex: -1,
  activeGearIndex: -1,
};
const ringGearCouplings = [
  { ringIndex: 0, gearIndex: 0, ratio: 1, ratioLabel: "1:1", direction: -1, anchorAngle: 3.75, labelX: 350, labelY: 190, lastRingAngle: gimbalRings[0].angle },
  { ringIndex: 1, gearIndex: 1, ratio: 1.5, ratioLabel: "3:2", direction: -1, anchorAngle: 4, labelX: 408, labelY: 126, lastRingAngle: gimbalRings[1].angle },
  { ringIndex: 2, gearIndex: 2, ratio: 0.75, ratioLabel: "3:4", direction: -1, anchorAngle: 5.1, labelX: 564, labelY: 151, lastRingAngle: gimbalRings[2].angle },
];
const gimbalBall = { x: gimbalCenter.x, y: gimbalCenter.y };
const tiltPlatform = {
  angle: 0,
  angularVelocity: 0,
  targetAngle: 0,
  inertia: 1.2,
  limit: 24 * Math.PI / 180,
  status: "stable",
  pivotY: 373,
};
const cannonBallast = {
  positions: [-72, 0, 72],
  labels: ["PORT", "CENTER", "STARBOARD"],
  laneIndex: 1,
  position: 0,
  targetPosition: 0,
  velocity: 0,
  mass: 1.6,
  isMoving: false,
  feedbackTimer: 0,
};
const auxiliaryPlatform = {
  centerX: 710,
  pivotY: 412,
  angle: 0,
  angularVelocity: 0,
  targetAngle: 0,
  inertia: 1.35,
  limit: 25 * Math.PI / 180,
  status: "stable",
};
const auxiliaryBallast = {
  positions: [-52, 0, 52],
  labels: ["PORT", "CENTER", "STARBOARD"],
  laneIndex: 1,
  position: 0,
  targetPosition: 0,
  velocity: 0,
  isMoving: false,
};
const deckObstacles = [
  { type: "rect", label: "treasure chest", x: 129, y: 356, width: 90, height: 74 },
  { type: "rect", label: "gyroscope base", x: 425, y: 340, width: 110, height: 28 },
  { type: "circle", label: "cannon", x: 770, y: 370, radius: 48 },
  { type: "circle", label: "treasure chest", x: 850, y: 480, radius: 32 },
  { type: "circle", label: "ballast", x: 359, y: 502, radius: 44 },
  { type: "circle", label: "ballast", x: 604, y: 508, radius: 36 },
];
let state = "ready";
let lastFrame = 0;
let animationTime = 0;
let levelElapsedTime = 0;
let selectedLevelId = "shoals";
let collisionFeedbackTimer = 0;
let selectedRingIndex = 0;
let puzzleSolved = false;
let tutorialStep = 0;
let tutorialTimer = 0;
let tutorialShiftStarted = false;
let tutorialCountered = false;
let tutorialStableTimer = 0;
let tutorialCounterDirection = -1;
const tutorialStabilityHoldDuration = 3;
let engineRoomStableTimer = 0;
let engineRoomComplete = false;
let abyssStableTimer = 0;
let criticalUnstableTimer = 0;
const criticalFailureDuration = 5;
const engineJoltInterval = 12;
let engineJoltTimer = engineJoltInterval;
let engineJoltIndex = 0;
let engineJoltDirection = 1;
let engineJoltFlash = 0;
let gimbalDrag = null;
let ballastDrag = null;
let suppressNextClick = false;
let audioContext = null;
let masterGain = null;
let ambientGain = null;
let gearLoopGain = null;
let gearLoopOscillator = null;
let soundMuted = false;
let ambientBubbleTimer = 3.2;
let lastPlatformCreakAt = -1;
let lastGearAudioSyncAt = 0;

function ensureAudio() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    audioToggleButton.disabled = true;
    audioToggleButton.title = "Web Audio is unavailable in this browser.";
    audioToggleButton.setAttribute("aria-label", "Sound unavailable");
    setHudText(audioLabel, "No audio");
    return false;
  }

  if (audioContext) {
    if (audioContext.state === "suspended") {
      audioContext.resume().catch((error) => console.error("Unable to resume game audio.", error));
    }
    return true;
  }

  audioContext = new AudioContextConstructor();
  masterGain = audioContext.createGain();
  masterGain.gain.value = soundMuted ? 0 : 0.52;
  masterGain.connect(audioContext.destination);

  ambientGain = audioContext.createGain();
  ambientGain.gain.value = 0.5;
  ambientGain.connect(masterGain);

  const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  let brownNoise = 0;
  for (let index = 0; index < noiseData.length; index += 1) {
    brownNoise = (brownNoise + (Math.random() * 2 - 1) * 0.025) / 1.025;
    noiseData[index] = brownNoise * 3.5;
  }
  const oceanNoise = audioContext.createBufferSource();
  oceanNoise.buffer = noiseBuffer;
  oceanNoise.loop = true;
  const oceanFilter = audioContext.createBiquadFilter();
  oceanFilter.type = "lowpass";
  oceanFilter.frequency.value = 470;
  const oceanNoiseGain = audioContext.createGain();
  oceanNoiseGain.gain.value = 0.24;
  oceanNoise.connect(oceanFilter);
  oceanFilter.connect(oceanNoiseGain);
  oceanNoiseGain.connect(ambientGain);
  oceanNoise.start();

  for (const [frequency, type, volume] of [
    [48, "sine", 0.12],
    [73, "triangle", 0.035],
  ]) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.value = volume;
    oscillator.connect(gain);
    gain.connect(ambientGain);
    oscillator.start();
  }

  const gearFilter = audioContext.createBiquadFilter();
  gearFilter.type = "lowpass";
  gearFilter.frequency.value = 520;
  gearLoopGain = audioContext.createGain();
  gearLoopGain.gain.value = 0;
  gearLoopOscillator = audioContext.createOscillator();
  gearLoopOscillator.type = "sawtooth";
  gearLoopOscillator.frequency.value = 82;
  gearLoopOscillator.connect(gearFilter);
  gearFilter.connect(gearLoopGain);
  gearLoopGain.connect(masterGain);
  gearLoopOscillator.start();

  ambientBubbleTimer = 2.4 + Math.random() * 2;
  return true;
}

function playTone(startFrequency, endFrequency, type, duration, volume, delay = 0) {
  if (soundMuted || !ensureAudio()) return;
  const startTime = audioContext.currentTime + delay;
  const endTime = startTime + duration;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(startFrequency, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), endTime);
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.015, duration * 0.2));
  envelope.gain.exponentialRampToValueAtTime(0.0001, endTime);
  oscillator.connect(envelope);
  envelope.connect(masterGain);
  oscillator.start(startTime);
  oscillator.stop(endTime + 0.025);
}

function playNoiseBurst(duration, frequency, volume, filterType = "lowpass") {
  if (soundMuted || !ensureAudio()) return;
  const buffer = audioContext.createBuffer(
    1,
    Math.max(1, Math.floor(audioContext.sampleRate * duration)),
    audioContext.sampleRate,
  );
  const noiseData = buffer.getChannelData(0);
  for (let index = 0; index < noiseData.length; index += 1) {
    noiseData[index] = Math.random() * 2 - 1;
  }
  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const envelope = audioContext.createGain();
  const startTime = audioContext.currentTime;
  const endTime = startTime + duration;
  source.buffer = buffer;
  filter.type = filterType;
  filter.frequency.value = frequency;
  filter.Q.value = 0.8;
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.02, duration * 0.25));
  envelope.gain.exponentialRampToValueAtTime(0.0001, endTime);
  source.connect(filter);
  filter.connect(envelope);
  envelope.connect(masterGain);
  source.start(startTime);
  source.stop(endTime + 0.025);
}

function playMechanismClick() {
  if (soundMuted || !ensureAudio()) return;
  playTone(1040, 620, "triangle", 0.045, 0.045);
  playNoiseBurst(0.035, 1800, 0.025, "highpass");
}

function playPlatformCreak(balance) {
  if (soundMuted || !ensureAudio()) return;
  const now = audioContext.currentTime;
  if (now - lastPlatformCreakAt < 0.38) return;
  lastPlatformCreakAt = now;
  const pitch = balance === "dangerous" ? 205 : balance === "stable" ? 142 : 174;
  playTone(pitch, pitch * 0.62, "sawtooth", 0.23, 0.055);
  playTone(pitch * 1.45, pitch * 0.82, "triangle", 0.18, 0.025, 0.025);
}

function playBallastSlide() {
  playNoiseBurst(0.2, 360, 0.065);
  playTone(125, 74, "sine", 0.18, 0.035);
}

function playBallastSettle() {
  playTone(92, 48, "sine", 0.12, 0.085);
  playNoiseBurst(0.09, 190, 0.025);
}

function playBubbleSound() {
  playTone(260, 610, "sine", 0.2, 0.035);
  playTone(410, 720, "sine", 0.13, 0.018, 0.045);
}

function playPuzzleCompletion() {
  [523, 659, 784].forEach((frequency, index) => {
    playTone(frequency, frequency * 1.03, "sine", 0.32, 0.07, index * 0.11);
  });
}

function syncGearAudio(forceInactive = false) {
  if (!audioContext || !gearLoopGain || !gearLoopOscillator) return;
  const now = audioContext.currentTime;
  if (!forceInactive && now - lastGearAudioSyncAt < 0.055) return;
  lastGearAudioSyncAt = now;
  const activity = forceInactive ? 0 : Math.min(1, gearTrain.activeTimer / 0.2);
  const spin = gimbalRings.reduce((total, ring) => total + Math.abs(ring.angularVelocity), 0);
  gearLoopGain.gain.setTargetAtTime(activity * 0.035, now, 0.07);
  gearLoopOscillator.frequency.setTargetAtTime(78 + Math.min(46, spin * 6), now, 0.08);
}

function updateAmbientAudio(delta) {
  if (!audioContext) return;
  ambientBubbleTimer -= delta;
  if (ambientBubbleTimer <= 0) {
    if (!soundMuted) playBubbleSound();
    ambientBubbleTimer = 3.2 + Math.random() * 4.3;
  }
}

function setAmbientAudioPaused(paused) {
  if (!audioContext || !ambientGain) return;
  ambientGain.gain.setTargetAtTime(paused ? 0 : 0.5, audioContext.currentTime, 0.08);
}

function updateAudioControl() {
  setHudText(audioIcon, soundMuted ? "♫" : "♪");
  setHudText(audioLabel, soundMuted ? "Muted" : "Sound on");
  const label = soundMuted ? "Unmute sound" : "Mute sound";
  if (audioToggleButton.getAttribute("aria-label") !== label) {
    audioToggleButton.setAttribute("aria-label", label);
  }
  const pressed = String(soundMuted);
  if (audioToggleButton.getAttribute("aria-pressed") !== pressed) {
    audioToggleButton.setAttribute("aria-pressed", pressed);
  }
}

function toggleSound() {
  if (!ensureAudio()) return;
  soundMuted = !soundMuted;
  if (audioContext && masterGain) {
    masterGain.gain.cancelScheduledValues(audioContext.currentTime);
    masterGain.gain.setTargetAtTime(soundMuted ? 0 : 0.52, audioContext.currentTime, 0.035);
  }
  updateAudioControl();
}

function isTutorialLevel() {
  return levels[selectedLevelId].tutorial;
}

function isEngineRoomLevel() {
  return selectedLevelId === "graveyard";
}

function resetGame() {
  player.x = width / 2;
  player.y = height * 0.8;
  player.velocityX = 0;
  player.velocityY = 0;
  player.facing = -Math.PI / 2;
  player.walkPhase = 0;
  collisionFeedbackTimer = 0;
  keys.clear();
}

function startGame() {
  if (isOutcomeState() || state === "paused") return;
  ensureAudio();
  playMechanismClick();
  const isTutorial = isTutorialLevel();
  if (isTutorial) resetMechanism(false);
  resetGame();
  animationTime = 0;
  levelElapsedTime = 0;
  criticalUnstableTimer = 0;
  abyssStableTimer = 0;
  ambientBubbleTimer = 2.4 + Math.random() * 2;
  setAmbientAudioPaused(false);
  state = "playing";
  if (isTutorial) {
    puzzleSolved = false;
    setTutorialStep(1);
  } else if (isEngineRoomLevel()) {
    statusLabel.textContent = `ENGINE ROOM · ${puzzleGears.filter((gear) => gear.step === gear.targetStep).length}/4 GEARS`;
    message.textContent = "Align the four gear markers, center both ballast weights, and keep both platforms STABLE.";
    controlHelp.textContent = "Turn any ring or brass gear. Primary ballast: click/drag or [ / ]; auxiliary: canvas or its PORT/CENTER/STARBOARD buttons. Watch both status cards.";
  } else {
    const aligned = updatePuzzleDisplay();
    puzzleSolved = aligned === puzzleGears.length;
    statusLabel.textContent = aligned === puzzleGears.length
      ? "GYROSCOPE ALIGNED"
      : `UNDER WAY · ${levels[selectedLevelId].status}`;
    message.textContent = aligned === puzzleGears.length
      ? "The gyroscope hums to life. The galleon stirs!"
      : "Move with arrows/WASD. Turn rings with Q/E or shift ballast on the platform.";
    controlHelp.textContent = aligned === puzzleGears.length
      ? "The mechanism is aligned. Use the ring and gear controls to explore its linked motion."
      : "Mechanism active. Select a ring or gear; the linked train follows each turn.";
  }
  startLabel.textContent = "Exploring...";
  startButton.disabled = true;
  setLevelSelectionDisabled(true);
  setMechanismControlsDisabled(false);
  updateHud();
  canvas.focus();
}

function restartGame() {
  if (levelOutcomeDialog.open) levelOutcomeDialog.close();
  state = "ready";
  resetMechanism(false);
  resetGame();
  animationTime = 0;
  levelElapsedTime = 0;
  startButton.disabled = false;
  setLevelSelectionDisabled(false);
  setMechanismControlsDisabled(false);
  startLabel.textContent = "Begin voyage";
  startGame();
}

function togglePause() {
  if (state === "playing") {
    state = "paused";
    setAmbientAudioPaused(true);
    syncGearAudio(true);
    playMechanismClick();
    keys.clear();
    gimbalDrag = null;
    ballastDrag = null;
    hideMechanismTooltip();
  } else if (state === "paused") {
    state = "playing";
    setAmbientAudioPaused(false);
    playMechanismClick();
    message.textContent = "Back under way, captain. Keep the platform steady.";
  } else {
    return;
  }
  updateHud();
}

function isOutcomeState() {
  return state === "won" || state === "lost";
}

function getNextLevelId() {
  const levelIds = Object.keys(levels);
  const nextIndex = levelIds.indexOf(selectedLevelId) + 1;
  return levelIds[nextIndex] || null;
}

function finishLevel(won, reason) {
  if (state !== "playing") return;
  state = won ? "won" : "lost";
  keys.clear();
  gimbalDrag = null;
  ballastDrag = null;
  suppressNextClick = false;
  setLevelSelectionDisabled(true);
  setMechanismControlsDisabled(true);
  syncGearAudio(true);
  if (won) playPuzzleCompletion();
  else {
    playTone(320, 175, "triangle", 0.38, 0.065);
    playTone(220, 110, "sine", 0.5, 0.045, 0.12);
  }
  setAmbientAudioPaused(true);

  const nextLevelId = getNextLevelId();
  const success = won;
  outcomeCard.classList.toggle("is-failure", !success);
  outcomeEmblem.querySelector("span").textContent = success ? "✦" : "!";
  outcomeEyebrow.textContent = success ? `${levels[selectedLevelId].name} · SECURED` : "VOYAGE LOST";
  outcomeTitle.textContent = success
    ? isTutorialLevel()
      ? "Platform stabilized!"
      : isEngineRoomLevel()
        ? "Engine room secured!"
        : "The galleon is aligned!"
    : reason === "critical"
      ? "The platform gave way"
      : "Time has run out";
  outcomeCopy.textContent = success
    ? isTutorialLevel()
      ? "The gyroscope is aligned and the platform held steady. You are ready for the deeper wreck."
      : isEngineRoomLevel()
        ? "Both platforms held steady and the linked gear train is aligned."
        : "The gear train is aligned and the platform remained stable."
    : reason === "critical"
      ? `A platform stayed critically unstable for ${criticalFailureDuration} seconds. Rebalance the ballast and try again.`
      : "The stage timer expired before the galleon mechanism was secured.";

  const resultLines = success
    ? isTutorialLevel()
      ? ["✓ Gyroscope aligned", `✓ Platform stable for ${levels[selectedLevelId].stableDuration} seconds`]
      : isEngineRoomLevel()
        ? ["✓ Four gears aligned", `✓ Both platforms stable for ${levels[selectedLevelId].stableDuration} seconds`]
        : ["✓ Four gears aligned", `✓ Platform stable for ${levels[selectedLevelId].stableDuration} seconds`]
    : reason === "critical"
      ? ["✦ Stability fell into the danger zone", `✦ Recovery window: ${criticalFailureDuration} seconds`]
      : ["✦ Stage timer reached 00:00", "✦ Restart to try a new approach"];
  outcomeDetail.replaceChildren(...resultLines.map((line) => {
    const item = document.createElement("span");
    item.textContent = line;
    return item;
  }));
  outcomeRestartButton.textContent = isTutorialLevel() ? "Retry lesson" : "Restart level";
  outcomeNextButton.hidden = !success || !nextLevelId;
  if (nextLevelId) outcomeNextButton.textContent = `Continue to ${levels[nextLevelId].name}`;
  statusLabel.textContent = success ? "VOYAGE SECURED" : "VOYAGE LOST";
  message.textContent = success ? "The mechanism is secure. Chart the next course or return to the menu." : "The voyage has ended. Restart the level or return to the menu.";
  if (!levelOutcomeDialog.open) levelOutcomeDialog.showModal();
  updateHud();
  outcomeRestartButton.focus();
}

function returnToMenu() {
  if (levelOutcomeDialog.open) levelOutcomeDialog.close();
  state = "ready";
  resetMechanism(false);
  resetGame();
  animationTime = 0;
  levelElapsedTime = 0;
  criticalUnstableTimer = 0;
  abyssStableTimer = 0;
  setAmbientAudioPaused(false);
  setLevelSelectionDisabled(false);
  setMechanismControlsDisabled(false);
  startButton.disabled = false;
  startLabel.textContent = "Begin voyage";
  statusLabel.textContent = levels[selectedLevelId].status;
  message.textContent = "Choose a level and begin a new voyage.";
  controlHelp.textContent = isTutorialLevel()
    ? "Choose Begin voyage to start the three-step ballast and gyroscope lesson."
    : "Select a ring or gear; the connected gear train follows its ratio and direction.";
  updateLevelInterface();
  updateHud();
  startButton.focus();
}

function continueToNextLevel() {
  const nextLevelId = getNextLevelId();
  if (!nextLevelId) return;
  if (levelOutcomeDialog.open) levelOutcomeDialog.close();
  state = "ready";
  setLevelSelectionDisabled(false);
  setMechanismControlsDisabled(false);
  startButton.disabled = false;
  selectLevel(nextLevelId);
  startGame();
}

function resetMechanism(announce = true) {
  if (announce) playMechanismClick();
  const startingGearSteps = isEngineRoomLevel() ? [1, 2, 1, 2] : [1, 3, 1, 3];
  puzzleGears.forEach((gear, index) => {
    gear.step = startingGearSteps[index];
    gear.angle = gear.step * gearStepAngle;
  });
  gimbalRings.forEach((ring, index) => {
    ring.angle = isTutorialLevel() && index === 0 ? 0 : [-0.2, 0.45, -0.55][index];
    ring.angularVelocity = 0;
    ring.precessionVelocity = 0;
  });
  resetGearTrain();
  gimbalBall.x = gimbalCenter.x;
  gimbalBall.y = gimbalCenter.y;
  cannonBallast.laneIndex = 1;
  cannonBallast.position = 0;
  cannonBallast.targetPosition = 0;
  cannonBallast.velocity = 0;
  cannonBallast.isMoving = false;
  cannonBallast.feedbackTimer = 0;
  auxiliaryBallast.laneIndex = 1;
  auxiliaryBallast.position = 0;
  auxiliaryBallast.targetPosition = 0;
  auxiliaryBallast.velocity = 0;
  auxiliaryBallast.isMoving = false;
  auxiliaryPlatform.angle = 0;
  auxiliaryPlatform.angularVelocity = 0;
  auxiliaryPlatform.targetAngle = 0;
  auxiliaryPlatform.status = "stable";
  engineRoomStableTimer = 0;
  engineRoomComplete = false;
  abyssStableTimer = 0;
  criticalUnstableTimer = 0;
  engineJoltTimer = engineJoltInterval;
  engineJoltIndex = 0;
  engineJoltDirection = 1;
  engineJoltFlash = 0;
  tiltPlatform.angle = 0;
  tiltPlatform.angularVelocity = 0;
  tiltPlatform.targetAngle = 0;
  updatePlatformIndicator("stable");
  selectedRingIndex = 0;
  syncRingControlSelection();
  gimbalDrag = null;
  suppressNextClick = false;
  ballastDrag = null;
  tutorialStep = 0;
  tutorialTimer = 0;
  tutorialShiftStarted = false;
  tutorialCountered = false;
  tutorialStableTimer = 0;
  setMechanismControlsDisabled(false);
  updatePuzzleDisplay();
  renderTutorialGuide();
  hideMechanismTooltip();
  if (announce) {
    if (isTutorialLevel()) {
      state = "ready";
      resetGame();
      startButton.disabled = false;
      setLevelSelectionDisabled(false);
      startLabel.textContent = "Begin voyage";
    }
    statusLabel.textContent = isTutorialLevel()
      ? "TUTORIAL · READY"
      : state === "playing"
        ? `UNDER WAY · ${levels[selectedLevelId].status}`
        : levels[selectedLevelId].status;
    controlHelp.textContent = isTutorialLevel()
      ? "Lesson reset. Activate the mechanism to begin the ballast and platform demonstration."
      : "Mechanism reset. Select a ring, turn the train, and align all four markers at 0°.";
    message.textContent = isTutorialLevel()
      ? "The lesson is reset. Activate the mechanism when you're ready."
      : "Rings, gears, ballast, and platform reset to their starting positions.";
  }
}

function resetGearTrain() {
  gearTrain.angle = puzzleGears[0].angle;
  gearTrain.referenceAngle = gearTrain.angle;
  gearTrain.referenceGearAngles = puzzleGears.map((gear) => gear.angle);
  gearTrain.activeTimer = 0;
  gearTrain.activeRingIndex = -1;
  gearTrain.activeGearIndex = -1;
  const activeCouplings = isTutorialLevel() ? ringGearCouplings.slice(0, 1) : ringGearCouplings;
  activeCouplings.forEach((coupling) => {
    coupling.lastRingAngle = gimbalRings[coupling.ringIndex].angle;
  });
  puzzleSolved = puzzleGears.every((gear) => gear.step === gear.targetStep);
}

function updateLevelInterface() {
  const isTutorial = isTutorialLevel();
  const isEngineRoom = isEngineRoomLevel();
  canvas.setAttribute(
    "aria-label",
    isTutorial
      ? "Explore the sunken galleon deck and align its single-ring tutorial gyroscope"
      : "Explore the sunken galleon deck and operate its three-ring ballast gyroscope",
  );
  tutorialGuide.hidden = !isTutorial;
  engineRoomObjectives.hidden = !isEngineRoom;
  puzzleConsole.classList.toggle("is-tutorial", isTutorial);
  puzzleConsole.classList.toggle("is-engine-room", isEngineRoom);
  gearControlBank.hidden = isTutorial;
  for (const row of puzzleConsole.querySelectorAll("[data-ring-row]")) {
    row.hidden = isTutorial && Number(row.dataset.ringRow) !== 0;
  }
  mechanismGoal.textContent = isTutorial
    ? "Lesson goal: align the Outer ring, center the ballast, and hold STABLE for 3 seconds."
    : isEngineRoom
      ? "Engine goal: align all four gears and stabilize both platforms."
    : "Depth goal: align all four gears and hold the centered platform STABLE for 3 seconds.";
  ringControlsCopy.textContent = isTutorial
    ? "Outer ring only: click/drag or use ↺/↻ below"
    : isEngineRoom
      ? "Rings: click/drag or select 1–3 + Q/E"
    : "Rings: click/drag · 1–3 + Q/E";
  ballastControlsCopy.textContent = isEngineRoom
    ? "Primary: [ / ] · Auxiliary: canvas or buttons"
    : "Ballast: click/drag · [ / ]";
  goalSummary.textContent = isTutorial
    ? "Align the gyroscope and stabilize the training platform."
    : isEngineRoom
      ? "Balance both engine platforms and align the gear train."
      : "Align all four brass gear markers and stabilize the platform.";
  goalDetail.textContent = isTutorial
    ? "Center the ballast, align the ring marker, then hold STABLE for 3 seconds."
    : isEngineRoom
      ? "Center both ballasts; keep both platform badges STABLE."
      : "Center the cannonball, align the gear train, then hold STABLE for 3 seconds.";
  if (isTutorial) renderTutorialGuide();
  if (isEngineRoom) updateEngineRoomObjectives(0);
}

function renderTutorialGuide() {
  if (!isTutorialLevel()) return;
  const instructions = {
    0: {
      title: "Steady the sunken galleon",
      text: "Activate the mechanism to begin. Watch how the cannonball shifts the platform's balance.",
    },
    1: {
      title: "1. Watch the ballast",
      text: "For a moment, watch the cannonball drift slowly to PORT. Notice the platform lean and the balance badge change.",
    },
    2: {
      title: "2. Center the cannonball",
      text: "Click or drag the ballast to the CENTER socket. Centering the weight removes most of the platform's tilt.",
    },
    3: {
      title: "3. Align and stabilize",
      text: `The ring is drifting clockwise. Counter-rotate ${tutorialCounterDirection < 0 ? "counterclockwise with ↺ or Q" : "clockwise with ↻ or E"} until its marker meets the target and the gyroscope reads ALIGNED. Then hold the platform STABLE for 3 seconds.`,
    },
    4: {
      title: "Lesson complete: platform stabilized",
      text: "You aligned the gyroscope and held the platform steady for the full countdown. The same balance rule applies to the deeper wrecks.",
    },
  };
  const lesson = instructions[tutorialStep];
  tutorialHeading.textContent = lesson.title;
  tutorialInstruction.textContent = lesson.text;
  tutorialProgress.textContent = tutorialStep === 0
    ? "READY"
    : tutorialStep === 4
      ? "COMPLETE"
      : `STEP ${tutorialStep} / 3`;
  for (const item of tutorialChecklist.querySelectorAll("[data-tutorial-step]")) {
    const step = Number(item.dataset.tutorialStep);
    item.classList.toggle("is-current", step === tutorialStep);
    item.classList.toggle("is-complete", step < tutorialStep || tutorialStep === 4);
  }
  scoreCaption.textContent = tutorialStep === 4 ? "LESSON COMPLETE" : "TUTORIAL STEP";
  scoreLabel.textContent = tutorialStep === 0
    ? "READY"
    : `${Math.min(tutorialStep, 3)} / 3`;
  updateTutorialMetrics();
}

function getAngleDifference(target, current) {
  return Math.atan2(Math.sin(target - current), Math.cos(target - current));
}

function isTutorialGyroscopeAligned() {
  const outerRing = gimbalRings[0];
  return tutorialStep === 3
    && tutorialCountered
    && Math.abs(getAngleDifference(0, outerRing.angle)) <= 0.14
    && Math.abs(outerRing.angularVelocity) <= 0.24;
}

function updateTutorialMetrics() {
  if (!isTutorialLevel()) return;
  const stability = Math.round(Math.max(
    0,
    Math.min(100, (1 - Math.abs(tiltPlatform.angle) / tiltPlatform.limit) * 100),
  ));
  const aligned = tutorialStep === 4 || isTutorialGyroscopeAligned();
  tutorialGyroStatus.textContent = aligned
    ? "ALIGNED"
    : tutorialStep === 3 && tutorialCountered
      ? "ALIGNING…"
      : tutorialStep < 3
        ? "WAITING"
        : "NEEDS COUNTER-TURN";
  tutorialGyroStatus.classList.toggle("is-aligned", aligned);
  tutorialStabilityValue.textContent = `${stability}%`;
  tutorialStabilityMeter.setAttribute("aria-valuenow", String(stability));
  tutorialStabilityFill.style.width = `${stability}%`;

  if (tutorialStep === 4) {
    tutorialCountdown.textContent = "Lesson complete · platform held stable.";
  } else if (tutorialStep === 3 && aligned && tiltPlatform.status === "stable") {
    const remaining = Math.max(0, tutorialStabilityHoldDuration - tutorialStableTimer);
    tutorialCountdown.textContent = `Hold steady · ${remaining.toFixed(1)} seconds remaining`;
  } else if (tutorialStep === 3 && aligned) {
    tutorialCountdown.textContent = "Gyroscope aligned · settle the platform to start the countdown.";
  } else if (tutorialStep === 3) {
    tutorialCountdown.textContent = "Align the ring marker and steady the platform to start the countdown.";
  } else {
    tutorialCountdown.textContent = "Align the gyroscope to begin the stability hold.";
  }
}

function setTutorialStep(step) {
  tutorialStep = step;
  tutorialTimer = 0;
  if (step === 1) {
    tutorialShiftStarted = false;
    tutorialCountered = false;
    tutorialStableTimer = 0;
  }
  if (step === 3) {
    tutorialCountered = false;
    tutorialStableTimer = 0;
    tutorialCounterDirection = -1;
    gimbalRings[0].angularVelocity = 2.2;
  }
  renderTutorialGuide();
  statusLabel.textContent = step === 4
    ? "LESSON COMPLETE · SUNKEN SHOALS"
    : `TUTORIAL · ${levels[selectedLevelId].status.replace("TUTORIAL · ", "")}`;
  controlHelp.textContent = tutorialInstruction.textContent;
  message.textContent = tutorialInstruction.textContent;
}

function updateTutorial(delta) {
  if (!isTutorialLevel()) return;
  if (state !== "playing") {
    updateTutorialMetrics();
    return;
  }
  if (tutorialStep === 1) {
    tutorialTimer += delta;
    if (!tutorialShiftStarted && tutorialTimer >= 1.1) {
      tutorialShiftStarted = true;
      shiftCannonBallast(0);
    }
    if (tutorialShiftStarted && !cannonBallast.isMoving) {
      setTutorialStep(2);
    }
  } else if (tutorialStep === 2) {
    if (cannonBallast.laneIndex === 1 && !cannonBallast.isMoving) {
      setTutorialStep(3);
    }
  } else if (tutorialStep === 3) {
    const ballastCentered = cannonBallast.laneIndex === 1 && !cannonBallast.isMoving;
    tutorialStableTimer = isTutorialGyroscopeAligned()
      && tiltPlatform.status === "stable"
      && ballastCentered
      ? tutorialStableTimer + delta
      : 0;
    if (tutorialStableTimer >= tutorialStabilityHoldDuration) completeTutorial();
  }
  updateTutorialMetrics();
}

function registerTutorialCounterTurn(amount) {
  if (
    isTutorialLevel()
    && tutorialStep === 3
    && Math.sign(amount) === tutorialCounterDirection
  ) {
    tutorialCountered = true;
    tutorialStableTimer = 0;
    controlHelp.textContent = "Good counter-turn. Let the ring marker return to its target, then hold the platform stable for 3 seconds.";
    message.textContent = "Counter-rotation applied. Align the ring marker and let the platform settle.";
  }
}

function completeTutorial() {
  if (state !== "playing") return;
  setTutorialStep(4);
  finishLevel(true, "stability");
}

function updateGame(delta) {
  collisionFeedbackTimer = Math.max(0, collisionFeedbackTimer - delta);
  const horizontal = Number(keys.has("arrowright") || keys.has("d"))
    - Number(keys.has("arrowleft") || keys.has("a"));
  const vertical = Number(keys.has("arrowdown") || keys.has("s"))
    - Number(keys.has("arrowup") || keys.has("w"));
  const inputLength = Math.hypot(horizontal, vertical);
  const directionX = inputLength ? horizontal / inputLength : 0;
  const directionY = inputLength ? vertical / inputLength : 0;
  const speed = levels[selectedLevelId].movementSpeed;
  const easing = 1 - Math.exp(-delta * 14);

  player.velocityX += (directionX * speed - player.velocityX) * easing;
  player.velocityY += (directionY * speed - player.velocityY) * easing;
  if (inputLength) player.facing = Math.atan2(directionY, directionX);
  if (Math.hypot(player.velocityX, player.velocityY) > 10) {
    player.walkPhase += delta * 12;
  }

  const nextX = player.x + player.velocityX * delta;
  const nextY = player.y + player.velocityY * delta;
  const horizontalCollision = getDeckCollision(nextX, player.y);
  if (horizontalCollision) player.velocityX = 0;
  else player.x = nextX;

  const verticalCollision = getDeckCollision(player.x, nextY);
  if (verticalCollision) player.velocityY = 0;
  else player.y = nextY;

  if ((horizontalCollision || verticalCollision) && collisionFeedbackTimer === 0) {
    const obstacle = horizontalCollision || verticalCollision;
    message.textContent = obstacle === "broken hull"
      ? "The broken hull marks the edge of the deck."
      : `The ${obstacle} blocks your path.`;
    collisionFeedbackTimer = 0.9;
  }
}

function getDeckCollision(x, y) {
  const radius = 12;
  if (x < 150 + radius || x > 822 - radius || y < 344 + radius || y > 528 - radius) {
    return "broken hull";
  }

  const collision = deckObstacles.find((obstacle) => {
    if (obstacle.type === "rect") {
      const nearestX = Math.max(obstacle.x, Math.min(x, obstacle.x + obstacle.width));
      const nearestY = Math.max(obstacle.y, Math.min(y, obstacle.y + obstacle.height));
      return Math.hypot(x - nearestX, y - nearestY) < radius;
    }
    return Math.hypot(x - obstacle.x, y - obstacle.y) < radius + obstacle.radius;
  });
  if (collision) return collision.label;
  const ballastWorld = getBallastWorldPosition();
  return Math.hypot(x - ballastWorld.x, y - ballastWorld.y) < radius + 16
    ? "moving cannonball ballast"
    : null;
}

function getBallastWorldPosition() {
  const localX = cannonBallast.position;
  const localY = -3;
  const cosine = Math.cos(tiltPlatform.angle);
  const sine = Math.sin(tiltPlatform.angle);
  return {
    x: gimbalCenter.x + localX * cosine - localY * sine,
    y: tiltPlatform.pivotY + localX * sine + localY * cosine,
  };
}

function getPlatformLocalPoint(point) {
  const dx = point.x - gimbalCenter.x;
  const dy = point.y - tiltPlatform.pivotY;
  const cosine = Math.cos(tiltPlatform.angle);
  const sine = Math.sin(tiltPlatform.angle);
  return {
    x: dx * cosine + dy * sine,
    y: -dx * sine + dy * cosine,
  };
}

function getBallastLaneAt(point) {
  const local = getPlatformLocalPoint(point);
  if (Math.abs(local.x) > 112 || local.y < -24 || local.y > 22) return -1;
  let laneIndex = 0;
  for (let lane = 1; lane < cannonBallast.positions.length; lane += 1) {
    if (Math.abs(local.x - cannonBallast.positions[lane]) < Math.abs(local.x - cannonBallast.positions[laneIndex])) {
      laneIndex = lane;
    }
  }
  return laneIndex;
}

function getAuxiliaryBallastLaneAt(point) {
  if (!isEngineRoomLevel()) return -1;
  const dx = point.x - auxiliaryPlatform.centerX;
  const dy = point.y - auxiliaryPlatform.pivotY;
  const cosine = Math.cos(auxiliaryPlatform.angle);
  const sine = Math.sin(auxiliaryPlatform.angle);
  const localX = dx * cosine + dy * sine;
  const localY = -dx * sine + dy * cosine;
  if (Math.abs(localX) > 82 || localY < -22 || localY > 24) return -1;
  let laneIndex = 0;
  for (let lane = 1; lane < auxiliaryBallast.positions.length; lane += 1) {
    if (
      Math.abs(localX - auxiliaryBallast.positions[lane])
      < Math.abs(localX - auxiliaryBallast.positions[laneIndex])
    ) {
      laneIndex = lane;
    }
  }
  return laneIndex;
}

function shiftCannonBallast(laneIndex) {
  if (isOutcomeState() || state === "paused") return;
  if (laneIndex < 0 || laneIndex >= cannonBallast.positions.length) return;
  if (laneIndex === cannonBallast.laneIndex && !cannonBallast.isMoving) {
    message.textContent = `Ballast is already at ${cannonBallast.labels[laneIndex]}.`;
    controlHelp.textContent = `Ballast is already centered at ${cannonBallast.labels[laneIndex]}. Drag it or click another rail socket to rebalance the platform.`;
    return;
  }
  playMechanismClick();
  playBallastSlide();
  cannonBallast.laneIndex = laneIndex;
  cannonBallast.targetPosition = cannonBallast.positions[laneIndex];
  cannonBallast.isMoving = true;
  cannonBallast.feedbackTimer = 0;
  if (isTutorialLevel() && tutorialStep === 1) tutorialShiftStarted = true;
  message.textContent = `Cannonball ballast shifting to ${cannonBallast.labels[laneIndex]}.`;
  controlHelp.textContent = `Ballast shifting to ${cannonBallast.labels[laneIndex]}; watch the platform angle and balance indicator.`;
}

function shiftAuxiliaryBallast(laneIndex) {
  if (
    state === "paused"
    || !isEngineRoomLevel()
    || laneIndex < 0
    || laneIndex >= auxiliaryBallast.positions.length
  ) return;
  playMechanismClick();
  playBallastSlide();
  auxiliaryBallast.laneIndex = laneIndex;
  auxiliaryBallast.targetPosition = auxiliaryBallast.positions[laneIndex];
  auxiliaryBallast.isMoving = true;
  message.textContent = `Auxiliary ballast shifting to ${auxiliaryBallast.labels[laneIndex]}.`;
  controlHelp.textContent = `Auxiliary ballast moving to ${auxiliaryBallast.labels[laneIndex]}; watch the auxiliary platform status.`;
}

function cycleCannonBallast(direction) {
  const laneIndex = (cannonBallast.laneIndex + direction + cannonBallast.positions.length)
    % cannonBallast.positions.length;
  shiftCannonBallast(laneIndex);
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
    if (particle.bubble) {
      const diameter = particle.size * (4.7 + Math.sin(time * 1.8 + particle.phase) * 0.3);
      context.drawImage(bubbleSprite, x - diameter / 2, y - diameter / 2, diameter, diameter);
    } else {
      context.fillStyle = particle.size === 2 ? "#e4d59e" : "#e6c77e";
      context.fillRect(Math.round(x), Math.round(y), particle.size, particle.size);
      if (particle.size > 3 && Math.sin(time * 2 + particle.phase) > 0.8) {
        context.fillRect(Math.round(x) - 2, Math.round(y) + 1, particle.size + 4, 1);
        context.fillRect(Math.round(x) + 1, Math.round(y) - 2, 1, particle.size + 4);
      }
    }
  }
  context.restore();
}

function createBubbleSprite() {
  const sprite = document.createElement("canvas");
  sprite.width = 32;
  sprite.height = 32;
  const spriteContext = sprite.getContext("2d");
  const bubble = spriteContext.createRadialGradient(11, 9, 2, 16, 16, 15);
  bubble.addColorStop(0, "rgba(201, 239, 230, 0.32)");
  bubble.addColorStop(1, "rgba(98, 182, 183, 0.05)");
  spriteContext.fillStyle = bubble;
  spriteContext.beginPath();
  spriteContext.arc(16, 16, 13, 0, Math.PI * 2);
  spriteContext.fill();
  spriteContext.strokeStyle = "rgba(190, 235, 225, 0.9)";
  spriteContext.lineWidth = 2;
  spriteContext.stroke();
  spriteContext.fillStyle = "rgba(228, 249, 235, 0.9)";
  spriteContext.fillRect(10, 8, 4, 3);
  spriteContext.fillRect(9, 12, 2, 2);
  return sprite;
}

function createGearSprite(size, teeth) {
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const spriteContext = sprite.getContext("2d");
  const center = size / 2;
  const rootRadius = size * 0.34;
  const toothRadius = size * 0.46;
  const vertices = [];

  for (let tooth = 0; tooth < teeth; tooth += 1) {
    const baseAngle = (tooth / teeth) * Math.PI * 2 - Math.PI / 2;
    for (const [offset, radius] of [
      [0, rootRadius],
      [0.18, rootRadius],
      [0.22, toothRadius],
      [0.48, toothRadius],
      [0.52, rootRadius],
      [0.82, rootRadius],
    ]) {
      const angle = baseAngle + (offset / teeth) * Math.PI * 2;
      vertices.push([center + Math.cos(angle) * radius, center + Math.sin(angle) * radius]);
    }
  }

  const metal = spriteContext.createLinearGradient(0, 0, size, size);
  metal.addColorStop(0, "#e1c47b");
  metal.addColorStop(0.48, "#72817c");
  metal.addColorStop(1, "#394743");
  spriteContext.fillStyle = metal;
  spriteContext.strokeStyle = "#26312e";
  spriteContext.lineWidth = size * 0.035;
  spriteContext.beginPath();
  vertices.forEach(([x, y], index) => {
    if (index === 0) spriteContext.moveTo(x, y);
    else spriteContext.lineTo(x, y);
  });
  spriteContext.closePath();
  spriteContext.fill();
  spriteContext.stroke();

  spriteContext.fillStyle = "#2b3936";
  spriteContext.strokeStyle = "#d1ad61";
  spriteContext.lineWidth = size * 0.045;
  spriteContext.beginPath();
  spriteContext.arc(center, center, size * 0.22, 0, Math.PI * 2);
  spriteContext.fill();
  spriteContext.stroke();
  spriteContext.fillStyle = "#d5b568";
  spriteContext.beginPath();
  spriteContext.arc(center, center, size * 0.075, 0, Math.PI * 2);
  spriteContext.fill();

  for (let rivet = 0; rivet < teeth; rivet += 1) {
    const angle = (rivet / teeth) * Math.PI * 2;
    const rivetRadius = size * 0.29;
    spriteContext.fillStyle = "#d7bd7d";
    spriteContext.fillRect(
      center + Math.cos(angle) * rivetRadius - size * 0.018,
      center + Math.sin(angle) * rivetRadius - size * 0.018,
      size * 0.036,
      size * 0.036,
    );
  }
  spriteContext.fillStyle = "#fff0a3";
  spriteContext.strokeStyle = "#493923";
  spriteContext.lineWidth = size * 0.018;
  spriteContext.beginPath();
  spriteContext.moveTo(center, center - size * 0.4);
  spriteContext.lineTo(center - size * 0.055, center - size * 0.29);
  spriteContext.lineTo(center + size * 0.055, center - size * 0.29);
  spriteContext.closePath();
  spriteContext.fill();
  spriteContext.stroke();
  return sprite;
}

function drawMetalGear(gear, time = 0) {
  context.save();
  context.translate(gear.x, gear.y);
  context.rotate(gear.angle ?? gear.step * Math.PI / 2);
  if (gear.targetStep !== undefined && gearTrain.activeTimer > 0) {
    context.shadowColor = "#f4ce77";
    context.shadowBlur = 9 + (Math.sin(time * 9 + gear.x) + 1) * 2.5;
  }
  context.drawImage(gear.sprite, -gear.radius, -gear.radius, gear.radius * 2, gear.radius * 2);
  context.restore();
}

function drawRatioBadge(x, y, ratioLabel, active) {
  context.shadowBlur = 0;
  context.font = "700 8px 'DM Sans', sans-serif";
  context.textAlign = "center";
  context.fillStyle = active ? "rgba(36, 36, 27, 0.96)" : "rgba(13, 26, 28, 0.9)";
  context.beginPath();
  context.roundRect(x - 21, y - 7, 42, 13, 4);
  context.fill();
  context.fillStyle = active ? "#fff0a5" : "#dfc98f";
  context.fillText(`${ratioLabel} ↺`, x, y + 2);
}

function drawGearConnections() {
  if (isTutorialLevel()) return;
  const trainIsActive = gearTrain.activeTimer > 0;
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";

  for (const coupling of ringGearCouplings) {
    const ring = gimbalRings[coupling.ringIndex];
    const gear = puzzleGears[coupling.gearIndex];
    const anchorX = gimbalCenter.x + Math.cos(coupling.anchorAngle) * ring.radiusX;
    const anchorY = gimbalCenter.y + Math.sin(coupling.anchorAngle) * ring.radiusY;
    const gearX = gear.x + (anchorX < gear.x ? -gear.radius * 0.78 : gear.radius * 0.78);
    const controlX = (anchorX + gearX) / 2;
    const isActive = trainIsActive && gearTrain.activeRingIndex === coupling.ringIndex;
    const isSelected = selectedRingIndex === coupling.ringIndex;
    context.strokeStyle = isActive ? "#fff0a5" : isSelected ? "#e5bd68" : "rgba(211, 186, 128, 0.62)";
    context.lineWidth = isActive ? 4 : isSelected ? 3 : 2.5;
    context.shadowColor = isActive ? "#f5d477" : isSelected ? "#c9a751" : "transparent";
    context.shadowBlur = isActive ? 14 : isSelected ? 5 : 0;
    context.beginPath();
    context.moveTo(anchorX, anchorY);
    context.quadraticCurveTo(controlX, Math.min(anchorY, gear.y) - 13, gearX, gear.y);
    context.stroke();

    drawRatioBadge(coupling.labelX, coupling.labelY, coupling.ratioLabel, isActive || isSelected);
  }

  for (let index = 0; index < puzzleGears.length - 1; index += 1) {
    const first = puzzleGears[index];
    const second = puzzleGears[index + 1];
    const startX = first.x + first.radius * 0.78;
    const endX = second.x - second.radius * 0.78;
    const isActive = trainIsActive;
    context.strokeStyle = isActive ? "#fff0a5" : "rgba(211, 186, 128, 0.52)";
    context.lineWidth = isActive ? 4 : 2.5;
    context.shadowColor = isActive ? "#edc66e" : "transparent";
    context.shadowBlur = isActive ? 10 : 0;
    context.beginPath();
    context.moveTo(startX, first.y);
    if (endX - startX > 80) {
      context.lineTo(startX + 18, first.y);
      context.bezierCurveTo(startX + 48, first.y - 23, endX - 48, second.y - 23, endX - 18, second.y);
    }
    context.lineTo(endX, second.y);
    context.stroke();
    const ratioDivisor = getGreatestCommonDivisor(first.teeth, second.teeth);
    const ratioLabel = `${first.teeth / ratioDivisor}:${second.teeth / ratioDivisor}`;
    const labelY = endX - startX > 80 ? Math.min(first.y, second.y) - 20 : Math.max(first.y, second.y) + 43;
    drawRatioBadge((first.x + second.x) / 2, labelY, ratioLabel, isActive);
  }
  context.restore();
}

function getGreatestCommonDivisor(first, second) {
  let a = first;
  let b = second;
  while (b !== 0) {
    const remainder = a % b;
    a = b;
    b = remainder;
  }
  return a;
}

function updateGimbal(delta) {
  const ringSpins = gimbalRings.map((ring) => ring.angularVelocity);
  const precessionResponse = 1 - Math.exp(-delta * 4);
  // Neighboring spin creates a damped visual precession without simulating full 3D torque.
  gimbalRings.forEach((ring, index) => {
    if (isTutorialLevel() && index > 0) {
      ring.angularVelocity = 0;
      ring.precessionVelocity = 0;
      return;
    }
    const nextSpin = ringSpins[(index + 1) % gimbalRings.length];
    const previousSpin = ringSpins[(index + gimbalRings.length - 1) % gimbalRings.length];
    const precessionTarget = (nextSpin - previousSpin) * gimbalPhysics.precessionCoupling;
    ring.precessionVelocity += (precessionTarget - ring.precessionVelocity) * precessionResponse;
    ring.precessionVelocity = Math.max(
      -gimbalPhysics.maximumPrecessionSpeed,
      Math.min(gimbalPhysics.maximumPrecessionSpeed, ring.precessionVelocity),
    );
    ring.angularVelocity *= Math.exp(-ring.friction * delta);
    if (isTutorialLevel() && index === 0 && tutorialStep === 3 && tutorialCountered) {
      ring.angularVelocity += getAngleDifference(0, ring.angle) * 2 * delta;
    }
    ring.angle += (ring.angularVelocity + ring.precessionVelocity) * delta;
  });
  updateGearTrain(delta);

  const targetX = gimbalCenter.x + Math.sin(gimbalRings[0].angle) * 11
    + (isTutorialLevel() ? 0 : Math.sin(gimbalRings[1].angle) * 7);
  const targetY = gimbalCenter.y + Math.cos(gimbalRings[0].angle) * (isTutorialLevel() ? 8 : 0)
    + (isTutorialLevel()
      ? 0
      : Math.cos(gimbalRings[1].angle) * 9 + Math.cos(gimbalRings[2].angle) * 6);
  const ballastResponse = 1 - Math.exp(-delta * 7);
  gimbalBall.x += (targetX - gimbalBall.x) * ballastResponse;
  gimbalBall.y += (targetY - gimbalBall.y) * ballastResponse;
}

function updateGearTrain(delta) {
  gearTrain.activeTimer = Math.max(0, gearTrain.activeTimer - delta);
  let masterDelta = 0;
  const activeCouplings = isTutorialLevel() ? ringGearCouplings.slice(0, 1) : ringGearCouplings;
  for (const coupling of activeCouplings) {
    const ring = gimbalRings[coupling.ringIndex];
    const ringDelta = ring.angle - coupling.lastRingAngle;
    coupling.lastRingAngle = ring.angle;
    if (Math.abs(ringDelta) < 0.00001) continue;

    const sourceGear = puzzleGears[coupling.gearIndex];
    const sourceDirection = coupling.gearIndex % 2 === 0 ? 1 : -1;
    masterDelta += ringDelta
      * coupling.ratio
      * coupling.direction
      * sourceDirection
      * sourceGear.teeth
      / puzzleGears[0].teeth;
    gearTrain.activeTimer = 0.55;
    gearTrain.activeRingIndex = coupling.ringIndex;
    gearTrain.activeGearIndex = -1;
  }
  if (Math.abs(masterDelta) > 0.00001) applyGearTrainDelta(masterDelta);
  syncGearAudio();
}

function applyGearTrainDelta(masterDelta) {
  const wasSolved = puzzleSolved;
  gearTrain.angle += masterDelta;
  const relativeAngle = gearTrain.angle - gearTrain.referenceAngle;
  puzzleGears.forEach((gear, index) => {
    const meshDirection = index % 2 === 0 ? 1 : -1;
    gear.angle = gearTrain.referenceGearAngles[index]
      + meshDirection * relativeAngle * puzzleGears[0].teeth / gear.teeth;
    const quarterTurns = Math.round(gear.angle / gearStepAngle);
    gear.step = ((quarterTurns % 4) + 4) % 4;
  });

  const aligned = updatePuzzleDisplay();
  puzzleSolved = aligned === puzzleGears.length;
  if (puzzleSolved && !wasSolved) {
    playPuzzleCompletion();
    statusLabel.textContent = isEngineRoomLevel() ? "ENGINE GEARS ALIGNED" : "GYROSCOPE ALIGNED";
    message.textContent = "All four gear markers align. The gyroscope hums to life!";
  } else if (wasSolved && !puzzleSolved) {
    statusLabel.textContent = `UNDER WAY · ${levels[selectedLevelId].status}`;
    message.textContent = "The gear train slipped out of alignment. Bring every marker back to zero.";
  }
}

function rotateGearTrainFromGear(gearIndex, direction = 1) {
  const gear = puzzleGears[gearIndex];
  const meshDirection = gearIndex % 2 === 0 ? 1 : -1;
  const masterDelta = gearStepAngle * meshDirection * gear.teeth * direction / puzzleGears[0].teeth;
  gearTrain.activeTimer = 0.8;
  gearTrain.activeRingIndex = -1;
  gearTrain.activeGearIndex = gearIndex;
  applyGearTrainDelta(masterDelta);
}

function updateCannonBallast(delta) {
  cannonBallast.feedbackTimer = Math.max(0, cannonBallast.feedbackTimer - delta);
  if (!cannonBallast.isMoving) return;
  const tutorialMotion = isTutorialLevel() && state === "playing";
  const spring = tutorialMotion ? 4.8 : 16;
  const damping = tutorialMotion ? 5.5 : 10;
  const maximumSpeed = tutorialMotion ? 34 : 150;
  const acceleration = (
    (cannonBallast.targetPosition - cannonBallast.position) * spring
    - cannonBallast.velocity * damping
  ) / cannonBallast.mass;
  cannonBallast.velocity = Math.max(
    -maximumSpeed,
    Math.min(maximumSpeed, cannonBallast.velocity + acceleration * delta),
  );
  cannonBallast.position += cannonBallast.velocity * delta;

  if (
    Math.abs(cannonBallast.targetPosition - cannonBallast.position) < 0.6
    && Math.abs(cannonBallast.velocity) < 5
  ) {
    cannonBallast.position = cannonBallast.targetPosition;
    cannonBallast.velocity = 0;
    cannonBallast.isMoving = false;
    cannonBallast.feedbackTimer = 3;
    playBallastSettle();
    message.textContent = `Cannonball ballast settled at ${cannonBallast.labels[cannonBallast.laneIndex]}.`;
  }
}

function updateAuxiliaryBallast(delta) {
  if (!isEngineRoomLevel() || !auxiliaryBallast.isMoving) return;
  const acceleration = (
    (auxiliaryBallast.targetPosition - auxiliaryBallast.position) * 13
    - auxiliaryBallast.velocity * 9
  ) / 1.6;
  auxiliaryBallast.velocity = Math.max(
    -120,
    Math.min(120, auxiliaryBallast.velocity + acceleration * delta),
  );
  auxiliaryBallast.position += auxiliaryBallast.velocity * delta;
  if (
    Math.abs(auxiliaryBallast.targetPosition - auxiliaryBallast.position) < 0.6
    && Math.abs(auxiliaryBallast.velocity) < 5
  ) {
    auxiliaryBallast.position = auxiliaryBallast.targetPosition;
    auxiliaryBallast.velocity = 0;
    auxiliaryBallast.isMoving = false;
    playBallastSettle();
  }
}

function updateTiltingPlatform(delta) {
  const ringMomentum = gimbalRings.reduce(
    (momentum, ring, index) => (
      isTutorialLevel() && index > 0
        ? momentum
        : momentum + ring.angularVelocity * [0.55, 0.3, 0.15][index]
    ),
    0,
  );
  const ballastOffset = gimbalBall.x - gimbalCenter.x;
  const ballastTorque = isTutorialLevel() ? 0.0016 : 0.0034;
  tiltPlatform.targetAngle = Math.max(
    -tiltPlatform.limit,
    Math.min(
      tiltPlatform.limit,
      ballastOffset * 0.024 + ringMomentum * 0.08 + cannonBallast.position * ballastTorque,
    ),
  );

  const restoringStrength = 12;
  const damping = 6;
  const acceleration = (
    (tiltPlatform.targetAngle - tiltPlatform.angle) * restoringStrength
    - tiltPlatform.angularVelocity * damping
  ) / tiltPlatform.inertia;
  tiltPlatform.angularVelocity = Math.max(
    -2,
    Math.min(2, tiltPlatform.angularVelocity + acceleration * delta),
  );

  const nextAngle = tiltPlatform.angle + tiltPlatform.angularVelocity * delta;
  if (Math.abs(nextAngle) >= tiltPlatform.limit) {
    tiltPlatform.angle = Math.sign(nextAngle) * tiltPlatform.limit;
    if (Math.sign(tiltPlatform.angularVelocity) === Math.sign(nextAngle)) {
      tiltPlatform.angularVelocity = 0;
    }
  } else {
    tiltPlatform.angle = nextAngle;
  }

  const absoluteAngle = Math.abs(tiltPlatform.angle);
  const balance = absoluteAngle < 0.08 ? "stable" : absoluteAngle < 0.25 ? "tilted" : "dangerous";
  updatePlatformIndicator(balance);
  updateAuxiliaryPlatform(delta);
}

function updateAuxiliaryPlatform(delta) {
  if (!isEngineRoomLevel()) return;
  const ringInfluence = gimbalRings[1].angularVelocity * 0.45
    - gimbalRings[2].angularVelocity * 0.25;
  auxiliaryPlatform.targetAngle = Math.max(
    -auxiliaryPlatform.limit,
    Math.min(
      auxiliaryPlatform.limit,
      auxiliaryBallast.position * 0.0032 + ringInfluence * 0.07,
    ),
  );
  const acceleration = (
    (auxiliaryPlatform.targetAngle - auxiliaryPlatform.angle) * 11
    - auxiliaryPlatform.angularVelocity * 5.8
  ) / auxiliaryPlatform.inertia;
  auxiliaryPlatform.angularVelocity = Math.max(
    -1.8,
    Math.min(1.8, auxiliaryPlatform.angularVelocity + acceleration * delta),
  );
  const nextAngle = auxiliaryPlatform.angle + auxiliaryPlatform.angularVelocity * delta;
  if (Math.abs(nextAngle) >= auxiliaryPlatform.limit) {
    auxiliaryPlatform.angle = Math.sign(nextAngle) * auxiliaryPlatform.limit;
    if (Math.sign(auxiliaryPlatform.angularVelocity) === Math.sign(nextAngle)) {
      auxiliaryPlatform.angularVelocity = 0;
    }
  } else {
    auxiliaryPlatform.angle = nextAngle;
  }
  const absoluteAngle = Math.abs(auxiliaryPlatform.angle);
  auxiliaryPlatform.status = absoluteAngle < 0.08
    ? "stable"
    : absoluteAngle < 0.25
      ? "tilted"
      : "dangerous";
}

function updateEngineRoomDynamics(delta) {
  if (!isEngineRoomLevel()) return;
  engineJoltFlash = Math.max(0, engineJoltFlash - delta);
  if (state !== "playing") return;
  engineJoltTimer -= delta;
  if (engineJoltTimer <= 0) triggerEngineRoomJolt();
}

function triggerEngineRoomJolt() {
  engineJoltDirection = engineJoltIndex % 2 === 0 ? 1 : -1;
  engineJoltIndex += 1;
  engineJoltTimer = engineJoltInterval;
  engineJoltFlash = 0.9;

  const ringImpulses = [0.7, -0.5, 0.3];
  gimbalRings.forEach((ring, index) => {
    ring.angularVelocity = Math.max(
      -gimbalPhysics.maximumAngularSpeed,
      Math.min(
        gimbalPhysics.maximumAngularSpeed,
        ring.angularVelocity + ringImpulses[index] * engineJoltDirection,
      ),
    );
  });
  tiltPlatform.angularVelocity += engineJoltDirection * 0.75;
  auxiliaryPlatform.angularVelocity -= engineJoltDirection * 0.72;

  cannonBallast.velocity = Math.max(-150, Math.min(150, cannonBallast.velocity + engineJoltDirection * 48));
  cannonBallast.isMoving = true;
  cannonBallast.feedbackTimer = 0;
  auxiliaryBallast.velocity = Math.max(
    -120,
    Math.min(120, auxiliaryBallast.velocity - engineJoltDirection * 40),
  );
  auxiliaryBallast.isMoving = true;
  playBallastSlide();
  rotateGearTrainFromGear(0, engineJoltDirection);

  const direction = engineJoltDirection > 0 ? "STARBOARD" : "PORT";
  const outerAndInnerTurn = engineJoltDirection > 0 ? "counterclockwise ↺" : "clockwise ↻";
  const middleTurn = engineJoltDirection > 0 ? "clockwise ↻" : "counterclockwise ↺";
  const gearRecoveryTurn = engineJoltDirection > 0 ? "counterclockwise ↺" : "clockwise ↻";
  message.textContent = `Hull jolt to ${direction}! Gear 1 kicks the connected train one notch. Counter-rotate Outer/Inner ${outerAndInnerTurn}, Middle ${middleTurn}, then use the live gear count to realign the train and recenter both weights.`;
  controlHelp.textContent = `Jolt to ${direction}: counter-rotate Outer/Inner ${outerAndInnerTurn} and Middle ${middleTurn}. Gear 1 ${gearRecoveryTurn} reverses the kick; use the live count to correct any linked ring motion.`;
}

function updateEngineRoomObjectives(delta) {
  if (!isEngineRoomLevel()) return;
  const alignedGears = puzzleGears.filter((gear) => gear.step === gear.targetStep).length;
  const primaryCentered = cannonBallast.laneIndex === 1 && !cannonBallast.isMoving;
  const auxiliaryCentered = auxiliaryBallast.laneIndex === 1 && !auxiliaryBallast.isMoving;
  const primaryStable = tiltPlatform.status === "stable" && primaryCentered;
  const auxiliaryStable = auxiliaryPlatform.status === "stable" && auxiliaryCentered;
  const readyToHold = state === "playing"
    && alignedGears === puzzleGears.length
    && primaryStable
    && auxiliaryStable;
  engineRoomStableTimer = readyToHold ? engineRoomStableTimer + delta : 0;
  const wasComplete = engineRoomComplete;
  engineRoomComplete = engineRoomStableTimer >= 1.5;
  engineRoomProgress.textContent = engineRoomComplete
    ? "ENGINE STABLE"
    : `GEARS ${alignedGears} / ${puzzleGears.length}`;
  engineGearStatus.textContent = `${alignedGears} / ${puzzleGears.length} ALIGNED`;
  const primaryBallastNote = cannonBallast.isMoving
    ? "WEIGHT SLIDING"
    : primaryCentered
      ? ""
      : "CENTER WEIGHT";
  const auxiliaryBallastNote = auxiliaryBallast.isMoving
    ? "WEIGHT SLIDING"
    : auxiliaryCentered
      ? ""
      : "CENTER WEIGHT";
  enginePrimaryStatus.textContent = primaryStable
    ? "STABLE · CENTERED"
    : `${tiltPlatform.status.toUpperCase()}${primaryBallastNote ? ` · ${primaryBallastNote}` : ""}`;
  engineAuxiliaryStatus.textContent = auxiliaryStable
    ? "STABLE · CENTERED"
    : `${auxiliaryPlatform.status.toUpperCase()}${auxiliaryBallastNote ? ` · ${auxiliaryBallastNote}` : ""}`;
  enginePrimaryStatus.classList.toggle("is-stable", primaryStable);
  engineAuxiliaryStatus.classList.toggle("is-stable", auxiliaryStable);

  for (const button of engineBallastControls.querySelectorAll("[data-engine-ballast]")) {
    const selected = Number(button.dataset.engineBallast) === auxiliaryBallast.laneIndex;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
  const nextJoltDirection = engineJoltIndex % 2 === 0 ? "STARBOARD" : "PORT";
  const joltLabel = state === "playing" && engineJoltTimer <= 3
    ? `JOLT ${nextJoltDirection} IN ${Math.max(1, Math.ceil(engineJoltTimer))}S`
    : `NEXT ${nextJoltDirection} JOLT · ${Math.ceil(engineJoltTimer)}S`;
  if (engineJoltStatus.textContent !== joltLabel) engineJoltStatus.textContent = joltLabel;
  engineJoltStatus.classList.toggle(
    "is-warning",
    state === "playing" && engineJoltTimer <= 3,
  );

  if (engineRoomComplete) {
    engineRoomInstruction.textContent = "Engine room stabilized! All four gears align and both centered platforms have held steady.";
    statusLabel.textContent = "ENGINE ROOM STABLE";
    if (!wasComplete) message.textContent = "Both platforms are balanced and the linked gear train is aligned. The engine is stable!";
  } else if (state !== "playing") {
    engineRoomInstruction.textContent = "Begin the voyage to engage both platforms. Then align all four gears and center both ballast weights.";
    statusLabel.textContent = `ENGINE ROOM · ${alignedGears}/4 GEARS`;
  } else if (alignedGears < puzzleGears.length) {
    engineRoomInstruction.textContent = `Align all four gear markers at 0° (${alignedGears} of 4 aligned). Then center both ballast weights.`;
    statusLabel.textContent = `ENGINE ROOM · ${alignedGears}/4 GEARS`;
  } else if (!primaryCentered || !auxiliaryCentered) {
    engineRoomInstruction.textContent = "The gear train is aligned. Center both ballast weights, then let both platforms settle.";
    statusLabel.textContent = "ENGINE ROOM · CENTER BOTH BALLASTS";
  } else if (!primaryStable || !auxiliaryStable) {
    engineRoomInstruction.textContent = "Both weights are centered. Let ring motion settle until both platform badges read STABLE.";
    statusLabel.textContent = "ENGINE ROOM · SETTLING";
  } else {
    const remaining = Math.max(0, 1.5 - engineRoomStableTimer);
    engineRoomInstruction.textContent = `Both platforms are stable. Hold steady for ${remaining.toFixed(1)} seconds to secure the engine.`;
    statusLabel.textContent = "ENGINE ROOM · HOLDING STABLE";
  }
  if (engineRoomComplete && !wasComplete) finishLevel(true, "stability");
}

function updateStageOutcome(delta) {
  if (state !== "playing") return;
  const level = levels[selectedLevelId];
  levelElapsedTime = Math.min(level.timeLimit, levelElapsedTime + delta);
  const criticallyUnstable = tiltPlatform.status === "dangerous"
    || (isEngineRoomLevel() && auxiliaryPlatform.status === "dangerous");
  criticalUnstableTimer = criticallyUnstable ? criticalUnstableTimer + delta : 0;
  if (criticalUnstableTimer >= criticalFailureDuration) {
    finishLevel(false, "critical");
    return;
  }
  if (levelElapsedTime >= level.timeLimit) {
    finishLevel(false, "timeout");
    return;
  }
  if (selectedLevelId === "abyss") {
    const platformReady = tiltPlatform.status === "stable"
      && cannonBallast.laneIndex === 1
      && !cannonBallast.isMoving;
    abyssStableTimer = puzzleSolved && platformReady ? abyssStableTimer + delta : 0;
    if (abyssStableTimer >= level.stableDuration) finishLevel(true, "stability");
  }
}

function updatePlatformIndicator(balance) {
  const changed = tiltPlatform.status !== balance;
  tiltPlatform.status = balance;
  if (balanceBadge.dataset.balance !== balance) balanceBadge.dataset.balance = balance;
  setHudText(platformStatusLabel, balance.toUpperCase());
  if (changed) playPlatformCreak(balance);
  if (
    changed
    && !puzzleSolved
    && !(isTutorialLevel() && tutorialStep === 4)
    && !cannonBallast.isMoving
    && cannonBallast.feedbackTimer === 0
  ) {
    if (balance === "stable") message.textContent = "The wooden platform is stable; the ballast is centered.";
    else if (balance === "tilted") message.textContent = "The platform is tilted. Let the ballast settle or counter-rotate a ring.";
    else message.textContent = "Danger: the platform is unbalanced and nearing its tilt limit!";
  }
  const degrees = Math.round(tiltPlatform.angle * 180 / Math.PI);
  const angleLabel = `${degrees > 0 ? "+" : ""}${degrees}° / ±24°`;
  setHudText(platformAngleLabel, angleLabel);
}

function setHudText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

function updateHud() {
  const remainingSeconds = Math.max(0, Math.ceil(levels[selectedLevelId].timeLimit - levelElapsedTime));
  const timerText = `${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(remainingSeconds % 60).padStart(2, "0")}`;
  setHudText(hudTimer, timerText);

  setHudText(levelHudName, levels[selectedLevelId].name);
  const primaryStability = Math.max(
    0,
    Math.min(100, (1 - Math.abs(tiltPlatform.angle) / tiltPlatform.limit) * 100),
  );
  const auxiliaryStability = isEngineRoomLevel()
    ? Math.max(0, Math.min(100, (1 - Math.abs(auxiliaryPlatform.angle) / auxiliaryPlatform.limit) * 100))
    : primaryStability;
  const stability = Math.round((primaryStability + auxiliaryStability) / 2);
  setHudText(hudStabilityValue, `${stability}%`);
  const stabilityValue = String(stability);
  if (hudStabilityMeter.getAttribute("aria-valuenow") !== stabilityValue) {
    hudStabilityMeter.setAttribute("aria-valuenow", stabilityValue);
  }
  const stabilityText = isEngineRoomLevel()
    ? `${stability}% average stability; primary ${Math.round(primaryStability)}%, auxiliary ${Math.round(auxiliaryStability)}%`
    : `${stability}% platform stability`;
  if (hudStabilityMeter.getAttribute("aria-valuetext") !== stabilityText) {
    hudStabilityMeter.setAttribute("aria-valuetext", stabilityText);
  }
  const stabilityWidth = `${stability}%`;
  if (hudStabilityFill.style.width !== stabilityWidth) hudStabilityFill.style.width = stabilityWidth;
  const showAuxiliaryStatus = !isEngineRoomLevel();
  if (hudAuxiliaryStatus.hidden !== showAuxiliaryStatus) hudAuxiliaryStatus.hidden = showAuxiliaryStatus;
  if (isEngineRoomLevel()) {
    setHudText(hudAuxiliaryStatus, `AUX ${auxiliaryPlatform.status.toUpperCase()}`);
  }

  if (isTutorialLevel()) {
    setHudText(objectiveHudText, [
      "Begin the lesson and observe the ballast",
      "Observe the cannonball ballast drift",
      "Center the cannonball ballast",
      "Align the gyroscope and hold STABLE for 3s",
      "Lesson complete · platform stabilized",
    ][tutorialStep]);
    setHudText(hudGyroscopeStatus, tutorialStep === 4 || isTutorialGyroscopeAligned()
      ? "ALIGNED"
      : tutorialStep === 3 && tutorialCountered
        ? "ALIGNING"
        : tutorialStep === 3
          ? "COUNTER-TURN"
          : "WAITING");
  } else {
    const alignedGears = puzzleGears.filter((gear) => gear.step === gear.targetStep).length;
    if (isEngineRoomLevel()) {
      const primaryCentered = cannonBallast.laneIndex === 1 && !cannonBallast.isMoving;
      const auxiliaryCentered = auxiliaryBallast.laneIndex === 1 && !auxiliaryBallast.isMoving;
      setHudText(objectiveHudText, engineRoomComplete
        ? "Engine stabilized · both platforms secured"
        : alignedGears < puzzleGears.length
          ? `Align all four gear markers · ${alignedGears}/4`
          : !primaryCentered || !auxiliaryCentered
            ? "Center both ballast weights"
            : "Hold both platforms STABLE for 1.5s");
    } else if (puzzleSolved) {
      setHudText(objectiveHudText, cannonBallast.laneIndex === 1 && !cannonBallast.isMoving
        ? `Hold platform STABLE for ${levels[selectedLevelId].stableDuration}s`
        : "Center the cannonball ballast");
    } else {
      setHudText(objectiveHudText, `Align all four gear markers · ${alignedGears}/4`);
    }
    setHudText(hudGyroscopeStatus, puzzleSolved
      ? "ALIGNED"
      : `${alignedGears}/4 MARKERS`);
  }

  const shortBallastPosition = (ballast) => {
    const position = ballast.labels[ballast.laneIndex] === "STARBOARD"
      ? "STBD"
      : ballast.labels[ballast.laneIndex];
    return `${ballast.isMoving ? "→" : ""}${position}`;
  };
  if (isEngineRoomLevel()) {
    setHudText(hudBallastStatus, `P ${shortBallastPosition(cannonBallast)} · A ${shortBallastPosition(auxiliaryBallast)}`);
    const ballastTitle = `Primary: ${cannonBallast.isMoving ? "moving to " : ""}${cannonBallast.labels[cannonBallast.laneIndex]}; auxiliary: ${auxiliaryBallast.isMoving ? "moving to " : ""}${auxiliaryBallast.labels[auxiliaryBallast.laneIndex]}`;
    if (hudBallastStatus.title !== ballastTitle) hudBallastStatus.title = ballastTitle;
  } else {
    setHudText(hudBallastStatus, shortBallastPosition(cannonBallast));
    const ballastTitle = `${cannonBallast.isMoving ? "Moving to " : ""}${cannonBallast.labels[cannonBallast.laneIndex]}`;
    if (hudBallastStatus.title !== ballastTitle) hudBallastStatus.title = ballastTitle;
  }

  const paused = state === "paused";
  setHudText(pauseLabel, paused ? "Resume" : "Pause");
  setHudText(pauseIcon, paused ? "▶" : "Ⅱ");
  const pauseAriaLabel = paused ? "Resume voyage" : "Pause voyage";
  if (pauseButton.getAttribute("aria-label") !== pauseAriaLabel) {
    pauseButton.setAttribute("aria-label", pauseAriaLabel);
  }
  const pausePressed = String(paused);
  if (pauseButton.getAttribute("aria-pressed") !== pausePressed) {
    pauseButton.setAttribute("aria-pressed", pausePressed);
  }
  const pauseDisabled = state !== "playing" && !paused;
  if (pauseButton.disabled !== pauseDisabled) pauseButton.disabled = pauseDisabled;
  const overlayHidden = !paused;
  if (pauseOverlay.hidden !== overlayHidden) pauseOverlay.hidden = overlayHidden;
}

function drawGimbalRing(ring, index, time) {
  context.save();
  context.translate(gimbalCenter.x, gimbalCenter.y);
  context.rotate(ring.angle);
  context.shadowColor = index === selectedRingIndex ? "#f5d477" : "transparent";
  context.shadowBlur = index === selectedRingIndex ? 2 + (Math.sin(time * 2.8) + 1) * 1.5 : 0;
  context.lineCap = "round";
  context.strokeStyle = "#26332f";
  context.lineWidth = 17;
  context.beginPath();
  context.ellipse(0, 0, ring.radiusX, ring.radiusY, 0, 0, Math.PI * 2);
  context.stroke();

  const metal = context.createLinearGradient(-ring.radiusX, -ring.radiusY, ring.radiusX, ring.radiusY);
  metal.addColorStop(0, index === selectedRingIndex ? "#f0d17b" : "#b9a36a");
  metal.addColorStop(0.48, "#687a72");
  metal.addColorStop(1, "#3d504c");
  context.strokeStyle = metal;
  context.lineWidth = 10;
  context.beginPath();
  context.ellipse(0, 0, ring.radiusX, ring.radiusY, 0, 0, Math.PI * 2);
  context.stroke();

  context.strokeStyle = index === selectedRingIndex ? "rgba(255, 238, 164, 0.9)" : "rgba(202, 220, 193, 0.62)";
  context.lineWidth = 2;
  context.beginPath();
  context.ellipse(0, 0, ring.radiusX - 7, ring.radiusY - 7, 0, -0.75, 0.75);
  context.stroke();

  for (let bolt = 0; bolt < 12; bolt += 1) {
    const angle = (bolt / 12) * Math.PI * 2;
    const boltX = Math.cos(angle) * ring.radiusX;
    const boltY = Math.sin(angle) * ring.radiusY;
    context.fillStyle = "#d9c17b";
    context.strokeStyle = "#29332f";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(boltX, boltY, 3.2, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  context.restore();
}

function drawBallastWeight() {
  const ball = context.createRadialGradient(
    gimbalBall.x - 7,
    gimbalBall.y - 9,
    2,
    gimbalBall.x,
    gimbalBall.y,
    26,
  );
  ball.addColorStop(0, "#e9d596");
  ball.addColorStop(0.3, "#9d8754");
  ball.addColorStop(1, "#34413d");
  context.fillStyle = "#25312e";
  context.beginPath();
  context.arc(gimbalBall.x, gimbalBall.y, 27, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = ball;
  context.beginPath();
  context.arc(gimbalBall.x, gimbalBall.y, 22, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#e3c673";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(gimbalBall.x, gimbalBall.y, 14, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = "rgba(246, 232, 183, 0.8)";
  context.fillRect(gimbalBall.x - 8, gimbalBall.y - 10, 5, 3);
}

function drawTiltingPlatform() {
  context.save();
  context.translate(gimbalCenter.x, tiltPlatform.pivotY);
  context.rotate(tiltPlatform.angle);
  context.fillStyle = "rgba(12, 19, 19, 0.5)";
  context.beginPath();
  context.ellipse(0, 20, 128, 15, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#34251d";
  context.strokeStyle = "#211b18";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(-117, -14);
  context.lineTo(117, -14);
  context.lineTo(104, 20);
  context.lineTo(-104, 20);
  context.closePath();
  context.fill();
  context.stroke();

  const wood = context.createLinearGradient(0, -16, 0, 20);
  wood.addColorStop(0, "#c28b4d");
  wood.addColorStop(1, "#75492d");
  context.fillStyle = wood;
  context.beginPath();
  context.moveTo(-112, -15);
  context.lineTo(112, -15);
  context.lineTo(99, 11);
  context.lineTo(-99, 11);
  context.closePath();
  context.fill();
  context.strokeStyle = "#edc16c";
  context.lineWidth = 3;
  context.stroke();

  context.strokeStyle = "rgba(54, 35, 23, 0.85)";
  context.lineWidth = 3;
  for (const seamX of [-70, -35, 35, 70]) {
    context.beginPath();
    context.moveTo(seamX, -14);
    context.lineTo(seamX * 0.88, 10);
    context.stroke();
  }
  context.strokeStyle = "rgba(231, 184, 101, 0.75)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-98, -6);
  context.lineTo(-78, -8);
  context.moveTo(81, 3);
  context.lineTo(96, 1);
  context.stroke();
  cannonBallast.positions.forEach((position, index) => {
    context.fillStyle = index === cannonBallast.laneIndex ? "#e7c56e" : "#4b3928";
    context.strokeStyle = "#34251d";
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(position, 4, 12, 4, 0, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  });

  context.fillStyle = "#273a37";
  context.strokeStyle = "#d5b568";
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(-15, -10, 30, 13, 6);
  context.fill();
  context.stroke();
  context.fillStyle = "#f0d483";
  context.beginPath();
  context.arc(-Math.max(-8, Math.min(8, tiltPlatform.angle / tiltPlatform.limit * 8)), -3.5, 4, 0, Math.PI * 2);
  context.fill();

  for (const boltX of [-105, 105]) {
    context.fillStyle = "#e3c370";
    context.beginPath();
    context.arc(boltX, -2, 4, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawCannonballBallast() {
  const centerX = gimbalCenter.x + cannonBallast.position;
  const centerY = tiltPlatform.pivotY - 3;
  context.save();
  context.fillStyle = "#573a25";
  context.strokeStyle = "#241f1c";
  context.lineWidth = 3;
  context.beginPath();
  context.roundRect(centerX - 23, centerY + 4, 46, 9, 3);
  context.fill();
  context.stroke();

  for (const ball of [
    { offset: -14, radius: 8 },
    { offset: 0, radius: 10 },
    { offset: 14, radius: 8 },
  ]) {
    const x = centerX + ball.offset;
    const metal = context.createRadialGradient(
      x - ball.radius * 0.35,
      centerY - ball.radius * 0.4,
      1,
      x,
      centerY,
      ball.radius,
    );
    metal.addColorStop(0, "#c8d0bb");
    metal.addColorStop(0.35, "#727d77");
    metal.addColorStop(1, "#303a38");
    context.fillStyle = "#242c2b";
    context.beginPath();
    context.arc(x, centerY, ball.radius + 2, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = metal;
    context.beginPath();
    context.arc(x, centerY, ball.radius, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(235, 239, 218, 0.8)";
    context.fillRect(x - ball.radius * 0.4, centerY - ball.radius * 0.45, 3, 2);
  }
  context.restore();
}

function drawGimbalMechanism(time) {
  const baseY = 337;
  drawTiltingPlatform();
  context.save();
  context.translate(gimbalCenter.x, tiltPlatform.pivotY);
  context.rotate(tiltPlatform.angle);
  context.translate(-gimbalCenter.x, -tiltPlatform.pivotY);
  context.fillStyle = "rgba(12, 19, 19, 0.48)";
  context.beginPath();
  context.ellipse(gimbalCenter.x, 356, 92, 12, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#35423d";
  context.strokeStyle = "#222b28";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(gimbalCenter.x - 16, 286);
  context.lineTo(gimbalCenter.x - 30, baseY);
  context.lineTo(gimbalCenter.x + 30, baseY);
  context.lineTo(gimbalCenter.x + 16, 286);
  context.closePath();
  context.fill();
  context.stroke();
  context.strokeStyle = "#c5a65f";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(gimbalCenter.x - 18, 296);
  context.lineTo(gimbalCenter.x - 25, baseY - 3);
  context.moveTo(gimbalCenter.x + 18, 296);
  context.lineTo(gimbalCenter.x + 25, baseY - 3);
  context.stroke();

  context.fillStyle = "#263431";
  context.strokeStyle = "#d0ad62";
  context.lineWidth = 4;
  context.beginPath();
  context.roundRect(gimbalCenter.x - 61, baseY - 2, 122, 34, 7);
  context.fill();
  context.stroke();
  context.fillStyle = "#d5b568";
  for (const boltX of [-48, 48]) {
    context.beginPath();
    context.arc(gimbalCenter.x + boltX, baseY + 15, 4, 0, Math.PI * 2);
    context.fill();
  }

  const visibleCouplings = isTutorialLevel() ? ringGearCouplings.slice(0, 1) : ringGearCouplings;
  visibleCouplings.forEach((coupling) => {
    drawMetalGear({
      x: gimbalCenter.x + (coupling.ringIndex - 1) * 43,
      y: baseY + 8,
      radius: 11,
      sprite: smallGearSprite,
      step: gimbalRings[coupling.ringIndex].angle
        * coupling.ratio
        * coupling.direction
        / gearStepAngle,
    }, time);
  });
  context.fillStyle = "#e4d7b6";
  context.font = "600 8px 'DM Sans', sans-serif";
  context.textAlign = "center";
  context.fillText(
    isTutorialLevel() ? "TUTORIAL RING · PLATFORM BALANCE" : "RING DRIVE · LINKED TRAIN",
    gimbalCenter.x,
    baseY + 27,
  );
  drawCannonballBallast();
  context.restore();

  const visibleRings = isTutorialLevel() ? [gimbalRings[0]] : gimbalRings;
  visibleRings.forEach((ring, index) => drawGimbalRing(ring, index, time));
  if (isTutorialLevel()) drawTutorialAlignmentGuide();
  context.strokeStyle = "#e2c36e";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(gimbalCenter.x, gimbalCenter.y - 28);
  context.lineTo(gimbalBall.x, gimbalBall.y - 19);
  context.stroke();
  drawBallastWeight();
}

function drawTutorialAlignmentGuide() {
  const ring = gimbalRings[0];
  const targetX = gimbalCenter.x;
  const targetY = gimbalCenter.y - ring.radiusY;
  const markerX = gimbalCenter.x + Math.sin(ring.angle) * ring.radiusX;
  const markerY = gimbalCenter.y - Math.cos(ring.angle) * ring.radiusY;
  context.save();
  context.setLineDash([3, 3]);
  context.strokeStyle = "rgba(151, 221, 186, 0.9)";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(targetX, targetY, 8, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);
  context.fillStyle = "#a9e3b6";
  context.font = "700 8px 'DM Sans', sans-serif";
  context.textAlign = "center";
  context.fillText("TARGET", targetX, targetY - 13);
  context.fillStyle = "#ffe08a";
  context.strokeStyle = "#392f1c";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(markerX, markerY, 5, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.restore();
}

function getGimbalRingAt(point) {
  let nearestRing = -1;
  let nearestDistance = Infinity;
  gimbalRings.forEach((ring, index) => {
    if (isTutorialLevel() && index !== 0) return;
    const dx = point.x - gimbalCenter.x;
    const dy = point.y - gimbalCenter.y;
    const localX = dx * Math.cos(ring.angle) + dy * Math.sin(ring.angle);
    const localY = -dx * Math.sin(ring.angle) + dy * Math.cos(ring.angle);
    const normalizedRadius = Math.hypot(localX / ring.radiusX, localY / ring.radiusY);
    const ringDistance = Math.abs(normalizedRadius - 1);
    if (ringDistance < 0.16 && ringDistance < nearestDistance) {
      nearestRing = index;
      nearestDistance = ringDistance;
    }
  });
  return nearestRing;
}

function rotateGimbalRing(index, amount) {
  if (isOutcomeState() || state === "paused" || (isTutorialLevel() && index !== 0)) return;
  playMechanismClick();
  selectGimbalRing(index, false);
  const ring = gimbalRings[index];
  const coupling = ringGearCouplings.find((connection) => connection.ringIndex === index);
  const torqueImpulse = amount * gimbalPhysics.driveTorque;
  ring.angularVelocity = Math.max(
    -gimbalPhysics.maximumAngularSpeed,
    Math.min(
      gimbalPhysics.maximumAngularSpeed,
      ring.angularVelocity + torqueImpulse / ring.inertia,
    ),
  );
  message.textContent = `${ring.name} ring drives the linked train at ${coupling.ratioLabel}; meshed gears turn in opposite directions.`;
  controlHelp.textContent = `${ring.name} ring turning at ${coupling.ratioLabel}. Its rotation transfers through the connected gear train.`;
  registerTutorialCounterTurn(amount);
}

function selectGimbalRing(index, announce = true) {
  if (!gimbalRings[index]) return;
  if (isTutorialLevel() && index !== 0) return;
  selectedRingIndex = index;
  syncRingControlSelection();
  if (announce) {
    playMechanismClick();
    const ring = gimbalRings[index];
    const coupling = ringGearCouplings.find((connection) => connection.ringIndex === index);
    controlHelp.textContent = `${ring.name} ring selected. Drag it or use ↺/↻ controls; linked ratio ${coupling.ratioLabel}, opposite direction.`;
    message.textContent = `${ring.name} ring selected. Drag to turn it or use the controls below.`;
  }
}

function syncRingControlSelection() {
  for (const button of ringControls.querySelectorAll("[data-ring-select]")) {
    const isSelected = Number(button.dataset.ringSelect) === selectedRingIndex;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  }
}

function operateGearTrain(gearIndex, direction = 1) {
  if (state === "paused" || isTutorialLevel()) return;
  playMechanismClick();
  rotateGearTrainFromGear(gearIndex, direction);
  const aligned = updatePuzzleDisplay();
  if (puzzleSolved) {
    statusLabel.textContent = isEngineRoomLevel() ? "ENGINE GEARS ALIGNED" : "GYROSCOPE ALIGNED";
    message.textContent = "All four gear markers align. The gyroscope hums to life!";
    controlHelp.textContent = "Solved: all four gear markers are at 0°. Reset to try the mechanism again.";
    return;
  }

  statusLabel.textContent = state === "playing"
    ? `UNDER WAY · ${levels[selectedLevelId].status}`
    : levels[selectedLevelId].status;
  const turnDirection = direction > 0 ? "clockwise" : "counterclockwise";
  const ratio = getGearMeshRatioLabel(gearIndex);
  message.textContent = `Gear ${gearIndex + 1} turned ${turnDirection}; connected gears follow at ${ratio}. ${aligned} of 4 markers aligned.`;
  controlHelp.textContent = `Gear ${gearIndex + 1} turned ${turnDirection}. Neighbors reverse through the ${ratio} tooth ratio.`;
}

function handlePuzzleControlClick(event) {
  if (state === "paused") return;
  const auxiliaryBallastButton = event.target.closest("[data-engine-ballast]");
  if (auxiliaryBallastButton && engineBallastControls.contains(auxiliaryBallastButton)) {
    shiftAuxiliaryBallast(Number(auxiliaryBallastButton.dataset.engineBallast));
    return;
  }

  const ringSelect = event.target.closest("[data-ring-select]");
  if (ringSelect && ringControls.contains(ringSelect)) {
    selectGimbalRing(Number(ringSelect.dataset.ringSelect));
    return;
  }

  const ringTurn = event.target.closest("[data-ring-turn]");
  if (ringTurn && ringControls.contains(ringTurn)) {
    const ringIndex = Number(ringTurn.dataset.ringTurn);
    const direction = Number(ringTurn.dataset.direction);
    rotateGimbalRing(ringIndex, direction * Math.PI / 4);
    return;
  }

  const gearTurn = event.target.closest("[data-gear-turn]");
  if (gearTurn && gearControls.contains(gearTurn)) {
    operateGearTrain(
      Number(gearTurn.dataset.gearTurn),
      Number(gearTurn.dataset.direction),
    );
  }
}

function activateMechanism() {
  if (state === "paused") return;
  if (state !== "playing") {
    startGame();
    if (!isTutorialLevel()) {
      controlHelp.textContent = "Mechanism active. Turn rings or gears to align all four markers at 0°.";
    }
    return;
  }

  controlHelp.textContent = puzzleSolved
    ? "The mechanism is active and aligned. Use Reset mechanism to start over."
    : "The mechanism is active. Turn rings or gears to align all four markers at 0°.";
  message.textContent = puzzleSolved
    ? "The gyroscope is already active and aligned."
    : "The mechanism is active. Keep turning the linked train until all markers align.";
}

function getGearMeshRatioLabel(gearIndex) {
  const neighborIndex = gearIndex < puzzleGears.length - 1 ? gearIndex + 1 : gearIndex - 1;
  const gear = puzzleGears[gearIndex];
  const neighbor = puzzleGears[neighborIndex];
  const divisor = getGreatestCommonDivisor(gear.teeth, neighbor.teeth);
  return `${gear.teeth / divisor}:${neighbor.teeth / divisor}`;
}

function drawUnderwaterLighting(time) {
  context.save();
  context.globalCompositeOperation = "screen";
  for (let ray = 0; ray < 4; ray += 1) {
    const drift = Math.sin(time * 0.24 + ray * 1.8) * 28;
    const originX = 255 + ray * 155 + drift;
    const beam = context.createLinearGradient(originX, 0, originX + 30, 460);
    beam.addColorStop(0, "rgba(172, 223, 208, 0.11)");
    beam.addColorStop(1, "rgba(125, 196, 190, 0)");
    context.fillStyle = beam;
    context.beginPath();
    context.moveTo(originX - 20, 0);
    context.lineTo(originX + 20, 0);
    context.lineTo(originX + 130, 460);
    context.lineTo(originX - 105, 460);
    context.closePath();
    context.fill();
  }

  context.beginPath();
  context.rect(0, 329, width, height - 329);
  context.clip();
  context.globalAlpha = 0.12;
  context.strokeStyle = "#a9d8c9";
  context.lineWidth = 2;
  for (let ripple = 0; ripple < 6; ripple += 1) {
    const y = 358 + ripple * 31 + Math.sin(time * 0.8 + ripple) * 4;
    context.beginPath();
    for (let x = 0; x <= width; x += 16) {
      const waveY = y + Math.sin(x * 0.023 + time * 0.7 + ripple) * 4;
      if (x === 0) context.moveTo(x, waveY);
      else context.lineTo(x, waveY);
    }
    context.stroke();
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
  if (!isTutorialLevel()) puzzleGears.forEach((gear) => drawMetalGear(gear, time));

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

function drawPlayer(time) {
  const moving = state !== "paused" && Math.hypot(player.velocityX, player.velocityY) > 10;
  const stride = moving ? Math.sin(player.walkPhase) * 4 : 0;
  const bob = state === "paused"
    ? 0
    : moving
      ? Math.sin(player.walkPhase * 2) * 1.15
      : Math.sin(time * 1.4) * 0.35;
  const armSwing = moving ? Math.sin(player.walkPhase + Math.PI / 2) * 3 : Math.sin(time) * 0.45;
  context.save();
  context.translate(player.x, player.y + bob);
  context.rotate(player.facing + Math.PI / 2);
  context.fillStyle = "rgba(10, 20, 20, 0.48)";
  context.beginPath();
  context.ellipse(0, 15, 17, 7, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#315b54";
  context.lineWidth = 4;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(-8, -2);
  context.lineTo(-12 - armSwing, 7);
  context.moveTo(8, -2);
  context.lineTo(12 + armSwing, 7);
  context.stroke();

  context.fillStyle = "#493326";
  context.strokeStyle = "#241f1c";
  context.lineWidth = 3;
  context.beginPath();
  context.ellipse(-7 - stride, 12, 5, 8, -0.15, 0, Math.PI * 2);
  context.ellipse(7 + stride, 12, 5, 8, 0.15, 0, Math.PI * 2);
  context.fill();
  context.stroke();

  context.fillStyle = "#39756e";
  context.beginPath();
  context.moveTo(-10, -5);
  context.lineTo(10, -5);
  context.lineTo(12, 9);
  context.quadraticCurveTo(0, 15, -12, 9);
  context.closePath();
  context.fill();
  context.strokeStyle = "#203a37";
  context.lineWidth = 3;
  context.stroke();
  context.fillStyle = "#d4ac62";
  context.fillRect(-9, 0, 18, 3);

  context.fillStyle = "#d99c67";
  context.beginPath();
  context.arc(0, -12, 9, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#573b2b";
  context.lineWidth = 2;
  context.stroke();
  context.fillStyle = "#4a3228";
  context.beginPath();
  context.arc(0, -15, 8, Math.PI, Math.PI * 2);
  context.lineTo(10, -13);
  context.lineTo(-9, -13);
  context.closePath();
  context.fill();

  context.fillStyle = "#402b21";
  context.beginPath();
  context.moveTo(-15, -19);
  context.quadraticCurveTo(0, -28, 15, -19);
  context.lineTo(12, -16);
  context.lineTo(-12, -16);
  context.closePath();
  context.fill();
  context.strokeStyle = "#241c18";
  context.lineWidth = 3;
  context.stroke();
  context.fillStyle = "#e5bd68";
  context.beginPath();
  context.moveTo(-10, -20);
  context.lineTo(-4, -26);
  context.lineTo(4, -25);
  context.lineTo(11, -19);
  context.closePath();
  context.fill();
  context.fillStyle = "#4b2d22";
  context.fillRect(-4, -11, 2, 2);
  context.fillRect(4, -11, 2, 2);

  if (moving) {
    context.globalAlpha = 0.55 + Math.sin(time * 8) * 0.15;
    context.fillStyle = "#b9e8dc";
    context.fillRect(-2, 23 + Math.sin(time * 5) * 2, 4, 4);
  }
  context.restore();
}

function drawEngineRoomDecorations(time) {
  context.save();
  const wall = context.createLinearGradient(130, 45, 130, 330);
  wall.addColorStop(0, "rgba(12, 31, 34, 0.9)");
  wall.addColorStop(1, "rgba(17, 35, 33, 0.55)");
  context.fillStyle = wall;
  context.fillRect(135, 47, 690, 279);
  context.strokeStyle = "rgba(196, 146, 77, 0.52)";
  context.lineWidth = 5;
  context.strokeRect(140, 52, 680, 268);

  context.strokeStyle = "#374842";
  context.lineWidth = 14;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(170, 86);
  context.lineTo(790, 86);
  context.moveTo(190, 96);
  context.lineTo(190, 129);
  context.moveTo(770, 96);
  context.lineTo(770, 129);
  context.stroke();
  context.strokeStyle = "#c19a5c";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(170, 84);
  context.lineTo(790, 84);
  context.moveTo(190, 94);
  context.lineTo(190, 129);
  context.moveTo(770, 94);
  context.lineTo(770, 129);
  context.stroke();

  for (const tank of [{ x: 205, y: 203 }, { x: 790, y: 198 }]) {
    const metal = context.createLinearGradient(tank.x - 42, 0, tank.x + 42, 0);
    metal.addColorStop(0, "#354943");
    metal.addColorStop(0.45, "#9b8659");
    metal.addColorStop(1, "#263a36");
    context.fillStyle = "#172b2a";
    context.strokeStyle = "#221f19";
    context.lineWidth = 5;
    context.beginPath();
    context.roundRect(tank.x - 40, tank.y - 62, 80, 124, 17);
    context.fill();
    context.stroke();
    context.fillStyle = metal;
    context.beginPath();
    context.roundRect(tank.x - 33, tank.y - 56, 66, 112, 14);
    context.fill();
    context.strokeStyle = "#d1b370";
    context.lineWidth = 3;
    context.beginPath();
    context.ellipse(tank.x, tank.y - 55, 33, 10, 0, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "#2b3935";
    context.beginPath();
    context.arc(tank.x, tank.y - 8, 24, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#d8bd79";
    context.lineWidth = 3;
    context.stroke();
    context.strokeStyle = "#f0d483";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(tank.x, tank.y - 8);
    context.lineTo(tank.x + Math.sin(time * 0.6 + tank.x) * 13, tank.y - 18);
    context.stroke();
    context.fillStyle = "#d8bd79";
    context.beginPath();
    context.arc(tank.x, tank.y - 8, 3, 0, Math.PI * 2);
    context.fill();
    for (const rivetY of [tank.y - 42, tank.y + 38]) {
      for (const rivetX of [-27, 27]) {
        context.fillStyle = "#e0c47c";
        context.beginPath();
        context.arc(tank.x + rivetX, rivetY, 2.5, 0, Math.PI * 2);
        context.fill();
      }
    }
  }

  context.fillStyle = "rgba(10, 20, 20, 0.75)";
  context.font = "700 9px 'DM Sans', sans-serif";
  context.textAlign = "center";
  context.fillText("PRESSURE BOILER", 205, 278);
  context.fillText("STEAM REGULATOR", 790, 273);
  context.restore();
}

function drawAuxiliaryGyroscope() {
  const centerX = auxiliaryPlatform.centerX;
  const centerY = 270;
  drawSmallGyroRing(centerX, centerY, 48, 30, gimbalRings[1].angle, "#d3b86e");
  drawSmallGyroRing(centerX, centerY, 34, 44, gimbalRings[2].angle, "#83b4a1");
  context.fillStyle = "#d6bb73";
  context.strokeStyle = "#293631";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(centerX, centerY, 10, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.fillStyle = "#f0d483";
  context.font = "700 8px 'DM Sans', sans-serif";
  context.textAlign = "center";
  context.fillText("AUX GIMBAL · LINKED", centerX, centerY + 64);
  context.strokeStyle = "#9c8050";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(centerX, centerY + 76);
  context.lineTo(centerX, auxiliaryPlatform.pivotY - 30);
  context.stroke();
}

function drawEngineJoltEffect() {
  if (engineJoltFlash <= 0) return;
  const direction = engineJoltDirection;
  context.save();
  context.globalAlpha = Math.min(0.75, engineJoltFlash);
  context.strokeStyle = direction > 0 ? "#e4c879" : "#8dd7c7";
  context.lineWidth = 3;
  context.lineCap = "round";
  for (let streak = 0; streak < 4; streak += 1) {
    const startX = direction > 0 ? 150 : 810;
    const endX = startX + direction * (58 + streak * 10);
    const y = 196 + streak * 39;
    context.beginPath();
    context.moveTo(startX, y);
    context.lineTo(endX, y + direction * (10 + streak * 2));
    context.stroke();
  }
  context.restore();
}

function drawSmallGyroRing(centerX, centerY, radiusX, radiusY, angle, color) {
  context.save();
  context.translate(centerX, centerY);
  context.rotate(angle);
  context.strokeStyle = "#23322f";
  context.lineWidth = 9;
  context.beginPath();
  context.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
  context.stroke();
  context.strokeStyle = color;
  context.lineWidth = 5;
  context.beginPath();
  context.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function drawAuxiliaryPlatform() {
  const centerX = auxiliaryPlatform.centerX;
  const pivotY = auxiliaryPlatform.pivotY;
  context.save();
  context.translate(centerX, pivotY);
  context.rotate(auxiliaryPlatform.angle);
  context.fillStyle = "rgba(8, 18, 19, 0.55)";
  context.beginPath();
  context.ellipse(0, 20, 92, 12, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#303b35";
  context.strokeStyle = "#211b18";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(-86, -13);
  context.lineTo(86, -13);
  context.lineTo(76, 17);
  context.lineTo(-76, 17);
  context.closePath();
  context.fill();
  context.stroke();
  const wood = context.createLinearGradient(0, -14, 0, 17);
  wood.addColorStop(0, "#c28b4d");
  wood.addColorStop(1, "#75492d");
  context.fillStyle = wood;
  context.beginPath();
  context.moveTo(-81, -14);
  context.lineTo(81, -14);
  context.lineTo(72, 10);
  context.lineTo(-72, 10);
  context.closePath();
  context.fill();
  context.strokeStyle = "#e3bd6c";
  context.lineWidth = 2;
  context.stroke();
  auxiliaryBallast.positions.forEach((position, index) => {
    context.fillStyle = index === auxiliaryBallast.laneIndex ? "#edcf78" : "#493727";
    context.strokeStyle = "#2e241d";
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(position, 2, 10, 4, 0, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  });
  const weightX = auxiliaryBallast.position;
  const metal = context.createRadialGradient(weightX - 4, -11, 1, weightX, -2, 13);
  metal.addColorStop(0, "#d2d7c6");
  metal.addColorStop(0.4, "#78847c");
  metal.addColorStop(1, "#303a38");
  context.fillStyle = "#222c2a";
  context.beginPath();
  context.arc(weightX, -3, 13, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = metal;
  context.beginPath();
  context.arc(weightX, -3, 10, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#d8bd79";
  context.strokeStyle = "#293631";
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(-13, -9, 26, 13, 5);
  context.fill();
  context.stroke();
  context.fillStyle = "#f0d483";
  context.beginPath();
  context.arc(Math.max(-7, Math.min(7, -auxiliaryPlatform.angle / auxiliaryPlatform.limit * 7)), -2.5, 3, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#f0dbab";
  context.font = "700 8px 'DM Sans', sans-serif";
  context.textAlign = "center";
  context.fillText("AUXILIARY PLATFORM", 0, 29);
  context.restore();
}

function renderGame(time) {
  const seconds = time / 1000;
  drawSea(seconds);
  drawSunkenGalleon(seconds);
  if (isEngineRoomLevel()) {
    drawEngineRoomDecorations(seconds);
    puzzleGears.forEach((gear) => drawMetalGear(gear, seconds));
  }
  drawUnderwaterLighting(seconds);
  drawGimbalMechanism(seconds);
  if (isEngineRoomLevel()) {
    drawAuxiliaryGyroscope();
    drawAuxiliaryPlatform();
    drawEngineJoltEffect();
  }
  drawGearConnections();
  if (state === "ready" && !isTutorialLevel()) drawAncientGyroscopes(seconds);
  drawFloatingParticles(seconds);
  drawPlayer(seconds);
}

function gameLoop(time) {
  const delta = Math.min((time - (lastFrame || time)) / 1000, 0.04);
  lastFrame = time;
  if (state !== "paused" && !isOutcomeState()) {
    updateGimbal(delta);
    updateEngineRoomDynamics(delta);
    updateCannonBallast(delta);
    updateAuxiliaryBallast(delta);
    updateTiltingPlatform(delta);
    updateTutorial(delta);
    updateEngineRoomObjectives(delta);
    if (state === "playing") {
      updateStageOutcome(delta);
      if (state === "playing") updateGame(delta);
    }
    if (!isOutcomeState()) {
      animationTime += delta;
      updateAmbientAudio(delta);
    }
  }
  updateHud();
  renderGame(animationTime * 1000);
  requestAnimationFrame(gameLoop);
}

function handleInput(event) {
  if (event.type === "keydown" && event.key.toLowerCase() === "escape") {
    if (!creditsDialog.open && !levelOutcomeDialog.open) {
      event.preventDefault();
      togglePause();
    }
    return;
  }
  if (isOutcomeState() && event.type !== "keyup" && event.type !== "blur") return;
  if (state === "paused" && event.type !== "keyup" && event.type !== "blur") return;
  if (event.type === "click") {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    const levelButton = event.target.closest("[data-level]");
    if (levelButton && levelSelector.contains(levelButton)) {
      selectLevel(levelButton.dataset.level);
    } else if (event.currentTarget === canvas) {
      const point = getCanvasPoint(event);
      const ringIndex = getGimbalRingAt(point);
      const auxiliaryLaneIndex = getAuxiliaryBallastLaneAt(point);
      if (ringIndex >= 0) rotateGimbalRing(ringIndex, Math.PI / 4);
      else if (auxiliaryLaneIndex >= 0) shiftAuxiliaryBallast(auxiliaryLaneIndex);
      else if (getBallastLaneAt(point) >= 0) shiftCannonBallast(getBallastLaneAt(point));
      else interactWithGear(event);
    }
    return;
  }

  if (event.type === "keydown") {
    const key = event.key.toLowerCase();
    const movementKeys = ["arrowleft", "arrowright", "arrowup", "arrowdown", "w", "a", "s", "d"];
    if (
      movementKeys.includes(key)
      || key === " "
      || ["q", "e", "[", "]"].includes(key)
    ) event.preventDefault();
    if (creditsDialog.open) return;
    if (movementKeys.includes(key)) keys.add(key);
    if (key === " " && state === "ready") startGame();
    if (["1", "2", "3"].includes(key)) {
      selectGimbalRing(Number(key) - 1);
    }
    if (key === "q" || key === "e") rotateGimbalRing(selectedRingIndex, key === "e" ? Math.PI / 4 : -Math.PI / 4);
    if (key === "[" || key === "]") cycleCannonBallast(key === "]" ? 1 : -1);
    return;
  }

  if (event.type === "keyup") {
    keys.delete(event.key.toLowerCase());
    return;
  }

  if (event.type === "blur") {
    keys.clear();
    return;
  }

  if (event.type === "pointerleave") {
    if (!gimbalDrag && !ballastDrag) hideMechanismTooltip();
    return;
  }

  if (event.currentTarget !== canvas) return;

  if (event.type === "pointerdown") {
    suppressNextClick = false;
    const point = getCanvasPoint(event);
    const ringIndex = getGimbalRingAt(point);
    if (ringIndex >= 0) {
      selectGimbalRing(ringIndex, false);
      gimbalDrag = {
        ringIndex,
        lastAngle: Math.atan2(point.y - gimbalCenter.y, point.x - gimbalCenter.x),
        startX: point.x,
        startY: point.y,
        moved: false,
      };
      canvas.setPointerCapture(event.pointerId);
      message.textContent = `Dragging the ${gimbalRings[ringIndex].name.toLowerCase()} ring.`;
      controlHelp.textContent = `Dragging the ${gimbalRings[ringIndex].name} ring. Move around its center to rotate the linked train.`;
      return;
    }

    const auxiliaryLaneIndex = getAuxiliaryBallastLaneAt(point);
    if (auxiliaryLaneIndex >= 0) {
      ballastDrag = {
        startX: point.x,
        startY: point.y,
        moved: false,
        platform: "auxiliary",
      };
      canvas.setPointerCapture(event.pointerId);
      message.textContent = "Drag the auxiliary platform ballast along its rail.";
      controlHelp.textContent = "Auxiliary ballast selected. Drag between the marked rail positions to rebalance the second platform.";
      return;
    }

    const laneIndex = getBallastLaneAt(point);
    if (laneIndex >= 0) {
      ballastDrag = {
        startX: point.x,
        startY: point.y,
        moved: false,
        platform: "primary",
      };
      canvas.setPointerCapture(event.pointerId);
      message.textContent = "Drag the cannonball ballast along the wooden rail.";
      controlHelp.textContent = "Cannonball ballast selected. Drag between the marked rail positions to tilt the platform.";
    }
    return;
  }

  if (event.type === "pointermove") {
    const point = getCanvasPoint(event);
    if (gimbalDrag) {
      const pointerAngle = Math.atan2(point.y - gimbalCenter.y, point.x - gimbalCenter.x);
      const deltaAngle = Math.atan2(
        Math.sin(pointerAngle - gimbalDrag.lastAngle),
        Math.cos(pointerAngle - gimbalDrag.lastAngle),
      );
      if (Math.hypot(point.x - gimbalDrag.startX, point.y - gimbalDrag.startY) > 3) {
        if (!gimbalDrag.moved) playMechanismClick();
        const ring = gimbalRings[gimbalDrag.ringIndex];
        ring.angle += deltaAngle;
        ring.angularVelocity = Math.max(
          -gimbalPhysics.maximumAngularSpeed,
          Math.min(
            gimbalPhysics.maximumAngularSpeed,
            ring.angularVelocity + (deltaAngle * gimbalPhysics.driveTorque) / ring.inertia,
          ),
        );
        registerTutorialCounterTurn(deltaAngle);
        gimbalDrag.moved = true;
      }
      gimbalDrag.lastAngle = pointerAngle;
      return;
    }

    if (ballastDrag) {
      if (Math.hypot(point.x - ballastDrag.startX, point.y - ballastDrag.startY) > 4) {
        const laneIndex = ballastDrag.platform === "auxiliary"
          ? getAuxiliaryBallastLaneAt(point)
          : getBallastLaneAt(point);
        const currentLane = ballastDrag.platform === "auxiliary"
          ? auxiliaryBallast.laneIndex
          : cannonBallast.laneIndex;
        if (laneIndex >= 0 && laneIndex !== currentLane) {
          if (ballastDrag.platform === "auxiliary") shiftAuxiliaryBallast(laneIndex);
          else shiftCannonBallast(laneIndex);
        }
        ballastDrag.moved = true;
      }
      canvas.style.cursor = "grabbing";
      return;
    }

    const ringIndex = getGimbalRingAt(point);
    const auxiliaryLaneIndex = getAuxiliaryBallastLaneAt(point);
    const laneIndex = getBallastLaneAt(point);
    const gearIndex = puzzleGears.findIndex(
      (gear) => Math.hypot(point.x - gear.x, point.y - gear.y) <= gear.radius + 8,
    );
    canvas.style.cursor = ringIndex >= 0 || laneIndex >= 0 || auxiliaryLaneIndex >= 0 || gearIndex >= 0
      ? "grab"
      : "default";
    if (ringIndex >= 0) {
      const ring = gimbalRings[ringIndex];
      const coupling = ringGearCouplings[ringIndex];
      showMechanismTooltip(
        point,
        `${ring.name} ring · click or drag to rotate. Linked ratio ${coupling.ratioLabel}; gears reverse.`,
      );
    } else if (gearIndex >= 0) {
      showMechanismTooltip(
        point,
        `Gear ${gearIndex + 1} · click to turn the linked train. ${getGearMeshRatioLabel(gearIndex)} tooth ratio; neighbors reverse.`,
      );
    } else if (laneIndex >= 0) {
      showMechanismTooltip(point, "Cannonball ballast · click a socket or drag along the rail to shift the platform balance.");
    } else if (auxiliaryLaneIndex >= 0) {
      showMechanismTooltip(point, "Auxiliary ballast · click a socket or drag along the rail to balance the second platform.");
    } else if (point.x >= gimbalCenter.x - 125 && point.x <= gimbalCenter.x + 125 && point.y >= 330 && point.y <= 415) {
      showMechanismTooltip(point, "Tilting platform · ring momentum and ballast change its angle. Use the balance badge to monitor stability.");
    } else {
      hideMechanismTooltip();
    }
    return;
  }

  if (event.type === "pointerup" || event.type === "pointercancel") {
    const wasGimbalDragged = event.type === "pointerup" && Boolean(gimbalDrag && gimbalDrag.moved);
    const wasBallastDragged = event.type === "pointerup" && Boolean(ballastDrag && ballastDrag.moved);
    const draggedRingName = gimbalDrag ? gimbalRings[gimbalDrag.ringIndex].name : "";
    const draggedBallastPlatform = ballastDrag ? ballastDrag.platform : "";
    suppressNextClick = wasGimbalDragged || wasBallastDragged;
    gimbalDrag = null;
    ballastDrag = null;
    if (wasGimbalDragged) {
      message.textContent = `${draggedRingName} ring repositioned.`;
      controlHelp.textContent = `${draggedRingName} ring rotated; its linked gear train is responding.`;
    }
    if (wasBallastDragged) {
      const ballast = draggedBallastPlatform === "auxiliary" ? auxiliaryBallast : cannonBallast;
      const platformName = ballast === auxiliaryBallast ? "Auxiliary" : "Primary";
      message.textContent = `${platformName} ballast moving to ${ballast.labels[ballast.laneIndex]}.`;
      controlHelp.textContent = `${platformName} ballast shifting to ${ballast.labels[ballast.laneIndex]}; its platform will rebalance.`;
    }
    if (!gimbalDrag && !ballastDrag) hideMechanismTooltip();
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  }
}

function showMechanismTooltip(point, text) {
  mechanismTooltip.textContent = text;
  mechanismTooltip.style.left = `${Math.max(14, Math.min(86, (point.x / width) * 100))}%`;
  mechanismTooltip.style.top = `${Math.max(18, Math.min(82, (point.y / height) * 100))}%`;
  mechanismTooltip.hidden = false;
  canvas.setAttribute("aria-describedby", "mechanism-tooltip");
}

function hideMechanismTooltip() {
  mechanismTooltip.hidden = true;
  canvas.removeAttribute("aria-describedby");
}

function getCanvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) / bounds.width) * width,
    y: ((event.clientY - bounds.top) / bounds.height) * height,
  };
}

function interactWithGear(event) {
  if (isTutorialLevel()) {
    message.textContent = "This lesson uses the single Outer ring and the tilting platform.";
    controlHelp.textContent = "Use the Outer ring and cannonball ballast to stabilize the tutorial platform.";
    return;
  }
  const point = getCanvasPoint(event);
  const gearIndex = puzzleGears.findIndex(
    (candidate) => Math.hypot(point.x - candidate.x, point.y - candidate.y) <= candidate.radius + 9,
  );
  if (gearIndex < 0) {
    message.textContent = "Click one of the four brass gears to turn it.";
    return;
  }

  operateGearTrain(gearIndex);
}

function selectLevel(levelId) {
  if (!levels[levelId] || state === "playing" || state === "paused" || isOutcomeState()) return;
  levelElapsedTime = 0;
  selectedLevelId = levelId;
  resetMechanism(false);
  for (const button of levelSelector.querySelectorAll("[data-level]")) {
    const isSelected = button.dataset.level === levelId;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  }
  statusLabel.textContent = levels[levelId].status;
  updateLevelInterface();
  message.textContent = isTutorialLevel()
    ? "Begin the lesson to watch the platform and cannonball ballast respond."
    : isEngineRoomLevel()
      ? "Level II: align the gear train and stabilize both engine platforms."
    : `${levels[levelId].intro} Click the platform to shift cannonball ballast.`;
  controlHelp.textContent = isTutorialLevel()
    ? "Begin the lesson to follow the three balance steps. Only the Outer ring is needed here."
    : isEngineRoomLevel()
      ? "Turn any ring or gear. Primary ballast: [ / ] or drag; auxiliary: canvas or PORT/CENTER/STARBOARD. Watch both status cards."
    : "Select a ring or gear; the connected gear train follows its ratio and direction.";
  updatePuzzleDisplay();
  updateHud();
}

function updatePuzzleDisplay() {
  if (isTutorialLevel()) {
    renderTutorialGuide();
    return 0;
  }
  scoreCaption.textContent = "GEARS ALIGNED";
  const aligned = puzzleGears.filter((gear) => gear.step === gear.targetStep).length;
  scoreLabel.textContent = `${aligned} / ${puzzleGears.length}`;
  return aligned;
}

function setLevelSelectionDisabled(disabled) {
  for (const button of levelSelector.querySelectorAll("[data-level]")) {
    button.disabled = disabled;
  }
}

function setMechanismControlsDisabled(disabled) {
  for (const button of puzzleConsole.querySelectorAll("button")) {
    button.disabled = disabled;
  }
}

function initializeGame() {
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });
  updateAudioControl();
  startButton.addEventListener("click", startGame);
  restartButton.addEventListener("click", restartGame);
  menuButton.addEventListener("click", returnToMenu);
  pauseButton.addEventListener("click", togglePause);
  pauseResumeButton.addEventListener("click", togglePause);
  audioToggleButton.addEventListener("click", toggleSound);
  mechanismActivateButton.addEventListener("click", activateMechanism);
  mechanismResetButton.addEventListener("click", () => {
    if (state !== "paused") resetMechanism();
  });
  ringControls.addEventListener("click", handlePuzzleControlClick);
  gearControls.addEventListener("click", handlePuzzleControlClick);
  engineBallastControls.addEventListener("click", handlePuzzleControlClick);
  levelSelector.addEventListener("click", handleInput);
  creditsButton.addEventListener("click", () => creditsDialog.showModal());
  closeCreditsButton.addEventListener("click", () => creditsDialog.close());
  outcomeRestartButton.addEventListener("click", restartGame);
  outcomeMenuButton.addEventListener("click", returnToMenu);
  outcomeNextButton.addEventListener("click", continueToNextLevel);
  levelOutcomeDialog.addEventListener("cancel", (event) => event.preventDefault());
  window.addEventListener("keydown", handleInput);
  window.addEventListener("keyup", handleInput);
  window.addEventListener("blur", handleInput);
  canvas.addEventListener("click", handleInput);
  canvas.addEventListener("pointerdown", handleInput);
  canvas.addEventListener("pointermove", handleInput);
  canvas.addEventListener("pointerup", handleInput);
  canvas.addEventListener("pointercancel", handleInput);
  canvas.addEventListener("pointerleave", handleInput);

  resetGame();
  syncRingControlSelection();
  selectLevel(selectedLevelId);
  updatePlatformIndicator("stable");
  updateHud();
  renderGame(0);
  requestAnimationFrame(gameLoop);
}

initializeGame();
