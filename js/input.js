// ─── INPUT HANDLING ───
const keys = {};
let touchStartX = 0;
let touchStartY = 0;
let transformRequested = false;
let nitroRequested = false;

document.addEventListener('keydown', e => {
  keys[e.key] = true;

  if (!window.gameState || !window.gameState.playing) return;

  if ((e.key === 'ArrowLeft' || e.key === 'a') && window.gameState.player.lane > 0) {
    window.gameState.player.lane--;
    sfxLaneSwitch();
    e.preventDefault();
  }
  if ((e.key === 'ArrowRight' || e.key === 'd') && window.gameState.player.lane < window.gameState.LANE_COUNT - 1) {
    window.gameState.player.lane++;
    sfxLaneSwitch();
    e.preventDefault();
  }
  if (e.key === ' ' || e.key === 'ArrowUp') {
    transformRequested = true;
    e.preventDefault();
  }
  if (e.key === 'Shift' || e.key === 'ArrowDown') {
    nitroRequested = true;
    e.preventDefault();
  }
});

document.addEventListener('keyup', e => {
  keys[e.key] = false;
});

// Touch controls
const gameCanvas = document.getElementById('game');

gameCanvas.addEventListener('touchstart', e => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
  e.preventDefault();
}, { passive: false });

gameCanvas.addEventListener('touchend', e => {
  if (!window.gameState || !window.gameState.playing) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  if (absDx < 15 && absDy < 15) {
    // Tap = transform
    transformRequested = true;
  } else if (absDy > absDx && dy < -30) {
    // Swipe up = nitro
    nitroRequested = true;
  } else if (absDx > 30) {
    if (dx < 0 && window.gameState.player.lane > 0) {
      window.gameState.player.lane--;
      sfxLaneSwitch();
    }
    if (dx > 0 && window.gameState.player.lane < window.gameState.LANE_COUNT - 1) {
      window.gameState.player.lane++;
      sfxLaneSwitch();
    }
  }
  e.preventDefault();
}, { passive: false });

function consumeTransform() {
  if (transformRequested) {
    transformRequested = false;
    return true;
  }
  return false;
}

function consumeNitro() {
  if (nitroRequested) {
    nitroRequested = false;
    return true;
  }
  return false;
}
