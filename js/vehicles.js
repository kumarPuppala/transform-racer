// ─── VEHICLE DEFINITIONS ───
const VEHICLES = [
  {
    name: 'BIKE',
    color: '#ff6ec7',
    glowColor: '#ff6ec7',
    w: 24, h: 60,
    shields: 0,
    special: 'Slim hitbox',
    speedMult: 1.0
  },
  {
    name: 'CAR',
    color: '#00e5ff',
    glowColor: '#00e5ff',
    w: 40, h: 68,
    shields: 1,
    special: 'Shield (1 hit)',
    speedMult: 1.0
  },
  {
    name: 'SPORTS CAR',
    color: '#ff8800',
    glowColor: '#ff8800',
    w: 38, h: 65,
    shields: 1,
    special: 'Speed boost + shield',
    speedMult: 1.15
  },
  {
    name: 'TRUCK',
    color: '#00ff88',
    glowColor: '#00ff88',
    w: 48, h: 80,
    shields: 2,
    special: '2 shields, destroys obstacles',
    speedMult: 0.9
  }
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawVehicle(ctx, type, x, y, shieldsRemaining, gameTime, scale) {
  scale = scale || 1;
  ctx.save();
  if (scale !== 1) {
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(-x, -y);
  }

  const v = VEHICLES[type];
  const w = v.w, h = v.h;

  if (type === 0) drawBike(ctx, x, y, w, h, v, gameTime);
  else if (type === 1) drawCar(ctx, x, y, w, h, v, gameTime);
  else if (type === 2) drawSportsCar(ctx, x, y, w, h, v, gameTime);
  else if (type === 3) drawTruck(ctx, x, y, w, h, v, gameTime);

  // Draw shield rings
  if (shieldsRemaining > 0) {
    for (let i = 0; i < shieldsRemaining; i++) {
      const radius = Math.max(w, h) / 2 + 10 + i * 8;
      const pulse = 0.3 + 0.15 * Math.sin(gameTime * 4 + i);
      ctx.strokeStyle = `rgba(${hexToRgb(v.color)},${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3), 16);
  const g = parseInt(hex.slice(3,5), 16);
  const b = parseInt(hex.slice(5,7), 16);
  return `${r},${g},${b}`;
}

function drawBike(ctx, x, y, w, h, v, gt) {
  ctx.shadowColor = v.glowColor;
  ctx.shadowBlur = 20;
  const grad = ctx.createLinearGradient(x - w/2, y - h/2, x + w/2, y + h/2);
  grad.addColorStop(0, '#ff6ec7');
  grad.addColorStop(0.5, '#cc3399');
  grad.addColorStop(1, '#991166');
  ctx.fillStyle = grad;
  roundRect(ctx, x - w/2, y - h/2, w, h, 6);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Seat
  ctx.fillStyle = '#660044';
  roundRect(ctx, x - 8, y - 5, 16, 20, 3);
  ctx.fill();
  // Headlight
  ctx.fillStyle = '#fff';
  ctx.shadowColor = '#fff';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(x, y - h/2 + 6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Wheels
  ctx.fillStyle = '#222';
  ctx.strokeStyle = '#666';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(x, y - h/2 + 2, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y + h/2 - 2, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // Speed lines
  for (let i = 0; i < 4; i++) {
    const lx = x - 18 + i * 12;
    const len = 12 + Math.random() * 15;
    ctx.strokeStyle = `rgba(255,110,199,${0.2 + Math.random() * 0.3})`;
    ctx.lineWidth = 1 + Math.random();
    ctx.beginPath();
    ctx.moveTo(lx, y + h/2);
    ctx.lineTo(lx, y + h/2 + len);
    ctx.stroke();
  }
}

function drawCar(ctx, x, y, w, h, v, gt) {
  ctx.shadowColor = v.glowColor;
  ctx.shadowBlur = 20;
  const grad = ctx.createLinearGradient(x - w/2, y - h/2, x + w/2, y + h/2);
  grad.addColorStop(0, '#00e5ff');
  grad.addColorStop(0.5, '#0099cc');
  grad.addColorStop(1, '#006688');
  ctx.fillStyle = grad;
  roundRect(ctx, x - w/2, y - h/2, w, h, 8);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Windshield
  ctx.fillStyle = '#003344';
  roundRect(ctx, x - 14, y - h/2 + 10, 28, 18, 4);
  ctx.fill();
  // Headlights
  ctx.fillStyle = '#fff';
  ctx.shadowColor = '#fff';
  ctx.shadowBlur = 10;
  ctx.fillRect(x - w/2 + 4, y - h/2 + 2, 8, 5);
  ctx.fillRect(x + w/2 - 12, y - h/2 + 2, 8, 5);
  ctx.shadowBlur = 0;
  // Taillights
  ctx.fillStyle = '#ff3333';
  ctx.shadowColor = '#ff3333';
  ctx.shadowBlur = 8;
  ctx.fillRect(x - w/2 + 4, y + h/2 - 7, 8, 5);
  ctx.fillRect(x + w/2 - 12, y + h/2 - 7, 8, 5);
  ctx.shadowBlur = 0;
  // Stripes
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(x - 3, y - h/2, 6, h);
}

function drawSportsCar(ctx, x, y, w, h, v, gt) {
  ctx.shadowColor = v.glowColor;
  ctx.shadowBlur = 22;
  const grad = ctx.createLinearGradient(x - w/2, y - h/2, x + w/2, y + h/2);
  grad.addColorStop(0, '#ff8800');
  grad.addColorStop(0.5, '#cc5500');
  grad.addColorStop(1, '#993300');
  ctx.fillStyle = grad;
  // Sleeker shape
  roundRect(ctx, x - w/2, y - h/2, w, h, 10);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Windshield (larger)
  ctx.fillStyle = '#331a00';
  roundRect(ctx, x - 15, y - h/2 + 8, 30, 16, 5);
  ctx.fill();
  // Headlights
  ctx.fillStyle = '#fff';
  ctx.shadowColor = '#ffaa00';
  ctx.shadowBlur = 12;
  ctx.fillRect(x - w/2 + 3, y - h/2 + 2, 10, 4);
  ctx.fillRect(x + w/2 - 13, y - h/2 + 2, 10, 4);
  ctx.shadowBlur = 0;
  // Taillights
  ctx.fillStyle = '#ff3333';
  ctx.shadowColor = '#ff0000';
  ctx.shadowBlur = 8;
  ctx.fillRect(x - w/2 + 3, y + h/2 - 6, 10, 4);
  ctx.fillRect(x + w/2 - 13, y + h/2 - 6, 10, 4);
  ctx.shadowBlur = 0;
  // Double racing stripes
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x - 7, y - h/2, 4, h);
  ctx.fillRect(x + 3, y - h/2, 4, h);
  // Flame accents at speed
  const flicker = Math.sin(gt * 20) * 0.5 + 0.5;
  ctx.fillStyle = `rgba(255,100,0,${0.15 + flicker * 0.15})`;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + h/2);
  ctx.lineTo(x, y + h/2 + 8 + flicker * 6);
  ctx.lineTo(x + 8, y + h/2);
  ctx.fill();
}

function drawTruck(ctx, x, y, w, h, v, gt) {
  ctx.shadowColor = v.glowColor;
  ctx.shadowBlur = 18;
  const grad = ctx.createLinearGradient(x - w/2, y - h/2, x + w/2, y + h/2);
  grad.addColorStop(0, '#00ff88');
  grad.addColorStop(0.5, '#00bb55');
  grad.addColorStop(1, '#008833');
  ctx.fillStyle = grad;
  roundRect(ctx, x - w/2, y - h/2, w, h, 6);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Cab windshield
  ctx.fillStyle = '#003311';
  roundRect(ctx, x - 18, y - h/2 + 8, 36, 16, 4);
  ctx.fill();
  // Cargo area division
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - w/2 + 4, y - h/2 + 28);
  ctx.lineTo(x + w/2 - 4, y - h/2 + 28);
  ctx.stroke();
  // Headlights
  ctx.fillStyle = '#fff';
  ctx.shadowColor = '#fff';
  ctx.shadowBlur = 10;
  ctx.fillRect(x - w/2 + 4, y - h/2 + 2, 10, 6);
  ctx.fillRect(x + w/2 - 14, y - h/2 + 2, 10, 6);
  ctx.shadowBlur = 0;
  // Taillights
  ctx.fillStyle = '#ff3333';
  ctx.shadowColor = '#ff0000';
  ctx.shadowBlur = 8;
  ctx.fillRect(x - w/2 + 4, y + h/2 - 8, 10, 6);
  ctx.fillRect(x + w/2 - 14, y + h/2 - 8, 10, 6);
  ctx.shadowBlur = 0;
  // Bull bar
  ctx.strokeStyle = '#66ffaa';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - w/2 + 2, y - h/2);
  ctx.lineTo(x + w/2 - 2, y - h/2);
  ctx.stroke();
}
