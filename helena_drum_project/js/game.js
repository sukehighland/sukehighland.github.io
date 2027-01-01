// Main game loop, falling-tile renderer, scoring, and multi-touch/keyboard input
(function () {
  const { PAD_INFO, SECTIONS, buildNotes } = window.HelenaChart;
  const drumSynth = window.HelenaAudio;

  const LEAD_IN_SEC = 1.65;
  const PERFECT_WIN = 0.085;
  const GREAT_WIN = 0.145;
  const GOOD_WIN = 0.210;

  let NOTES = buildNotes();

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const audioEl = document.getElementById("songAudio");
  const progressFill = document.getElementById("progressFill");
  const scoreDisplay = document.getElementById("scoreDisplay");
  const comboBadge = document.getElementById("comboBadge");
  const sectionPill = document.getElementById("sectionPill");
  const startOverlay = document.getElementById("startOverlay");
  const resultOverlay = document.getElementById("resultOverlay");
  const playStartBtn = document.getElementById("playStartBtn");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const restartBtn = document.getElementById("restartBtn");
  const bpmBtn = document.getElementById("bpmBtn");
  const bpmVal = document.getElementById("bpmVal");
  const autoBtn = document.getElementById("autoBtn");
  const autoState = document.getElementById("autoState");
  const syncOffset = document.getElementById("syncOffset");
  const offsetVal = document.getElementById("offsetVal");
  const audioFileInput = document.getElementById("audioFileInput");
  const audioStatus = document.getElementById("audioStatus");

  let running = false;
  let autoMode = false;
  const speedList = [1.0, 0.85, 0.75, 1.1];
  let speedIdx = 0;
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let counts = { perfect: 0, great: 0, good: 0, miss: 0 };
  let popups = [];
  let laneFlash = [0, 0, 0, 0];
  let rafId = null;

  audioEl.volume = 0.85;

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("load", resizeCanvas);
  resizeCanvas();

  function flashPad(pad) {
    document.querySelectorAll(`.pad[data-pad="${pad}"]`).forEach(el => {
      el.classList.remove("hit");
      void el.offsetWidth;
      el.classList.add("hit");
      setTimeout(() => el.classList.remove("hit"), 110);
    });
  }

  function addPopup(lane, text, color) {
    popups.push({ lane, text, color, life: 1.0 });
  }

  function updateHud() {
    scoreDisplay.textContent = score;
    if (combo >= 3) {
      comboBadge.textContent = `${combo}x COMBO`;
      comboBadge.classList.remove("hidden");
    } else {
      comboBadge.classList.add("hidden");
    }
  }

  function registerHit(pad) {
    drumSynth.play(pad);
    flashPad(pad);
    if (!running) return;
    const lane = PAD_INFO[pad].lane;
    laneFlash[lane] = 1.0;

    const now = audioEl.currentTime + Number(syncOffset.value) / 1000;
    let best = null;
    let bestDiff = 999;

    for (let i = 0; i < NOTES.length; i++) {
      const n = NOTES[i];
      if (n.state !== "pending" || n.lane !== lane) continue;
      const diff = Math.abs(n.time - now);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = n;
      }
      if (n.time - now > GOOD_WIN + 0.05) break;
    }

    if (best && bestDiff <= GOOD_WIN) {
      best.state = "hit";
      combo++;
      if (combo > maxCombo) maxCombo = combo;
      if (bestDiff <= PERFECT_WIN) {
        counts.perfect++;
        score += 300;
        addPopup(lane, "PERFECT", "#38bdf8");
      } else if (bestDiff <= GREAT_WIN) {
        counts.great++;
        score += 200;
        addPopup(lane, "GREAT", "#4ade80");
      } else {
        counts.good++;
        score += 100;
        addPopup(lane, "GOOD", "#facc15");
      }
      updateHud();
    }
  }

  function resetGame() {
    score = 0;
    combo = 0;
    maxCombo = 0;
    counts = { perfect: 0, great: 0, good: 0, miss: 0 };
    popups = [];
    laneFlash = [0, 0, 0, 0];
    NOTES.forEach(n => { n.state = "pending"; });
    audioEl.currentTime = 0;
    updateHud();
  }

  function showResults() {
    running = false;
    cancelAnimationFrame(rafId);
    const total = counts.perfect + counts.great + counts.good + counts.miss;
    const acc = total ? Math.round(((counts.perfect + counts.great * 0.8 + counts.good * 0.5) / total) * 100) : 0;
    const rank = acc >= 92 ? "S" : acc >= 80 ? "A" : acc >= 65 ? "B" : "C";
    document.getElementById("rankDisplay").textContent = rank;
    document.getElementById("finalScore").textContent = score.toLocaleString("id-ID");
    document.getElementById("resAcc").textContent = acc + "%";
    document.getElementById("resCombo").textContent = maxCombo;
    document.getElementById("resPerf").textContent = counts.perfect;
    document.getElementById("resGreat").textContent = counts.great;
    document.getElementById("resGood").textContent = counts.good;
    document.getElementById("resMiss").textContent = counts.miss;
    resultOverlay.classList.remove("hidden");
  }

  function loop() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const laneW = w / 4;
    const hitY = h - 22;
    const now = audioEl.currentTime + Number(syncOffset.value) / 1000;
    const dur = audioEl.duration || 210;

    progressFill.style.width = Math.min(100, (audioEl.currentTime / dur) * 100) + "%";
    const curSec = SECTIONS.find(s => now >= s.start && now < s.end);
    sectionPill.textContent = curSec ? `${curSec.label} · 126 BPM` : "Helena · 126 BPM";

    ctx.clearRect(0, 0, w, h);

    // Draw lanes & flash
    for (let i = 0; i < 4; i++) {
      const x = i * laneW;
      if (laneFlash[i] > 0.01) {
        ctx.fillStyle = `rgba(255,255,255,${laneFlash[i] * 0.16})`;
        ctx.fillRect(x, 0, laneW, h);
        laneFlash[i] *= 0.85;
      }
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Draw falling tiles
    for (let i = 0; i < NOTES.length; i++) {
      const n = NOTES[i];
      if (n.state !== "pending") continue;
      const dt = n.time - now;

      if (autoMode && running && dt <= 0.015) {
        n.state = "hit";
        drumSynth.play(n.pad);
        flashPad(n.pad);
        laneFlash[n.lane] = 0.85;
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        counts.perfect++;
        score += 300;
        addPopup(n.lane, "AUTO", "#38bdf8");
        updateHud();
        continue;
      }

      if (!autoMode && running && dt < -GOOD_WIN) {
        n.state = "miss";
        combo = 0;
        counts.miss++;
        addPopup(n.lane, "MISS", "#f43f5e");
        updateHud();
        continue;
      }

      if (dt > LEAD_IN_SEC || dt < -0.22) continue;
      const progress = 1 - dt / LEAD_IN_SEC;
      const y = progress * hitY;
      const x = n.lane * laneW + 5;
      const nw = laneW - 10;
      const nh = Math.max(12, h * 0.04);

      ctx.fillStyle = n.color;
      ctx.shadowColor = n.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(x, y - nh / 2, nw, nh, 6);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(x + 6, y - nh / 2 + 2, nw - 12, 3);
    }

    // Hit line
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, hitY);
    ctx.lineTo(w, hitY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.life -= 0.045;
      if (p.life <= 0) {
        popups.splice(i, 1);
        continue;
      }
      const px = p.lane * laneW + laneW / 2;
      const py = hitY - 14 - (1 - p.life) * 28;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.font = "900 17px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(0,0,0,0.85)";
      ctx.strokeText(p.text, px, py);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, px, py);
      ctx.restore();
    }

    if (running) rafId = requestAnimationFrame(loop);
  }

  function startGame() {
    drumSynth.ensure();
    if (!audioEl.src) return;
    startOverlay.classList.add("hidden");
    resultOverlay.classList.add("hidden");
    audioEl.playbackRate = speedList[speedIdx];
    audioEl.play().then(() => {
      running = true;
      pauseBtn.textContent = "⏸";
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    }).catch(() => {
      startOverlay.classList.remove("hidden");
    });
  }

  playStartBtn.addEventListener("click", () => {
    if (audioEl.currentTime === 0 || audioEl.ended) resetGame();
    startGame();
  });
  playAgainBtn.addEventListener("click", () => {
    resetGame();
    startGame();
  });
  pauseBtn.addEventListener("click", () => {
    if (running) {
      audioEl.pause();
      running = false;
      cancelAnimationFrame(rafId);
      pauseBtn.textContent = "▶";
      playStartBtn.textContent = "▶ LANJUTKAN";
      startOverlay.classList.remove("hidden");
    } else {
      startGame();
    }
  });
  restartBtn.addEventListener("click", () => {
    resetGame();
    if (running) {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    } else {
      startGame();
    }
  });
  audioEl.addEventListener("ended", showResults);

  bpmBtn.addEventListener("click", () => {
    speedIdx = (speedIdx + 1) % speedList.length;
    const rate = speedList[speedIdx];
    audioEl.playbackRate = rate;
    bpmVal.textContent = Math.round(rate * 100) + "%";
  });

  autoBtn.addEventListener("click", () => {
    autoMode = !autoMode;
    autoBtn.classList.toggle("active", autoMode);
    autoState.textContent = autoMode ? "ON" : "OFF";
  });

  syncOffset.addEventListener("input", () => {
    const v = Number(syncOffset.value);
    offsetVal.textContent = (v > 0 ? "+" : "") + v + " ms";
  });

  if (audioFileInput) {
    audioFileInput.addEventListener("change", e => {
      const file = e.target.files[0];
      if (!file) return;
      audioEl.src = URL.createObjectURL(file);
      if (audioStatus) audioStatus.textContent = `File aktif: ${file.name}`;
      resetGame();
    });
  }

  document.querySelectorAll(".pad").forEach(el => {
    el.addEventListener("pointerdown", e => {
      e.preventDefault();
      registerHit(el.dataset.pad);
    });
  });

  const KEY_MAP = {
    q: "crash", a: "hh", j: "hh", s: "kick", " ": "kick",
    d: "snare", f: "tom", k: "floor", l: "ride"
  };
  window.addEventListener("keydown", e => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (KEY_MAP[k]) {
      e.preventDefault();
      registerHit(KEY_MAP[k]);
    }
  });
})();
