// ─── MAIN GAME ───
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 400, H = 700;

const overlay = document.getElementById('overlay');
const startBtn = document.getElementById('startBtn');
const scoreHud = document.getElementById('scoreHud');
const vehicleHud = document.getElementById('vehicleHud');
const energyFill = document.getElementById('energyFill');
const energyLabel = document.getElementById('energyLabel');
const finalScoreEl = document.getElementById('finalScore');
const comboDisplay = document.getElementById('comboDisplay');
const vignette = document.getElementById('vignette');
const nitroEffect = document.getElementById('nitroEffect');
const nitroCooldownEl = document.getElementById('nitroCooldown');
const distanceHud = document.getElementById('distanceHud');
const livesHud = document.getElementById('livesHud');
const activePowerupsEl = document.getElementById('activePowerups');
const statsBreakdown = document.getElementById('statsBreakdown');
const transformPreview = document.getElementById('transformPreview');
const pauseBtn = document.getElementById('pauseBtn');
const pauseOverlay = document.getElementById('pauseOverlay');
const resumeBtn = document.getElementById('resumeBtn');

const LANE_COUNT = 5;
const LANE_WIDTH = 60;
const ROAD_LEFT = (W - LANE_COUNT * LANE_WIDTH) / 2;

// Game state
window.gameState = {
  playing: false,
  player: { x: 200, y: 580, lane: 2 },
  LANE_COUNT: LANE_COUNT
};

let playing = false;
let paused = false;
let score = 0;
let highScore = parseInt(localStorage.getItem('trHighScore') || '0');
let speed = 3;
let player = window.gameState.player;

// Vehicle system
let vehicleType = 0; // 0=bike, 1=car, 2=sports, 3=truck
let shieldsRemaining = 0;
let energy = 0;
const MAX_ENERGY = 100;

// Lives
let lives = 3;

// Nitro
let nitroActive = false;
let nitroCooldown = 0;
const NITRO_DURATION = 1.5;
const NITRO_COOLDOWN = 3;
let nitroTimer = 0;

// State
let obstacles = [];
let coins = [];
let powerups = [];
let roadOffset = 0;
let flashAlpha = 0;
let gameTime = 0;
let combo = 0;
let comboTimer = 0;
let screenShake = 0;
let distance = 0;
let lastZone = 0;
let totalCoins = 0;
let nearMisses = 0;
let bestCombo = 0;
let spawnTick = 0;
let coinTick = 0;
let powerupTick = 0;
let lastTime = 0;

function laneX(lane) {
  return ROAD_LEFT + lane * LANE_WIDTH + LANE_WIDTH / 2;
}

// ─── SPAWN ───
const OBSTACLE_TYPES = [
  { type: 'car', w: 40, h: 65, speedMult: 1.0 },
  { type: 'truck', w: 44, h: 90, speedMult: 0.8 },
  { type: 'police', w: 38, h: 62, speedMult: 1.5 },
  { type: 'bus', w: 52, h: 100, speedMult: 0.7 },
  { type: 'motorcycle', w: 22, h: 50, speedMult: 1.8 },
];

function spawnObstacle() {
  const lane = Math.floor(Math.random() * LANE_COUNT);
  const typeIdx = Math.floor(Math.random() * OBSTACLE_TYPES.length);
  const t = OBSTACLE_TYPES[typeIdx];
  const hue = Math.random() * 360;
  obstacles.push({
    x: laneX(lane), y: -100,
    w: t.w, h: t.h,
    type: t.type,
    speedMult: t.speedMult,
    hue,
    color: `hsl(${hue}, 80%, 55%)`,
    glowColor: `hsla(${hue}, 80%, 55%, 0.4)`,
    counted: false
  });
}

function spawnCoin() {
  const lane = Math.floor(Math.random() * LANE_COUNT);
  coins.push({ x: laneX(lane), y: -30, r: 14, pulse: Math.random() * Math.PI * 2 });
}

function spawnPowerupItem() {
  const lane = Math.floor(Math.random() * LANE_COUNT);
  powerups.push(spawnPowerup(laneX(lane), -30));
}

