// ─── RENDERER: Road, Stars, Particles, Visual Effects ───

let stars = [];
let particles = [];
let trail = [];
let scorePopups = [];

// Zone colors
const ZONE_THEMES = [
  { road: '#1a1a3a', edge: 0 },      // Default purple
  { road: '#1a2a1a', edge: 120 },     // Green
  { road: '#2a1a1a', edge: 0 },       // Red
  { road: '#1a1a2a', edge: 210 },     // Blue
  { road: '#2a2a1a', edge: 60 },      // Yellow
];

function initStars() {
  stars = [];
  for (let i = 0; i < 60; i++) {
    stars.push({
      x: Math.random() * 400,
      y: Math.random() * 700,
      size: 0.5 + Math.random() * 2,
      speed: 0.2 + Math.random() * 0.8,
      hue: Math.random() * 360
    });
  }
}

function drawStars(ctx, gameTime) {
  stars.forEach(s => {
    s.y += s.speed;
    if (s.y > 700) { s.y = 0; s.x = Math.random() * 400; }
    const flicker = 0.5 + 0.5 * Math.sin(gameTime * 3 + s.x);
    ctx.fillStyle = `hsla(${s.hue}, 80%, 80%, ${flicker * 0.6})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  });
}

function getZone(distance) {
  return Math.floor(distance / 500) % ZONE_THEMES.length;
}

function drawRoad(ctx, roadOffset, gameTime, distance, ROAD_LEFT, LANE_COUNT, LANE_WIDTH, W, H) {
  const zone = getZone(distance);
  const theme = ZONE_THEMES[zone];

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0a0020');
  bg.addColorStop(0.5, '#0d0035');
  bg.addColorStop(1, '#05001a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  drawStars(ctx, gameTime);

  // Road surface
  const roadGrad = ctx.createLinearGradient(ROAD_LEFT, 0, ROAD_LEFT + LANE_COUNT * LANE_WIDTH, 0);
  roadGrad.addColorStop(0, theme.road);
  roadGrad.addColorStop(0.5, lighten(theme.road, 15));
  roadGrad.addColorStop(1, theme.road);
  ctx.fillStyle = roadGrad;
  ctx.fillRect(ROAD_LEFT, 0, LANE_COUNT * LANE_WIDTH, H);

  // Perspective lines (subtle)
  const centerX = W / 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.02)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const spread = (i - 3.5) * 30;
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX + spread * 3, H);
    ctx.stroke();
  }

  // Neon road edges
  const edgeHue = (gameTime * 60 + theme.edge) % 360;
  const leftGrad = ctx.createLinearGradient(0, 0, 0, H);
  leftGrad.addColorStop(0, `hsl(${edgeHue}, 100%, 60%)`);
  leftGrad.addColorStop(0.5, `hsl(${(edgeHue+120)%360}, 100%, 60%)`);
  leftGrad.addColorStop(1, `hsl(${(edgeHue+240)%360}, 100%, 60%)`);
  ctx.fillStyle = leftGrad;
  ctx.fillRect(ROAD_LEFT - 4, 0, 4, H);
  ctx.fillRect(ROAD_LEFT + LANE_COUNT * LANE_WIDTH, 0, 4, H);

  ctx.shadowColor = `hsl(${edgeHue}, 100%, 60%)`;
  ctx.shadowBlur = 15;
  ctx.fillRect(ROAD_LEFT - 4, 0, 4, H);
  ctx.fillRect(ROAD_LEFT + LANE_COUNT * LANE_WIDTH, 0, 4, H);
  ctx.shadowBlur = 0;

  // Lane dashes
  ctx.lineWidth = 2;
  ctx.setLineDash([30, 20]);
  ctx.lineDashOffset = -roadOffset;
  for (let i = 1; i < LANE_COUNT; i++) {
    const lx = ROAD_LEFT + i * LANE_WIDTH;
    ctx.strokeStyle = `hsla(${(edgeHue + i * 50) % 360}, 60%, 50%, 0.2)`;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, H);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function lighten(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0xff) + amount);
  const b = Math.min(255, (num & 0xff) + amount);
  return `rgb(${r},${g},${b})`;
}

// Particles
function burst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 1.5 + Math.random() * 4;
    particles.push({
      x, y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      life: 1,
      color,
      size: 2 + Math.random() * 5
    });
  }
}

function burstRainbow(x, y, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 2 + Math.random() * 5;
    particles.push({
      x, y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      life: 1,
      color: `hsl(${Math.random()*360}, 100%, 65%)`,
      size: 2 + Math.random() * 6
    });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy;
    p.life -= dt * 2;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function drawParticles(ctx) {
  particles.forEach(p => {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

// Trail
function updateTrail(x, y, vehicleH, dt) {
  trail.push({ x: x, y: y + vehicleH / 2, life: 1 });
  if (trail.length > 20) trail.shift();
  for (let i = trail.length - 1; i >= 0; i--) {
    trail[i].life -= dt * 3;
    if (trail[i].life <= 0) trail.splice(i, 1);
  }
}

function drawTrail(ctx, hue) {
  for (let i = 0; i < trail.length; i++) {
    const t = trail[i];
    const alpha = t.life * 0.4;
    ctx.fillStyle = `hsla(${hue + i * 2}, 100%, 60%, ${alpha})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 3 + t.life * 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Score popups
function addScorePopup(x, y, text, color) {
  const container = document.getElementById('gameContainer');
  const el = document.createElement('div');
  el.className = 'score-popup';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  if (color) el.style.color = color;
  container.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

// Obstacle drawing
function drawObstacle(ctx, ob) {
  ctx.shadowColor = ob.glowColor;
  ctx.shadowBlur = 12;
  ctx.fillStyle = ob.color;
  roundRect(ctx, ob.x - ob.w/2, ob.y - ob.h/2, ob.w, ob.h, 6);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Windshield
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  const wy = ob.type === 'bus' ? ob.y - ob.h/2 + 14 : ob.y - ob.h/2 + 8;
  roundRect(ctx, ob.x - ob.w/2 + 6, wy, ob.w - 12, 14, 3);
  ctx.fill();
  // Taillights
  ctx.fillStyle = '#ff3333';
  ctx.shadowColor = '#ff0000';
  ctx.shadowBlur = 6;
  ctx.fillRect(ob.x - ob.w/2 + 3, ob.y + ob.h/2 - 6, 6, 4);
  ctx.fillRect(ob.x + ob.w/2 - 9, ob.y + ob.h/2 - 6, 6, 4);
  ctx.shadowBlur = 0;
  // Top accent
  ctx.fillStyle = `hsla(${ob.hue}, 80%, 75%, 0.3)`;
  roundRect(ctx, ob.x - ob.w/2 + 3, ob.y - ob.h/2 + 3, ob.w - 6, 6, 2);
  ctx.fill();

  // Police siren
  if (ob.type === 'police') {
    const flash = Math.sin(Date.now() * 0.02) > 0;
    ctx.fillStyle = flash ? '#ff0000' : '#0044ff';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 10;
    ctx.fillRect(ob.x - 6, ob.y - ob.h/2, 5, 5);
    ctx.fillStyle = flash ? '#0044ff' : '#ff0000';
    ctx.fillRect(ob.x + 1, ob.y - ob.h/2, 5, 5);
    ctx.shadowBlur = 0;
  }
}

function drawCoin(ctx, c) {
  c.pulse += 0.05;
  const scale = 1 + 0.15 * Math.sin(c.pulse);
  const r = c.r * scale;
  ctx.fillStyle = 'rgba(255,215,0,0.15)';
  ctx.beginPath();
  ctx.arc(c.x, c.y, r + 8, 0, Math.PI * 2);
  ctx.fill();
  const coinGrad = ctx.createRadialGradient(c.x - 3, c.y - 3, 0, c.x, c.y, r);
  coinGrad.addColorStop(0, '#ffee88');
  coinGrad.addColorStop(0.7, '#ffd700');
  coinGrad.addColorStop(1, '#cc9900');
  ctx.fillStyle = coinGrad;
  ctx.shadowColor = '#ffd700';
  ctx.shadowBlur = 15;
  ctx.beginPath();
  ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#886600';
  ctx.font = `bold ${Math.round(14 * scale)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('\u26a1', c.x, c.y);
}

function resetRenderer() {
  particles = [];
  trail = [];
}
