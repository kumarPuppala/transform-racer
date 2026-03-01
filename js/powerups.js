// ─── POWER-UP TYPES & LOGIC ───
const POWERUP_TYPES = {
  magnet: {
    name: 'MAGNET',
    color: '#ff44ff',
    icon: 'M',
    duration: 5,
    description: 'Attracts coins'
  },
  slowmo: {
    name: 'SLOW-MO',
    color: '#44aaff',
    icon: 'S',
    duration: 4,
    description: 'Slows obstacles'
  },
  extralife: {
    name: 'EXTRA LIFE',
    color: '#ff4444',
    icon: '+',
    duration: 0,
    description: '+1 Life'
  },
  energy: {
    name: 'ENERGY ORB',
    color: '#aa55ff',
    icon: 'E',
    duration: 0,
    description: '+25 Energy'
  }
};

let activePowerups = {}; // { type: timeRemaining }

function spawnPowerup(laneX, y) {
  const types = ['magnet', 'slowmo', 'extralife', 'energy'];
  const weights = [0.3, 0.25, 0.15, 0.3];
  let r = Math.random();
  let type = types[0];
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) { type = types[i]; break; }
  }
  const p = POWERUP_TYPES[type];
  return {
    x: laneX, y: y,
    type: type,
    color: p.color,
    icon: p.icon,
    r: 16,
    pulse: Math.random() * Math.PI * 2
  };
}

function drawPowerup(ctx, p, gameTime) {
  p.pulse += 0.06;
  const scale = 1 + 0.12 * Math.sin(p.pulse);
  const r = p.r * scale;

  // Glow trail
  ctx.fillStyle = p.color + '22';
  ctx.beginPath();
  ctx.arc(p.x, p.y, r + 12, 0, Math.PI * 2);
  ctx.fill();

  // Outer ring
  ctx.strokeStyle = p.color + '88';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r + 6, 0, Math.PI * 2);
  ctx.stroke();

  // Main body
  ctx.shadowColor = p.color;
  ctx.shadowBlur = 15;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Icon
  ctx.fillStyle = '#fff';
  ctx.font = `bold ${Math.round(14 * scale)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(p.icon, p.x, p.y);
}

function updateActivePowerups(dt) {
  for (const type in activePowerups) {
    activePowerups[type] -= dt;
    if (activePowerups[type] <= 0) {
      delete activePowerups[type];
    }
  }
}

function isPowerupActive(type) {
  return activePowerups[type] && activePowerups[type] > 0;
}

function activatePowerup(type) {
  const p = POWERUP_TYPES[type];
  if (p.duration > 0) {
    activePowerups[type] = p.duration;
  }
}