// ─── COLLISION ───
function collides(ax, ay, aw, ah, bx, by, bw, bh) {
  return Math.abs(ax - bx) < (aw + bw) / 2 - 4 &&
         Math.abs(ay - by) < (ah + bh) / 2 - 4;
}

// ─── LIVES DISPLAY ───
function updateLivesDisplay() {
  livesHud.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const heart = document.createElement('span');
    heart.className = 'heart' + (i >= lives ? ' lost' : '');
    heart.innerHTML = i < lives ? '\u2764\uFE0F' : '\uD83D\uDDA4';
    livesHud.appendChild(heart);
  }
}

// ─── ACTIVE POWERUPS DISPLAY ───
function updatePowerupsDisplay() {
  activePowerupsEl.innerHTML = '';
  for (const type in activePowerups) {
    const el = document.createElement('div');
    el.className = 'powerup-active';
    el.style.color = POWERUP_TYPES[type].color;
    el.textContent = `${POWERUP_TYPES[type].icon} ${activePowerups[type].toFixed(1)}s`;
    activePowerupsEl.appendChild(el);
  }
}

// ─── TRANSFORM ───
function doTransform() {
  const oldType = vehicleType;
  vehicleType = (vehicleType + 1) % 4;
  const v = VEHICLES[vehicleType];
  shieldsRemaining = v.shields;
  energy = 0;
  flashAlpha = 1;
  burstRainbow(player.x, player.y, 35);
  sfxTransform();

  // Show preview
  const previewName = transformPreview.querySelector('.preview-name');
  const previewSpecial = transformPreview.querySelector('.preview-special');
  previewName.textContent = v.name;
  previewName.style.color = v.color;
  previewSpecial.textContent = v.special;
  transformPreview.classList.add('show');
  setTimeout(() => transformPreview.classList.remove('show'), 1200);
}

// ─── NEAR MISS DETECTION ───
function checkNearMiss(ob) {
  const pw = VEHICLES[vehicleType].w;
  const ph = VEHICLES[vehicleType].h;
  const dx = Math.abs(player.x - ob.x);
  const dy = Math.abs(player.y - ob.y);
  const nearX = dx < (pw + ob.w) / 2 + 12 && dx >= (pw + ob.w) / 2 - 4;
  const nearY = dy < (ph + ob.h) / 2 + 8;
  return nearX && nearY;
}

// ─── GAME FLOW ───
function endGame() {
  playing = false;
  paused = false;
  window.gameState.playing = false;
  pauseBtn.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  sfxCrash();
  screenShake = 0.4;
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('trHighScore', highScore.toString());
  }
  finalScoreEl.textContent = `Score: ${score}  |  Best: ${highScore}`;
  finalScoreEl.classList.remove('hidden');
  startBtn.textContent = 'RETRY';

  // Stats
  statsBreakdown.style.display = 'flex';
  statsBreakdown.innerHTML = `
    <div class="stat-row"><span class="stat-label">Distance</span><span class="stat-value">${Math.floor(distance)}m</span></div>
    <div class="stat-row"><span class="stat-label">Coins</span><span class="stat-value">${totalCoins}</span></div>
    <div class="stat-row"><span class="stat-label">Near Misses</span><span class="stat-value">${nearMisses}</span></div>
    <div class="stat-row"><span class="stat-label">Best Combo</span><span class="stat-value">x${bestCombo}</span></div>
    <div class="stat-row"><span class="stat-label">Final Vehicle</span><span class="stat-value">${VEHICLES[vehicleType].name}</span></div>
  `;

  overlay.classList.remove('hidden');
}

function startGame() {
  initAudio();
  sfxStart();
  score = 0;
  speed = 3;
  player.lane = 2;
  player.x = laneX(2);
  player.y = 580;
  vehicleType = 0; // Start as bike
  shieldsRemaining = VEHICLES[0].shields;
  energy = 0;
  lives = 3;
  nitroActive = false;
  nitroCooldown = 0;
  nitroTimer = 0;
  obstacles = [];
  coins = [];
  powerups = [];
  flashAlpha = 0;
  gameTime = 0;
  combo = 0;
  comboTimer = 0;
  screenShake = 0;
  distance = 0;
  lastZone = 0;
  totalCoins = 0;
  nearMisses = 0;
  bestCombo = 0;
  spawnTick = 0;
  coinTick = 0;
  powerupTick = 0;
  activePowerups = {};
  resetRenderer();
  initStars();
  updateLivesDisplay();
  paused = false;
  playing = true;
  window.gameState.playing = true;
  overlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  pauseBtn.classList.remove('hidden');
  pauseBtn.innerHTML = '\u23F8';
  statsBreakdown.style.display = 'none';
}

