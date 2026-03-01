// ─── AUDIO ENGINE (Web Audio API) ───
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx;
let soundEnabled = true;

function initAudio() {
  if (!audioCtx) audioCtx = new AudioCtx();
}

function playTone(freq, dur, type = 'square', vol = 0.12) {
  if (!soundEnabled || !audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

function sfxCoin() {
  playTone(880, 0.1, 'sine', 0.15);
  setTimeout(() => playTone(1320, 0.12, 'sine', 0.12), 60);
}

function sfxTransform() {
  playTone(220, 0.15, 'sawtooth', 0.1);
  setTimeout(() => playTone(440, 0.15, 'sawtooth', 0.1), 80);
  setTimeout(() => playTone(880, 0.2, 'sawtooth', 0.08), 160);
}

function sfxShield() {
  playTone(300, 0.2, 'triangle', 0.15);
  playTone(150, 0.3, 'sine', 0.1);
}

function sfxCrash() {
  if (!soundEnabled || !audioCtx) return;
  const bufSize = audioCtx.sampleRate * 0.3;
  const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
  const src = audioCtx.createBufferSource();
  const gain = audioCtx.createGain();
  src.buffer = buf;
  gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
  src.connect(gain);
  gain.connect(audioCtx.destination);
  src.start();
}

function sfxLaneSwitch() {
  playTone(600, 0.05, 'sine', 0.06);
}

function sfxStart() {
  [523, 659, 784, 1047].forEach((f, i) => {
    setTimeout(() => playTone(f, 0.15, 'sine', 0.1), i * 100);
  });
}

function sfxNitro() {
  playTone(100, 0.3, 'sawtooth', 0.15);
  setTimeout(() => playTone(150, 0.2, 'sawtooth', 0.12), 100);
}

function sfxPowerup() {
  playTone(660, 0.1, 'sine', 0.12);
  setTimeout(() => playTone(880, 0.1, 'sine', 0.1), 80);
  setTimeout(() => playTone(1100, 0.15, 'sine', 0.08), 160);
}

function sfxNearMiss() {
  playTone(1200, 0.08, 'sine', 0.06);
}

function sfxLifeLost() {
  playTone(200, 0.3, 'square', 0.12);
  setTimeout(() => playTone(150, 0.3, 'square', 0.1), 150);
}
