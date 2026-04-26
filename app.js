const clockEl  = document.getElementById('clock');
const alarmInput = document.getElementById('alarm-time');
const setBtn    = document.getElementById('set-btn');
const clearBtn  = document.getElementById('clear-btn');
const statusEl  = document.getElementById('status');
const ringingEl = document.getElementById('alarm-ringing');
const stopBtn   = document.getElementById('stop-btn');

let alarmTime   = null;
let audioCtx    = null;
let ringingNodes = [];

function pad(n) {
  return String(n).padStart(2, '0');
}

function updateClock() {
  const now = new Date();
  clockEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  if (alarmTime) {
    const hh = pad(now.getHours());
    const mm = pad(now.getMinutes());
    if (`${hh}:${mm}` === alarmTime && now.getSeconds() === 0) {
      triggerAlarm();
    }
  }
}

function beep(ctx, freq, startTime, duration) {
  const osc   = ctx.createOscillator();
  const gain  = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.setValueAtTime(0.4, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.start(startTime);
  osc.stop(startTime + duration);
  ringingNodes.push(osc);
}

function startSound() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const now = audioCtx.currentTime;
  const pattern = [880, 1100, 880, 1100];
  pattern.forEach((freq, i) => {
    beep(audioCtx, freq, now + i * 0.4, 0.35);
  });
  // loop
  ringingNodes.intervalId = setInterval(() => {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    pattern.forEach((freq, i) => beep(audioCtx, freq, t + i * 0.4, 0.35));
  }, pattern.length * 400);
}

function stopSound() {
  if (ringingNodes.intervalId) {
    clearInterval(ringingNodes.intervalId);
  }
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
  ringingNodes = [];
}

function triggerAlarm() {
  ringingEl.classList.remove('hidden');
  statusEl.textContent = '🔔 アラームが鳴っています！';
  statusEl.classList.add('active');
  startSound();
}

setBtn.addEventListener('click', () => {
  const val = alarmInput.value;
  if (!val) return;
  alarmTime = val;
  statusEl.textContent = `アラーム設定済み: ${val}`;
  statusEl.classList.add('active');
  clearBtn.disabled = false;
  setBtn.disabled = true;
});

clearBtn.addEventListener('click', () => {
  alarmTime = null;
  alarmInput.value = '';
  statusEl.textContent = 'アラームは設定されていません';
  statusEl.classList.remove('active');
  clearBtn.disabled = true;
  setBtn.disabled = false;
  ringingEl.classList.add('hidden');
  stopSound();
});

stopBtn.addEventListener('click', () => {
  stopSound();
  ringingEl.classList.add('hidden');
  alarmTime = null;
  alarmInput.value = '';
  statusEl.textContent = 'アラームを止めました';
  statusEl.classList.remove('active');
  clearBtn.disabled = true;
  setBtn.disabled = false;
});

setInterval(updateClock, 1000);
updateClock();