startBtn.addEventListener('click', startGame);

// Pause / Resume
function pauseGame() {
  if (!playing || paused) return;
  paused = true;
  pauseOverlay.classList.remove('hidden');
  pauseBtn.innerHTML = '\u25B6';
}

function resumeGame() {
  if (!paused) return;
  paused = false;
  lastTime = performance.now();
  pauseOverlay.classList.add('hidden');
  pauseBtn.innerHTML = '\u23F8';
}

pauseBtn.addEventListener('click', () => {
  if (paused) resumeGame();
  else pauseGame();
});

resumeBtn.addEventListener('click', resumeGame);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' || e.key === 'p') {
    if (playing && !paused) pauseGame();
    else if (paused) resumeGame();
  }
});

// Sound toggle
const soundToggle = document.getElementById('soundToggle');
soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundToggle.innerHTML = soundEnabled ? '\uD83D\uDD0A' : '\uD83D\uDD07';
});

// Init stars for menu background
initStars();

// ─── CAROUSEL (menu) ───
function initCarousel() {
  const carousel = document.getElementById('vehicleCarousel');
  if (!carousel) return;
  carousel.innerHTML = '';
  VEHICLES.forEach((v, i) => {
    const card = document.createElement('div');
    card.className = 'carousel-card' + (i === 0 ? ' active' : '');
    const mini = document.createElement('canvas');
    mini.width = 40; mini.height = 50;
    const mctx = mini.getContext('2d');
    drawVehicle(mctx, i, 20, 25, 0, 0, 0.45);
    card.appendChild(mini);
    const label = document.createElement('div');
    label.className = 'card-label';
    label.textContent = v.name;
    card.appendChild(label);
    carousel.appendChild(card);
  });

  // Animate carousel
  let activeIdx = 0;
  setInterval(() => {
    const cards = carousel.querySelectorAll('.carousel-card');
    cards[activeIdx].classList.remove('active');
    activeIdx = (activeIdx + 1) % 4;
    cards[activeIdx].classList.add('active');
  }, 1500);
}
initCarousel();

// ─── MAIN LOOP ───
function loop(ts) {
  const dt = Math.min((ts - lastTime) / 1000, 0.05);
  lastTime = ts;

  if (playing && !paused) {
    gameTime += dt;
    const baseSpeed = 3 + gameTime * 0.08;
    const vehicleSpeedMult = VEHICLES[vehicleType].speedMult;
    const nitroMult = nitroActive ? 1.8 : 1;
    const slowMoMult = isPowerupActive('slowmo') ? 0.5 : 1;
    speed = baseSpeed * vehicleSpeedMult * nitroMult;
    const obstacleSpeed = baseSpeed * slowMoMult;

    distance += speed * dt * 10;

    // Zone change
    const currentZone = getZone(distance);
    if (currentZone !== lastZone) {
      lastZone = currentZone;
      const flash = document.createElement('div');
      flash.className = 'zone-transition';
      flash.style.background = `radial-gradient(ellipse at center, hsla(${ZONE_THEMES[currentZone].edge},80%,50%,0.2) 0%, transparent 70%)`;
      document.getElementById('gameContainer').appendChild(flash);
      setTimeout(() => flash.remove(), 1000);
    }

    // Vignette intensity
    const vignetteIntensity = Math.min(0.7, 0.3 + speed * 0.02);
    vignette.style.opacity = vignetteIntensity;

    // Energy bar
    energyFill.style.width = (energy / MAX_ENERGY * 100) + '%';
    if (energy >= MAX_ENERGY) {
      energyFill.classList.add('full');
      energyLabel.textContent = 'TRANSFORM READY!';
    } else {
      energyFill.classList.remove('full');
      energyLabel.textContent = 'ENERGY';
    }

    // Transform input
    if (consumeTransform() && energy >= MAX_ENERGY) {
      doTransform();
    }

    // Nitro input
    if (consumeNitro() && nitroCooldown <= 0 && !nitroActive) {
      nitroActive = true;
      nitroTimer = NITRO_DURATION;
      sfxNitro();
    }

    // Nitro update
    if (nitroActive) {
      nitroTimer -= dt;
      nitroEffect.style.opacity = '1';
      if (nitroTimer <= 0) {
        nitroActive = false;
        nitroCooldown = NITRO_COOLDOWN;
        nitroEffect.style.opacity = '0';
      }
    }
    if (nitroCooldown > 0) {
      nitroCooldown -= dt;
      nitroCooldownEl.style.opacity = '1';
      nitroCooldownEl.textContent = `NITRO ${nitroCooldown.toFixed(1)}s`;
      if (nitroCooldown <= 0) {
        nitroCooldownEl.style.opacity = '0';
      }
    }

    // Update active powerups
    updateActivePowerups(dt);
    updatePowerupsDisplay();

    // Vehicle HUD
    const v = VEHICLES[vehicleType];
    vehicleHud.textContent = v.name;
    vehicleHud.style.color = v.color;

    // Smooth lane move
    const targetX = laneX(player.lane);
    player.x += (targetX - player.x) * 0.15;

    // Trail
    updateTrail(player.x, player.y, v.h, dt);

    roadOffset += speed * 2;

    // Combo timer
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) { combo = 0; comboDisplay.style.opacity = '0'; }
    }

    // Distance HUD
    distanceHud.textContent = `${Math.floor(distance)}m`;

    // Spawn
    spawnTick += dt;
    const spawnRate = Math.max(0.4, 1.2 - gameTime * 0.01);
    if (spawnTick > spawnRate) {
      spawnTick = 0;
      spawnObstacle();
      if (Math.random() < 0.4) spawnObstacle();
    }
    coinTick += dt;
    if (coinTick > 1.5) { coinTick = 0; spawnCoin(); }
    powerupTick += dt;
    if (powerupTick > 8) { powerupTick = 0; spawnPowerupItem(); }

    // Update obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.y += obstacleSpeed * 1.5 * ob.speedMult;
      if (ob.y > H + 100) {
        // Near-miss check before removing
        if (!ob.counted && checkNearMiss(ob)) {
          nearMisses++;
          score += 3;
          addScorePopup(player.x + 20, player.y - 30, 'NEAR MISS +3', '#00ff88');
          sfxNearMiss();
          // Flash
          const nmFlash = document.createElement('div');
          nmFlash.className = 'near-miss-flash';
          document.getElementById('gameContainer').appendChild(nmFlash);
          setTimeout(() => nmFlash.remove(), 400);
        }
        obstacles.splice(i, 1);
        score++;
        continue;
      }

      // Near miss tracking
      if (!ob.counted && ob.y > player.y + v.h) {
        if (checkNearMiss(ob)) {
          nearMisses++;
          score += 3;
          ob.counted = true;
          addScorePopup(player.x + 20, player.y - 30, 'NEAR MISS +3', '#00ff88');
          sfxNearMiss();
        }
        ob.counted = true;
      }

      if (collides(player.x, player.y, v.w, v.h, ob.x, ob.y, ob.w, ob.h)) {
        if (shieldsRemaining > 0) {
          shieldsRemaining--;
          burst(player.x, player.y, v.color, 20);
          sfxShield();
          screenShake = 0.15;
          // Truck destroys obstacles
          if (vehicleType === 3) {
            burst(ob.x, ob.y, ob.color, 25);
          }
          obstacles.splice(i, 1);
        } else {
          lives--;
          updateLivesDisplay();
          burst(player.x, player.y, '#ff4444', 30);
          sfxLifeLost();
          screenShake = 0.25;
          obstacles.splice(i, 1);
          if (lives <= 0) {
            burst(player.x, player.y, '#ff4444', 50);
            burstRainbow(player.x, player.y, 20);
            endGame();
          }
        }
      }
    }

    // Update coins
    const magnetActive = isPowerupActive('magnet');
    for (let i = coins.length - 1; i >= 0; i--) {
      coins[i].y += obstacleSpeed * 1.5;
      if (coins[i].y > H + 50) { coins.splice(i, 1); continue; }

      // Magnet pull
      if (magnetActive) {
        const mdx = player.x - coins[i].x;
        const mdy = player.y - coins[i].y;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mdist < 150) {
          coins[i].x += (mdx / mdist) * 4;
          coins[i].y += (mdy / mdist) * 4;
        }
      }

      const dx = player.x - coins[i].x, dy = player.y - coins[i].y;
      if (Math.sqrt(dx * dx + dy * dy) < 30) {
        combo++;
        comboTimer = 2;
        if (combo > bestCombo) bestCombo = combo;
        const bonus = 5 * combo;
        score += bonus;
        energy = Math.min(MAX_ENERGY, energy + 10);
        totalCoins++;
        burst(coins[i].x, coins[i].y, '#ffd700', 15);
        sfxCoin();
        addScorePopup(coins[i].x, coins[i].y - 20, `+${bonus}`);
        if (combo > 1) {
          comboDisplay.textContent = `COMBO x${combo}! +${bonus}`;
          comboDisplay.style.opacity = '1';
        }
        coins.splice(i, 1);
      }
    }

    // Update powerups
    for (let i = powerups.length - 1; i >= 0; i--) {
      powerups[i].y += obstacleSpeed * 1.5;
      if (powerups[i].y > H + 50) { powerups.splice(i, 1); continue; }
      const dx = player.x - powerups[i].x, dy = player.y - powerups[i].y;
      if (Math.sqrt(dx * dx + dy * dy) < 35) {
        const pu = powerups[i];
        sfxPowerup();
        burst(pu.x, pu.y, pu.color, 20);

        if (pu.type === 'extralife') {
          lives = Math.min(3, lives + 1);
          updateLivesDisplay();
          addScorePopup(pu.x, pu.y - 20, '+1 LIFE', '#ff4444');
        } else if (pu.type === 'energy') {
          energy = Math.min(MAX_ENERGY, energy + 25);
          addScorePopup(pu.x, pu.y - 20, '+25 ENERGY', '#aa55ff');
        } else {
          activatePowerup(pu.type);
          addScorePopup(pu.x, pu.y - 20, POWERUP_TYPES[pu.type].name, pu.color);
        }
        powerups.splice(i, 1);
      }
    }

    // Particles
    updateParticles(dt);

    if (flashAlpha > 0) flashAlpha -= dt * 3;
    if (screenShake > 0) screenShake -= dt * 2;

    score = Math.max(score, 0);
    scoreHud.querySelector('span').textContent = `Score: ${score}`;
  }

  // ─── DRAW ───
  ctx.save();
  if (screenShake > 0) {
    ctx.translate(
      (Math.random() - 0.5) * screenShake * 20,
      (Math.random() - 0.5) * screenShake * 20
    );
  }

  drawRoad(ctx, roadOffset, gameTime, distance, ROAD_LEFT, LANE_COUNT, LANE_WIDTH, W, H);

  const vDef = VEHICLES[vehicleType];
  const hueMap = [320, 190, 30, 140];
  drawTrail(ctx, hueMap[vehicleType]);

  coins.forEach(c => drawCoin(ctx, c));
  powerups.forEach(p => drawPowerup(ctx, p, gameTime));
  obstacles.forEach(ob => drawObstacle(ctx, ob));

  if (playing) {
    drawVehicle(ctx, vehicleType, player.x, player.y, shieldsRemaining, gameTime);
  }

  drawParticles(ctx);

  // Transform flash
  if (flashAlpha > 0) {
    const col = hexToRgb(vDef.color);
    const flashGrad = ctx.createRadialGradient(player.x, player.y, 0, player.x, player.y, 200);
    flashGrad.addColorStop(0, `rgba(${col},${flashAlpha * 0.5})`);
    flashGrad.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = flashGrad;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
