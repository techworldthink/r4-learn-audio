/* Interactive Physics & Graph Simulators for R4 Acoustics Lab */
(function () {
  const TAU = Math.PI * 2;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function drawWrappedText(ctx, text, x, y, maxW, lineH) {
    const words = text.split(" ");
    let line = "";
    let cy = y;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, cy);
        line = words[i];
        cy += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, cy);
  }

  function formatHz(hz) {
    if (hz >= 1000) {
      const k = hz / 1000;
      return (k >= 10 ? k.toFixed(1) : k.toFixed(2).replace(/\.?0+$/, "")) + " kHz";
    }
    return Math.round(hz) + " Hz";
  }

  // Logarithmic slider mapping (0..1000 <-> 20..20000 Hz)
  function sliderToLogFreq(val, minF = 20, maxF = 20000) {
    const t = clamp(val / 1000, 0, 1);
    return minF * Math.pow(maxF / minF, t);
  }

  function logFreqToSlider(freq, minF = 20, maxF = 20000) {
    const t = Math.log(clamp(freq, minF, maxF) / minF) / Math.log(maxF / minF);
    return Math.round(t * 1000);
  }

  function setupCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(200, Math.floor(rect.width));
    const h = Math.max(120, Math.floor(rect.height));
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function freqToX(f, x0, x1, minF = 20, maxF = 20000) {
    const t = Math.log10(clamp(f, minF, maxF) / minF) / Math.log10(maxF / minF);
    return x0 + t * (x1 - x0);
  }

  function dbToY(db, y0, y1, minDb = -30, maxDb = 6) {
    const t = (clamp(db, minDb, maxDb) - minDb) / (maxDb - minDb);
    return y1 - t * (y1 - y0);
  }

  function lpMagDb(f, fc, order) {
    const ratio = f / fc;
    return -10 * Math.log10(1 + Math.pow(ratio, 2 * order));
  }

  function hpMagDb(f, fc, order) {
    const ratio = fc / Math.max(1, f);
    return -10 * Math.log10(1 + Math.pow(ratio, 2 * order));
  }

  function drawFreqGrid(ctx, pad, w, h, minDb = -30, maxDb = 6, minF = 20, maxF = 20000) {
    const x0 = pad.l;
    const x1 = w - pad.r;
    const y0 = pad.t;
    const y1 = h - pad.b;

    ctx.save();
    ctx.lineWidth = 1;
    ctx.font = "11px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    const freqs = [20, 30, 50, 100, 200, 300, 500, 1000, 2000, 3000, 5000, 10000, 20000];
    freqs.forEach((f) => {
      if (f < minF || f > maxF) return;
      const x = freqToX(f, x0, x1, minF, maxF);
      const isMajor = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].includes(f);
      ctx.strokeStyle = isMajor ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.04)";
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y1);
      ctx.stroke();

      if (isMajor) {
        ctx.fillStyle = "rgba(148,163,184,0.85)";
        const lbl = f >= 1000 ? f / 1000 + "k" : String(f);
        ctx.fillText(lbl, x, y1 + 6);
      }
    });

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let db = minDb; db <= maxDb; db += 6) {
      const y = dbToY(db, y0, y1, minDb, maxDb);
      ctx.strokeStyle = db === 0 ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.06)";
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();
      ctx.fillStyle = db === 0 ? "#e2e8f0" : "rgba(148,163,184,0.75)";
      ctx.fillText((db > 0 ? "+" : "") + db + "dB", x0 - 7, y);
    }

    // -3 dB reference line
    if (-3 >= minDb && -3 <= maxDb) {
      const y3 = dbToY(-3, y0, y1, minDb, maxDb);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(251,146,60,0.32)";
      ctx.beginPath();
      ctx.moveTo(x0, y3);
      ctx.lineTo(x1, y3);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    ctx.restore();
  }

  function drawSpeakerCutaway(ctx, cx, cy, size, excursionPx, options = {}) {
    const {
      color = "#22d3ee",
      label = "",
      subLabel = "",
      breakup = 0, // 0..1 flex ripple
      phase = 0,
      danger = false,
      isTweeter = false
    } = options;

    ctx.save();
    const r = size;
    const magnetW = r * 0.42;
    const magnetH = r * 0.56;
    const backX = cx - r * 0.68;

    // Magnet & Yoke
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = danger ? "#f43f5e" : "rgba(255,255,255,0.2)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(backX, cy - magnetH / 2, magnetW, magnetH, 5);
    ctx.fill();
    ctx.stroke();

    // Basket frame
    ctx.strokeStyle = "rgba(148,163,184,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(backX + magnetW, cy - magnetH * 0.35);
    ctx.lineTo(cx + r * 0.18, cy - r * 0.88);
    ctx.moveTo(backX + magnetW, cy + magnetH * 0.35);
    ctx.lineTo(cx + r * 0.18, cy + r * 0.88);
    ctx.stroke();

    // Voice coil
    const coilX = backX + magnetW - 4 + excursionPx;
    ctx.fillStyle = danger ? "#f43f5e" : "#fb923c";
    ctx.fillRect(coilX, cy - r * 0.22, r * 0.24, r * 0.44);

    // Spider
    ctx.strokeStyle = "rgba(251,146,60,0.6)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(backX + magnetW + 4, cy - magnetH * 0.34);
    ctx.lineTo(coilX + r * 0.18, cy - r * 0.22);
    ctx.moveTo(backX + magnetW + 4, cy + magnetH * 0.34);
    ctx.lineTo(coilX + r * 0.18, cy + r * 0.22);
    ctx.stroke();

    // Cone / Dome
    const rimX = cx + r * 0.22;
    const apexX = coilX + r * 0.22;
    ctx.strokeStyle = danger ? "#f43f5e" : color;
    ctx.lineWidth = isTweeter ? 3.5 : 4;
    ctx.lineCap = "round";

    if (isTweeter) {
      // Dome profile
      ctx.beginPath();
      ctx.moveTo(rimX, cy - r * 0.52);
      ctx.quadraticCurveTo(apexX + r * 0.28, cy, rimX, cy + r * 0.52);
      ctx.stroke();
    } else {
      // Top & bottom cone profile with optional breakup flexing
      const segs = 12;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const baseX = apexX + (rimX - apexX) * t;
          const baseY = cy + dir * (r * 0.2 + (r * 0.64) * t);
          const flex =
            breakup > 0
              ? Math.sin(t * Math.PI * 2.5 + phase * 1.4) * Math.sin(t * Math.PI) * breakup * (r * 0.14)
              : 0;
          const px = baseX + flex;
          if (i === 0) ctx.moveTo(px, baseY);
          else ctx.lineTo(px, baseY);
        }
        ctx.stroke();
      });

      // Dust cap
      ctx.fillStyle = danger ? "rgba(244,63,94,0.35)" : "rgba(255,255,255,0.08)";
      ctx.beginPath();
      ctx.arc(apexX, cy, r * 0.2, -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      ctx.strokeStyle = danger ? "#f43f5e" : color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Surround rolls
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 2;
    const surR = isTweeter ? r * 0.52 : r * 0.84;
    ctx.beginPath();
    ctx.arc(rimX, cy - surR - 3, 4, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rimX, cy + surR + 3, 4, 0, Math.PI);
    ctx.stroke();

    if (label) {
      ctx.fillStyle = "#f1f5f9";
      ctx.font = "600 12px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, cx - r * 0.1, cy + r + 18);
    }
    if (subLabel) {
      ctx.fillStyle = danger ? "#f43f5e" : "#94a3b8";
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(subLabel, cx - r * 0.1, cy + r + 33);
    }
    ctx.restore();
  }

  // =========================================================================
  // SIMULATOR 00: SOUND PHYSICS (Speaker Cone + Air Particles + Waveform)
  // =========================================================================
  function createSoundPhysicsSim(container, app) {
    const state = {
      freq: 120,
      amp: 0.75,
      speed: 0.35,
      playingTone: false,
      phase: 0,
      particles: []
    };

    for (let i = 0; i < 240; i++) {
      state.particles.push({
        baseX: Math.random(),
        baseY: 0.12 + Math.random() * 0.76,
        jitter: Math.random() * TAU
      });
    }

    container.innerHTML = `
      <div class="controls-bar">
        <div class="control-group" style="flex:1.4">
          <div class="control-label-row">
            <span>Frequency (Vibrations / sec)</span>
            <span class="control-value" id="sp-freq-val">120 Hz</span>
          </div>
          <input type="range" id="sp-freq" class="studio-slider" min="0" max="1000" value="${logFreqToSlider(120, 20, 4000)}" />
        </div>
        <div class="control-group">
          <div class="control-label-row">
            <span>Amplitude (Volume / Excursion)</span>
            <span class="control-value orange" id="sp-amp-val">75%</span>
          </div>
          <input type="range" id="sp-amp" class="studio-slider orange" min="10" max="100" value="75" />
        </div>
        <div class="control-group" style="max-width:230px">
          <div class="control-label-row"><span>Visual Time Scale</span></div>
          <div class="pill-row" id="sp-speed-pills">
            <button class="pill-btn" data-speed="0.12">0.1x Slow</button>
            <button class="pill-btn active" data-speed="0.35">0.35x</button>
            <button class="pill-btn" data-speed="1">1x</button>
          </div>
        </div>
        <button class="action-btn emerald" id="sp-tone-btn">▶ Play Sine Tone</button>
      </div>

      <div class="pill-row">
        <button class="pill-btn" data-f="40">40 Hz (Deep Bass)</button>
        <button class="pill-btn active" data-f="120">120 Hz (Warm Bass)</button>
        <button class="pill-btn" data-f="440">440 Hz (Vocal/A4)</button>
        <button class="pill-btn" data-f="1500">1.5 kHz (Mid)</button>
        <button class="pill-btn" data-f="3500">3.5 kHz (Treble)</button>
      </div>

      <div class="sim-grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Speaker Cone &amp; Air Compression Waves</span>
            <span class="badge badge-cyan">LONGITUDINAL WAVE</span>
          </div>
          <div class="canvas-wrap" style="height:310px">
            <canvas id="sp-air-canvas"></canvas>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <span class="card-title">Acoustic Pressure Graph (Sine Wave)</span>
            <span class="badge badge-orange" id="sp-lambda-badge">λ = 2.86 m</span>
          </div>
          <div class="canvas-wrap" style="height:310px">
            <canvas id="sp-wave-canvas"></canvas>
          </div>
        </div>
      </div>

      <div class="stats-strip">
        <div class="stat-box"><span class="stat-label">Frequency</span><span class="stat-val cyan-text" id="sp-stat-f">120 Hz</span></div>
        <div class="stat-box"><span class="stat-label">Period (1 Cycle Time)</span><span class="stat-val" id="sp-stat-t">8.33 ms</span></div>
        <div class="stat-box"><span class="stat-label">Wavelength in Air (343 m/s)</span><span class="stat-val orange-text" id="sp-stat-l">2.86 m</span></div>
        <div class="stat-box"><span class="stat-label">Character</span><span class="stat-val emerald-text" id="sp-stat-char">Low Bass</span></div>
      </div>
    `;

    const freqSlider = container.querySelector("#sp-freq");
    const ampSlider = container.querySelector("#sp-amp");
    const toneBtn = container.querySelector("#sp-tone-btn");
    const airCanvas = container.querySelector("#sp-air-canvas");
    const waveCanvas = container.querySelector("#sp-wave-canvas");

    function updateReadouts() {
      container.querySelector("#sp-freq-val").textContent = formatHz(state.freq);
      container.querySelector("#sp-amp-val").textContent = Math.round(state.amp * 100) + "%";
      const periodMs = 1000 / state.freq;
      const lambda = 343 / state.freq;
      container.querySelector("#sp-stat-f").textContent = formatHz(state.freq);
      container.querySelector("#sp-stat-t").textContent =
        periodMs >= 1 ? periodMs.toFixed(2) + " ms" : (periodMs * 1000).toFixed(0) + " µs";
      const lTxt = lambda >= 1 ? lambda.toFixed(2) + " m" : (lambda * 100).toFixed(1) + " cm";
      container.querySelector("#sp-stat-l").textContent = lTxt;
      container.querySelector("#sp-lambda-badge").textContent = "λ = " + lTxt;
      container.querySelector("#sp-stat-char").textContent =
        state.freq < 100 ? "Deep Bass" : state.freq < 300 ? "Punchy Bass" : state.freq < 2000 ? "Midrange" : "Treble / Highs";

      if (state.playingTone) {
        window.R4_AUDIO.setFrequency(state.freq);
        window.R4_AUDIO.setChannelGain(state.amp);
      }
    }

    freqSlider.addEventListener("input", () => {
      state.freq = sliderToLogFreq(Number(freqSlider.value), 20, 4000);
      updateReadouts();
    });

    ampSlider.addEventListener("input", () => {
      state.amp = Number(ampSlider.value) / 100;
      updateReadouts();
    });

    container.querySelectorAll("#sp-speed-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#sp-speed-pills .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.speed = Number(b.dataset.speed);
      });
    });

    container.querySelectorAll("[data-f]").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("[data-f]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.freq = Number(b.dataset.f);
        freqSlider.value = logFreqToSlider(state.freq, 20, 4000);
        updateReadouts();
      });
    });

    toneBtn.addEventListener("click", () => {
      state.playingTone = !state.playingTone;
      if (state.playingTone) {
        app.ensureAudioOn();
        window.R4_AUDIO.setFilter("bypass", 2000, 1);
        window.R4_AUDIO.setFrequency(state.freq);
        window.R4_AUDIO.setChannelGain(state.amp);
        window.R4_AUDIO.setSourceMode("sine");
        toneBtn.textContent = "■ Stop Tone";
        toneBtn.classList.remove("emerald");
        toneBtn.classList.add("rose");
      } else {
        window.R4_AUDIO.setSourceMode("off");
        toneBtn.textContent = "▶ Play Sine Tone";
        toneBtn.classList.remove("rose");
        toneBtn.classList.add("emerald");
      }
    });

    updateReadouts();

    return {
      update(dt, paused) {
        if (!paused) {
          // Visual angular velocity scaled nicely across 20..4000 Hz so user always sees vibration clearly
          const visualHz = 1.2 + Math.pow(state.freq / 40, 0.58) * 1.4;
          state.phase += dt * visualHz * TAU * state.speed;
        }

        // 1. Air compression canvas
        const { ctx: actx, w: aw, h: ah } = setupCanvas(airCanvas);
        actx.clearRect(0, 0, aw, ah);

        // Visual excursion decreases slightly at high frequencies (realistic physics!)
        const freqScale = clamp(Math.pow(120 / state.freq, 0.35), 0.25, 1.35);
        const coneOffset = Math.sin(state.phase) * 14 * state.amp * freqScale;

        // Wave spatial frequency
        const compactAir = aw < 430;
        const cyclesVisible = 1.5 + Math.log2(state.freq / 20) * 1.15;
        const waveStart = compactAir ? 108 : 148;
        const waveW = aw - waveStart - 14;

        // Draw subtle compression shading bands behind particles
        for (let px = waveStart; px < aw - 14; px += 4) {
          const norm = (px - waveStart) / waveW;
          const pressure = Math.sin(state.phase - norm * cyclesVisible * TAU);
          if (pressure > 0) {
            actx.fillStyle = `rgba(34, 211, 238, ${pressure * 0.12 * state.amp})`;
            actx.fillRect(px, 16, 4, ah - 32);
          } else {
            actx.fillStyle = `rgba(251, 146, 60, ${-pressure * 0.05 * state.amp})`;
            actx.fillRect(px, 16, 4, ah - 32);
          }
        }

        // Draw air particles oscillating longitudinally
        state.particles.forEach((p) => {
          const restX = waveStart + p.baseX * waveW;
          const restY = p.baseY * ah;
          const norm = p.baseX;
          const displacement = Math.sin(state.phase - norm * cyclesVisible * TAU) * (18 / cyclesVisible) * state.amp;
          const px = restX + displacement;
          const pressure = Math.cos(state.phase - norm * cyclesVisible * TAU);
          const bright = clamp(0.35 + pressure * 0.45, 0.15, 1);

          actx.fillStyle = pressure > 0
            ? `rgba(34, 211, 238, ${bright})`
            : `rgba(148, 163, 184, ${bright * 0.7})`;
          actx.beginPath();
          actx.arc(px, restY, 2.3 + Math.max(0, pressure) * 0.9, 0, TAU);
          actx.fill();
        });

        // Labels for Compression / Rarefaction
        actx.fillStyle = "rgba(226,232,240,0.65)";
        actx.font = compactAir ? "10px 'JetBrains Mono', monospace" : "11px 'JetBrains Mono', monospace";
        actx.fillText(compactAir ? "Air Compression / Rarefaction" : "Air Molecules (Compression / Rarefaction)", waveStart + 4, 18);

        drawSpeakerCutaway(actx, compactAir ? 58 : 82, ah / 2, compactAir ? 48 : 66, coneOffset, {
          color: "#22d3ee",
          label: "Driver Cone"
        });

        // 2. Pressure Sine Wave Canvas
        const { ctx: wctx, w: ww, h: wh } = setupCanvas(waveCanvas);
        wctx.clearRect(0, 0, ww, wh);
        const pad = { l: 42, r: 16, t: 22, b: 28 };
        const plotW = ww - pad.l - pad.r;
        const plotH = wh - pad.t - pad.b;
        const midY = pad.t + plotH / 2;

        // Grid
        wctx.strokeStyle = "rgba(255,255,255,0.08)";
        wctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
          const y = pad.t + (plotH * i) / 4;
          wctx.beginPath();
          wctx.moveTo(pad.l, y);
          wctx.lineTo(ww - pad.r, y);
          wctx.stroke();
        }
        wctx.strokeStyle = "rgba(255,255,255,0.22)";
        wctx.beginPath();
        wctx.moveTo(pad.l, midY);
        wctx.lineTo(ww - pad.r, midY);
        wctx.stroke();

        wctx.fillStyle = "#94a3b8";
        wctx.font = "10px 'JetBrains Mono', monospace";
        wctx.fillText("+P", 10, pad.t + 6);
        wctx.fillText("0", 16, midY + 3);
        wctx.fillText("-P", 10, wh - pad.b - 2);
        wctx.fillText("Distance / Time →", ww - 120, wh - 8);

        // Wave curve
        const ampPx = (plotH * 0.42) * state.amp;
        wctx.strokeStyle = "#fb923c";
        wctx.lineWidth = 2.8;
        wctx.shadowColor = "rgba(251, 146, 60, 0.45)";
        wctx.shadowBlur = 10;
        wctx.beginPath();
        for (let i = 0; i <= 220; i++) {
          const norm = i / 220;
          const x = pad.l + norm * plotW;
          const y = midY - Math.sin(state.phase - norm * cyclesVisible * TAU) * ampPx;
          if (i === 0) wctx.moveTo(x, y);
          else wctx.lineTo(x, y);
        }
        wctx.stroke();
        wctx.shadowBlur = 0;

        // Instantaneous cone pressure dot at x = pad.l
        const curY = midY - Math.sin(state.phase) * ampPx;
        wctx.fillStyle = "#22d3ee";
        wctx.beginPath();
        wctx.arc(pad.l, curY, 5.5, 0, TAU);
        wctx.fill();
      },
      destroy() {
        if (state.playingTone) window.R4_AUDIO.setSourceMode("off");
      }
    };
  }

  // =========================================================================
  // SIMULATOR 01: FREQUENCY & HUMAN HEARING SPECTRUM (20 Hz - 20 kHz)
  // =========================================================================
  function createFrequencyRangeSim(container, app) {
    const state = {
      freq: 250,
      sweeping: false,
      playing: false,
      phase: 0
    };

    const bands = [
      { name: "Sub-Bass", f0: 20, f1: 60, color: "#a78bfa", desc: "Felt rumble" },
      { name: "Bass", f0: 60, f1: 250, color: "#34d399", desc: "Kick & punch" },
      { name: "Low-Mid", f0: 250, f1: 500, color: "#22d3ee", desc: "Warmth" },
      { name: "Midrange", f0: 500, f1: 2000, color: "#38bdf8", desc: "Vocals & body" },
      { name: "Presence", f0: 2000, f1: 6000, color: "#fb923c", desc: "Clarity & edge" },
      { name: "Treble/Air", f0: 6000, f1: 20000, color: "#f43f5e", desc: "Cymbals & air" }
    ];

    container.innerHTML = `
      <div class="controls-bar">
        <div class="control-group" style="flex:1.6">
          <div class="control-label-row">
            <span>Selected Frequency (20 Hz – 20,000 Hz)</span>
            <span class="control-value" id="fr-freq-val">250 Hz</span>
          </div>
          <input type="range" id="fr-freq" class="studio-slider" min="0" max="1000" value="${logFreqToSlider(250)}" />
        </div>
        <button class="action-btn" id="fr-sweep-btn">⟳ Auto Sweep (20Hz → 20kHz)</button>
        <button class="action-btn emerald" id="fr-tone-btn">▶ Hear Frequency</button>
      </div>

      <div class="pill-row">
        <button class="pill-btn" data-f="35">35 Hz Sub-Bass</button>
        <button class="pill-btn" data-f="65">65 Hz Kick Drum</button>
        <button class="pill-btn" data-f="120">120 Hz Male Voice</button>
        <button class="pill-btn active" data-f="250">250 Hz Warmth</button>
        <button class="pill-btn" data-f="1000">1 kHz Vocal Core</button>
        <button class="pill-btn" data-f="3500">3.5 kHz Ear Peak</button>
        <button class="pill-btn" data-f="10000">10 kHz Cymbals</button>
        <button class="pill-btn" data-f="16000">16 kHz Air</button>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Human Hearing Spectrum (20 Hz – 20,000 Hz)</span>
          <span class="badge badge-cyan" id="fr-band-badge">Bass / Low-Mid</span>
        </div>
        <div class="canvas-wrap" style="height:210px">
          <canvas id="fr-spec-canvas"></canvas>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Wave Density Comparison: Bass (50 Hz Reference) vs Selected Frequency</span>
          <span class="badge badge-orange" id="fr-cycles-badge">250 vibrations/sec</span>
        </div>
        <div class="canvas-wrap" style="height:210px">
          <canvas id="fr-wave-canvas"></canvas>
        </div>
      </div>
    `;

    const slider = container.querySelector("#fr-freq");
    const sweepBtn = container.querySelector("#fr-sweep-btn");
    const toneBtn = container.querySelector("#fr-tone-btn");
    const specCanvas = container.querySelector("#fr-spec-canvas");
    const waveCanvas = container.querySelector("#fr-wave-canvas");

    function updateLabels() {
      container.querySelector("#fr-freq-val").textContent = formatHz(state.freq);
      container.querySelector("#fr-cycles-badge").textContent =
        Math.round(state.freq).toLocaleString() + " vibrations / sec (Hz)";
      const band = bands.find((b) => state.freq >= b.f0 && state.freq <= b.f1) || bands[0];
      container.querySelector("#fr-band-badge").textContent = `${band.name} • ${band.desc}`;
      if (state.playing) window.R4_AUDIO.setFrequency(state.freq);
    }

    slider.addEventListener("input", () => {
      state.sweeping = false;
      sweepBtn.classList.remove("orange");
      state.freq = sliderToLogFreq(Number(slider.value));
      updateLabels();
    });

    container.querySelectorAll("[data-f]").forEach((b) => {
      b.addEventListener("click", () => {
        state.sweeping = false;
        container.querySelectorAll("[data-f]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.freq = Number(b.dataset.f);
        slider.value = logFreqToSlider(state.freq);
        updateLabels();
      });
    });

    sweepBtn.addEventListener("click", () => {
      state.sweeping = !state.sweeping;
      sweepBtn.classList.toggle("orange", state.sweeping);
      sweepBtn.textContent = state.sweeping ? "■ Stop Sweep" : "⟳ Auto Sweep (20Hz → 20kHz)";
    });

    toneBtn.addEventListener("click", () => {
      state.playing = !state.playing;
      if (state.playing) {
        app.ensureAudioOn();
        window.R4_AUDIO.setFilter("bypass", 2000, 1);
        window.R4_AUDIO.setFrequency(state.freq);
        window.R4_AUDIO.setChannelGain(0.75);
        window.R4_AUDIO.setSourceMode("sine");
        toneBtn.textContent = "■ Stop Tone";
        toneBtn.classList.remove("emerald");
        toneBtn.classList.add("rose");
      } else {
        window.R4_AUDIO.setSourceMode("off");
        toneBtn.textContent = "▶ Hear Frequency";
        toneBtn.classList.remove("rose");
        toneBtn.classList.add("emerald");
      }
    });

    updateLabels();

    return {
      update(dt, paused) {
        if (!paused) {
          state.phase += dt * 4.5;
          if (state.sweeping) {
            let s = logFreqToSlider(state.freq) + dt * 110;
            if (s > 1000) s = 0;
            state.freq = sliderToLogFreq(s);
            slider.value = Math.round(s);
            updateLabels();
          }
        }

        // 1. Spectrum Canvas
        const { ctx: sctx, w: sw, h: sh } = setupCanvas(specCanvas);
        sctx.clearRect(0, 0, sw, sh);
        const pad = { l: 42, r: 22, t: 26, b: 30 };
        const x0 = pad.l, x1 = sw - pad.r, y0 = pad.t, y1 = sh - pad.b;

        bands.forEach((b) => {
          const bx0 = freqToX(b.f0, x0, x1);
          const bx1 = freqToX(b.f1, x0, x1);
          const isActive = state.freq >= b.f0 && state.freq <= b.f1;
          sctx.fillStyle = b.color + (isActive ? "36" : "14");
          sctx.fillRect(bx0, y0, bx1 - bx0, y1 - y0);

          sctx.fillStyle = isActive ? "#ffffff" : "rgba(226,232,240,0.72)";
          sctx.font = isActive ? "700 12px 'Space Grotesk', sans-serif" : "600 11px 'Space Grotesk', sans-serif";
          sctx.textAlign = "center";
          sctx.fillText(b.name, (bx0 + bx1) / 2, y0 + 18);
          sctx.fillStyle = "rgba(148,163,184,0.8)";
          sctx.font = "10px 'Inter', sans-serif";
          sctx.fillText(b.desc, (bx0 + bx1) / 2, y0 + 34);
        });

        drawFreqGrid(sctx, pad, sw, sh, -24, 6);

        // Equal loudness / human sensitivity curve visual
        sctx.strokeStyle = "rgba(255,255,255,0.45)";
        sctx.lineWidth = 2;
        sctx.beginPath();
        for (let i = 0; i <= 160; i++) {
          const f = sliderToLogFreq((i / 160) * 1000);
          // Illustrative human hearing sensitivity curve
          const bassRoll = hpMagDb(f, 55, 1) * 0.55;
          const earBoost = 3.5 * Math.exp(-Math.pow((Math.log10(f) - Math.log10(3400)) / 0.35, 2));
          const hfRoll = lpMagDb(f, 15500, 2) * 0.85;
          const db = clamp(bassRoll + earBoost + hfRoll, -24, 6);
          const x = freqToX(f, x0, x1);
          const y = dbToY(db, y0, y1, -24, 6);
          if (i === 0) sctx.moveTo(x, y);
          else sctx.lineTo(x, y);
        }
        sctx.stroke();

        // Active cursor
        const cx = freqToX(state.freq, x0, x1);
        sctx.strokeStyle = "#22d3ee";
        sctx.lineWidth = 2.5;
        sctx.beginPath();
        sctx.moveTo(cx, y0);
        sctx.lineTo(cx, y1);
        sctx.stroke();

        sctx.fillStyle = "#22d3ee";
        sctx.beginPath();
        sctx.arc(cx, y0 + 55, 6, 0, TAU);
        sctx.fill();
        sctx.font = "700 12px 'JetBrains Mono', monospace";
        sctx.textAlign = cx > sw - 120 ? "right" : "left";
        sctx.fillText(formatHz(state.freq), cx + (cx > sw - 120 ? -10 : 10), y0 + 59);

        // 2. Wave Comparison Canvas (50 Hz ref vs Selected freq)
        const { ctx: wctx, w: ww, h: wh } = setupCanvas(waveCanvas);
        wctx.clearRect(0, 0, ww, wh);
        const narrowWave = ww < 460;
        const wPadL = narrowWave ? 16 : 135, wPadR = 16;
        const wPlot = ww - wPadL - wPadR;

        // Top lane: 50 Hz Reference
        const yTop = narrowWave ? wh * 0.30 : wh * 0.28;
        wctx.fillStyle = "#34d399";
        wctx.font = "600 12px 'JetBrains Mono', monospace";
        wctx.textAlign = "left";
        wctx.fillText("50 Hz (Bass Ref)", 16, narrowWave ? 18 : yTop + 4);

        wctx.strokeStyle = "rgba(52, 211, 153, 0.2)";
        wctx.beginPath();
        wctx.moveTo(wPadL, yTop);
        wctx.lineTo(ww - wPadR, yTop);
        wctx.stroke();

        wctx.strokeStyle = "#34d399";
        wctx.lineWidth = 2.4;
        wctx.beginPath();
        for (let i = 0; i <= 260; i++) {
          const t = i / 260;
          const x = wPadL + t * wPlot;
          const y = yTop - Math.sin(t * 2 * TAU - state.phase) * (wh * 0.13);
          if (i === 0) wctx.moveTo(x, y);
          else wctx.lineTo(x, y);
        }
        wctx.stroke();

        // Bottom lane: Selected Frequency
        const yBot = narrowWave ? wh * 0.76 : wh * 0.72;
        wctx.fillStyle = "#22d3ee";
        wctx.fillText(formatHz(state.freq), 16, narrowWave ? wh * 0.56 : yBot + 4);

        wctx.strokeStyle = "rgba(34, 211, 238, 0.2)";
        wctx.beginPath();
        wctx.moveTo(wPadL, yBot);
        wctx.lineTo(ww - wPadR, yBot);
        wctx.stroke();

        const ratio = clamp(state.freq / 50, 0.4, 24);
        wctx.strokeStyle = "#22d3ee";
        wctx.lineWidth = ratio > 10 ? 1.6 : 2.4;
        wctx.beginPath();
        const steps = Math.max(300, Math.round(ratio * 45));
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const x = wPadL + t * wPlot;
          const y = yBot - Math.sin(t * 2 * ratio * TAU - state.phase * Math.min(ratio, 6)) * (wh * 0.14);
          if (i === 0) wctx.moveTo(x, y);
          else wctx.lineTo(x, y);
        }
        wctx.stroke();
      },
      destroy() {
        if (state.playing) window.R4_AUDIO.setSourceMode("off");
      }
    };
  }

  // =========================================================================
  // SIMULATOR 02: SPEAKER DRIVERS (Subwoofer, Woofer, Midrange, Tweeter)
  // =========================================================================
  function createDriversSim(container, app) {
    const state = {
      freq: 80,
      sweeping: false,
      playing: false,
      phase: 0
    };

    const drivers = [
      { id: "sub", name: "Subwoofer", range: "20–100 Hz", fLo: 22, fHi: 110, size: 54, color: "#a78bfa", tweeter: false },
      { id: "woof", name: "Woofer", range: "60 Hz–3 kHz", fLo: 60, fHi: 3000, size: 44, color: "#34d399", tweeter: false },
      { id: "mid", name: "Midrange", range: "300 Hz–5 kHz", fLo: 300, fHi: 5000, size: 34, color: "#fb923c", tweeter: false },
      { id: "tweet", name: "Tweeter", range: "2–20 kHz", fLo: 2000, fHi: 24000, size: 25, color: "#22d3ee", tweeter: true }
    ];

    function driverDb(d, f) {
      return hpMagDb(f, d.fLo, 2) + lpMagDb(f, d.fHi, 2);
    }

    container.innerHTML = `
      <div class="controls-bar">
        <div class="control-group" style="flex:1.6">
          <div class="control-label-row">
            <span>Test Signal Frequency</span>
            <span class="control-value" id="dr-freq-val">80 Hz</span>
          </div>
          <input type="range" id="dr-freq" class="studio-slider" min="0" max="1000" value="${logFreqToSlider(80)}" />
        </div>
        <button class="action-btn" id="dr-sweep-btn">⟳ Auto Sweep</button>
        <button class="action-btn emerald" id="dr-tone-btn">▶ Play Test Tone</button>
      </div>

      <div class="pill-row">
        <button class="pill-btn active" data-f="45">45 Hz (Sub-Bass)</button>
        <button class="pill-btn" data-f="150">150 Hz (Woofer Bass)</button>
        <button class="pill-btn" data-f="800">800 Hz (Midrange)</button>
        <button class="pill-btn" data-f="6000">6 kHz (Tweeter)</button>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Live Driver Excursion &amp; Efficiency Monitor</span>
          <span class="badge badge-emerald" id="dr-best-badge">Best Driver: Subwoofer</span>
        </div>
        <div class="canvas-wrap" style="height:230px">
          <canvas id="dr-cones-canvas"></canvas>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Typical Driver Frequency Ranges (20 Hz – 20 kHz)</span>
          <span class="badge">Example Ranges</span>
        </div>
        <div class="canvas-wrap" style="height:220px">
          <canvas id="dr-graph-canvas"></canvas>
        </div>
      </div>
    `;

    const slider = container.querySelector("#dr-freq");
    const sweepBtn = container.querySelector("#dr-sweep-btn");
    const toneBtn = container.querySelector("#dr-tone-btn");
    const conesCanvas = container.querySelector("#dr-cones-canvas");
    const graphCanvas = container.querySelector("#dr-graph-canvas");

    function updateMeta() {
      container.querySelector("#dr-freq-val").textContent = formatHz(state.freq);
      let best = drivers[0];
      let bestVal = -999;
      drivers.forEach((d) => {
        const val = driverDb(d, state.freq);
        if (val > bestVal) {
          bestVal = val;
          best = d;
        }
      });
      container.querySelector("#dr-best-badge").textContent = `Optimal Driver: ${best.name} (${best.range})`;
      if (state.playing) window.R4_AUDIO.setFrequency(state.freq);
    }

    slider.addEventListener("input", () => {
      state.sweeping = false;
      state.freq = sliderToLogFreq(Number(slider.value));
      updateMeta();
    });

    container.querySelectorAll("[data-f]").forEach((b) => {
      b.addEventListener("click", () => {
        state.sweeping = false;
        container.querySelectorAll("[data-f]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.freq = Number(b.dataset.f);
        slider.value = logFreqToSlider(state.freq);
        updateMeta();
      });
    });

    sweepBtn.addEventListener("click", () => {
      state.sweeping = !state.sweeping;
      sweepBtn.classList.toggle("orange", state.sweeping);
      sweepBtn.textContent = state.sweeping ? "■ Stop Sweep" : "⟳ Auto Sweep";
    });

    toneBtn.addEventListener("click", () => {
      state.playing = !state.playing;
      if (state.playing) {
        app.ensureAudioOn();
        window.R4_AUDIO.setFilter("bypass", 2000, 1);
        window.R4_AUDIO.setFrequency(state.freq);
        window.R4_AUDIO.setChannelGain(0.75);
        window.R4_AUDIO.setSourceMode("sine");
        toneBtn.textContent = "■ Stop Tone";
        toneBtn.classList.remove("emerald");
        toneBtn.classList.add("rose");
      } else {
        window.R4_AUDIO.setSourceMode("off");
        toneBtn.textContent = "▶ Play Test Tone";
        toneBtn.classList.remove("rose");
        toneBtn.classList.add("emerald");
      }
    });

    updateMeta();

    return {
      update(dt, paused) {
        if (!paused) {
          const visSpeed = 1.6 + Math.pow(state.freq / 20, 0.45) * 1.1;
          state.phase += dt * visSpeed * TAU;
          if (state.sweeping) {
            let s = logFreqToSlider(state.freq) + dt * 105;
            if (s > 1000) s = 0;
            state.freq = sliderToLogFreq(s);
            slider.value = Math.round(s);
            updateMeta();
          }
        }

        // 1. Cones Canvas (4 columns on desktop, 2x2 grid on narrow phones)
        const isMobileGrid = conesCanvas.getBoundingClientRect().width < 540;
        const wrapEl = conesCanvas.parentElement;
        if (wrapEl) {
          const targetH = isMobileGrid ? "380px" : "230px";
          if (wrapEl.style.height !== targetH) wrapEl.style.height = targetH;
        }
        const { ctx: cctx, w: cw, h: ch } = setupCanvas(conesCanvas);
        cctx.clearRect(0, 0, cw, ch);
        const cols = isMobileGrid ? 2 : 4;
        const rows = isMobileGrid ? 2 : 1;
        const colW = cw / cols;
        const rowH = ch / rows;

        if (isMobileGrid) {
          cctx.strokeStyle = "rgba(255,255,255,0.06)";
          cctx.beginPath();
          cctx.moveTo(colW, 12);
          cctx.lineTo(colW, ch - 12);
          cctx.moveTo(12, rowH);
          cctx.lineTo(cw - 12, rowH);
          cctx.stroke();
        }

        drivers.forEach((d, idx) => {
          const cIdx = idx % cols;
          const rIdx = Math.floor(idx / cols);
          const cellX = colW * cIdx;
          const cellY = rowH * rIdx;
          const drawSize = isMobileGrid ? Math.round(d.size * 0.72) : d.size;
          const cx = cellX + colW * 0.52;
          const cy = cellY + rowH * (isMobileGrid ? 0.36 : 0.42);
          const db = driverDb(d, state.freq);
          const normAmp = clamp(Math.pow(10, db / 20), 0.03, 1);
          const exc = Math.sin(state.phase) * (drawSize * 0.24) * normAmp * (state.freq < 180 ? 1.25 : 0.7);
          const breakup = !d.tweeter && state.freq > d.fHi * 0.85 ? clamp((state.freq - d.fHi * 0.85) / d.fHi, 0, 0.9) : 0;

          // Card divider (desktop)
          if (!isMobileGrid && idx > 0) {
            cctx.strokeStyle = "rgba(255,255,255,0.06)";
            cctx.beginPath();
            cctx.moveTo(colW * idx, 14);
            cctx.lineTo(colW * idx, ch - 14);
            cctx.stroke();
          }

          drawSpeakerCutaway(cctx, cx, cy, drawSize, exc, {
            color: d.color,
            label: d.name,
            subLabel: d.range,
            breakup,
            phase: state.phase,
            isTweeter: d.tweeter
          });

          // Output Meter Bar at bottom of cell
          const barW = Math.min(130, colW * 0.72);
          const bx = cellX + (colW - barW) / 2;
          const by = cellY + rowH - (isMobileGrid ? 16 : 26);
          cctx.fillStyle = "rgba(255,255,255,0.08)";
          cctx.fillRect(bx, by, barW, 7);
          cctx.fillStyle = db > -6 ? d.color : "rgba(148,163,184,0.5)";
          cctx.fillRect(bx, by, barW * normAmp, 7);

          cctx.fillStyle = db > -4 ? "#f1f5f9" : "#94a3b8";
          cctx.font = "600 10px 'JetBrains Mono', monospace";
          cctx.textAlign = "center";
          const status = db > -3 ? "ACTIVE" : db > -10 ? "ROLL-OFF" : "LOW";
          cctx.fillText(`${db.toFixed(1)} dB • ${status}`, cellX + colW / 2, by - 5);
        });

        // 2. Graph Canvas
        const { ctx: gctx, w: gw, h: gh } = setupCanvas(graphCanvas);
        gctx.clearRect(0, 0, gw, gh);
        const pad = { l: 44, r: 18, t: 18, b: 28 };
        drawFreqGrid(gctx, pad, gw, gh, -24, 6);
        const x0 = pad.l, x1 = gw - pad.r, y0 = pad.t, y1 = gh - pad.b;

        drivers.forEach((d) => {
          gctx.strokeStyle = d.color;
          gctx.lineWidth = 2.5;
          gctx.beginPath();
          for (let i = 0; i <= 180; i++) {
            const f = sliderToLogFreq((i / 180) * 1000);
            const db = clamp(driverDb(d, f), -24, 6);
            const x = freqToX(f, x0, x1);
            const y = dbToY(db, y0, y1, -24, 6);
            if (i === 0) gctx.moveTo(x, y);
            else gctx.lineTo(x, y);
          }
          gctx.stroke();
        });

        // Color Legend
        gctx.font = "600 10.5px 'JetBrains Mono', monospace";
        gctx.textBaseline = "middle";
        let lx = x0 + 8;
        const ly = y0 + 12;
        drivers.forEach((d) => {
          gctx.fillStyle = d.color;
          gctx.fillRect(lx, ly - 4, 10, 8);
          gctx.fillStyle = "#e2e8f0";
          gctx.textAlign = "left";
          gctx.fillText(d.name, lx + 14, ly);
          lx += gctx.measureText(d.name).width + 28;
        });

        // Probe line
        const px = freqToX(state.freq, x0, x1);
        gctx.strokeStyle = "#ffffff";
        gctx.lineWidth = 1.8;
        gctx.setLineDash([4, 3]);
        gctx.beginPath();
        gctx.moveTo(px, y0);
        gctx.lineTo(px, y1);
        gctx.stroke();
        gctx.setLineDash([]);
      },
      destroy() {
        if (state.playing) window.R4_AUDIO.setSourceMode("off");
      }
    };
  }

  // =========================================================================
  // SIMULATOR 03: CROSSOVER (2-Way & 3-Way + Bode Plot + Live Filter Audio)
  // =========================================================================
  function createCrossoverSim(container, app) {
    const state = {
      mode: "2way", // '2way' | '3way'
      fc1: 2200, // 2-way split, or 3-way Low-Mid split
      fc2: 3500, // 3-way Mid-High split
      order: 2, // 1=6dB, 2=12dB, 3=18dB, 4=24dB
      testFreq: 1200,
      audition: "off", // 'off' | 'full' | 'lp' | 'bp' | 'hp'
      phase: 0
    };

    container.innerHTML = `
      <div class="controls-bar">
        <div class="control-group" style="max-width:190px">
          <div class="control-label-row"><span>Crossover Type</span></div>
          <div class="pill-row" id="xo-mode-pills">
            <button class="pill-btn active" data-mode="2way">2-Way</button>
            <button class="pill-btn" data-mode="3way">3-Way</button>
          </div>
        </div>
        <div class="control-group">
          <div class="control-label-row">
            <span id="xo-fc1-lbl">Crossover Point (fc)</span>
            <span class="control-value emerald" id="xo-fc1-val">2.2 kHz</span>
          </div>
          <input type="range" id="xo-fc1" class="studio-slider emerald" min="150" max="5000" step="50" value="2200" />
        </div>
        <div class="control-group hidden" id="xo-fc2-group">
          <div class="control-label-row">
            <span>Mid–Tweeter Point (fc2)</span>
            <span class="control-value orange" id="xo-fc2-val">3.5 kHz</span>
          </div>
          <input type="range" id="xo-fc2" class="studio-slider orange" min="1200" max="7000" step="100" value="3500" />
        </div>
        <div class="control-group" style="max-width:250px">
          <div class="control-label-row"><span>Filter Slope</span></div>
          <div class="pill-row" id="xo-order-pills">
            <button class="pill-btn" data-ord="1">6 dB</button>
            <button class="pill-btn active" data-ord="2">12 dB</button>
            <button class="pill-btn" data-ord="3">18 dB</button>
            <button class="pill-btn" data-ord="4">24 dB</button>
          </div>
        </div>
      </div>

      <div class="controls-bar" style="padding:10px 18px">
        <div class="control-group">
          <div class="control-label-row">
            <span>Signal Probe Frequency</span>
            <span class="control-value" id="xo-test-val">1.2 kHz</span>
          </div>
          <input type="range" id="xo-test" class="studio-slider" min="0" max="1000" value="${logFreqToSlider(1200)}" />
        </div>
        <div class="control-group" style="flex:1.4">
          <div class="control-label-row"><span>Audition Pink Noise Through Filter</span></div>
          <div class="pill-row" id="xo-aud-pills">
            <button class="pill-btn active" data-aud="off">Muted</button>
            <button class="pill-btn" data-aud="full">Full-Range Input</button>
            <button class="pill-btn" data-aud="lp">Low-Pass (Woofer)</button>
            <button class="pill-btn hidden" id="xo-aud-bp" data-aud="bp">Band-Pass (Mid)</button>
            <button class="pill-btn" data-aud="hp">High-Pass (Tweeter)</button>
          </div>
        </div>
      </div>

      <div class="sim-grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Animated Signal Splitting Flow</span>
            <span class="badge badge-cyan" id="xo-flow-badge">2-Way • 12 dB/oct</span>
          </div>
          <div class="canvas-wrap" style="height:290px">
            <canvas id="xo-flow-canvas"></canvas>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <span class="card-title">Crossover Frequency Response (Bode Plot)</span>
            <span class="badge badge-orange">20 Hz – 20 kHz</span>
          </div>
          <div class="canvas-wrap" style="height:290px">
            <canvas id="xo-bode-canvas"></canvas>
          </div>
        </div>
      </div>
    `;

    const fc1Slider = container.querySelector("#xo-fc1");
    const fc2Slider = container.querySelector("#xo-fc2");
    const fc2Group = container.querySelector("#xo-fc2-group");
    const testSlider = container.querySelector("#xo-test");
    const bpAudBtn = container.querySelector("#xo-aud-bp");
    const flowCanvas = container.querySelector("#xo-flow-canvas");
    const bodeCanvas = container.querySelector("#xo-bode-canvas");

    function syncAudio() {
      if (state.audition === "off") {
        window.R4_AUDIO.setSourceMode("off");
        return;
      }
      app.ensureAudioOn();
      if (state.audition === "full") {
        window.R4_AUDIO.setFilter("bypass", 1000, state.order);
      } else if (state.audition === "lp") {
        window.R4_AUDIO.setFilter("lowpass", state.fc1, state.order);
      } else if (state.audition === "hp") {
        const hpF = state.mode === "3way" ? state.fc2 : state.fc1;
        window.R4_AUDIO.setFilter("highpass", hpF, state.order);
      } else if (state.audition === "bp") {
        window.R4_AUDIO.setFilter("bandpass", state.fc1, state.order, state.fc2);
      }
      window.R4_AUDIO.setChannelGain(0.85);
      window.R4_AUDIO.setSourceMode("pink");
    }

    function updateUI() {
      const is3 = state.mode === "3way";
      fc2Group.classList.toggle("hidden", !is3);
      bpAudBtn.classList.toggle("hidden", !is3);
      container.querySelector("#xo-fc1-lbl").textContent = is3 ? "Woofer–Mid Point (fc1)" : "Crossover Point (fc)";
      container.querySelector("#xo-fc1-val").textContent = formatHz(state.fc1);
      container.querySelector("#xo-fc2-val").textContent = formatHz(state.fc2);
      container.querySelector("#xo-test-val").textContent = formatHz(state.testFreq);
      container.querySelector("#xo-flow-badge").textContent =
        `${is3 ? "3-Way" : "2-Way"} • ${state.order * 6} dB/oct`;
      if (state.audition !== "off") syncAudio();
    }

    container.querySelectorAll("#xo-mode-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#xo-mode-pills .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.mode = b.dataset.mode;
        if (state.mode === "3way" && state.fc1 > 1000) {
          state.fc1 = 500;
          fc1Slider.value = 500;
        } else if (state.mode === "2way" && state.fc1 < 1200) {
          state.fc1 = 2200;
          fc1Slider.value = 2200;
        }
        if (state.mode === "2way" && state.audition === "bp") {
          state.audition = "off";
        }
        updateUI();
      });
    });

    fc1Slider.addEventListener("input", () => {
      state.fc1 = Number(fc1Slider.value);
      if (state.mode === "3way" && state.fc1 >= state.fc2 - 300) {
        state.fc2 = Math.min(7000, state.fc1 + 400);
        fc2Slider.value = state.fc2;
      }
      updateUI();
    });

    fc2Slider.addEventListener("input", () => {
      state.fc2 = Math.max(state.fc1 + 400, Number(fc2Slider.value));
      fc2Slider.value = state.fc2;
      updateUI();
    });

    container.querySelectorAll("#xo-order-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#xo-order-pills .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.order = Number(b.dataset.ord);
        updateUI();
      });
    });

    testSlider.addEventListener("input", () => {
      state.testFreq = sliderToLogFreq(Number(testSlider.value));
      updateUI();
    });

    container.querySelectorAll("#xo-aud-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#xo-aud-pills .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.audition = b.dataset.aud;
        syncAudio();
      });
    });

    updateUI();

    return {
      update(dt, paused) {
        if (!paused) state.phase += dt * 4;

        const is3 = state.mode === "3way";
        const lpDb = lpMagDb(state.testFreq, state.fc1, state.order);
        const bpDb = is3 ? hpMagDb(state.testFreq, state.fc1, state.order) + lpMagDb(state.testFreq, state.fc2, state.order) : -60;
        const hpDb = hpMagDb(state.testFreq, is3 ? state.fc2 : state.fc1, state.order);

        const lpGain = clamp(Math.pow(10, lpDb / 20), 0.04, 1);
        const bpGain = clamp(Math.pow(10, bpDb / 20), 0.04, 1);
        const hpGain = clamp(Math.pow(10, hpDb / 20), 0.04, 1);

        // 1. Flow Canvas
        const { ctx: fctx, w: fw, h: fh } = setupCanvas(flowCanvas);
        fctx.clearRect(0, 0, fw, fh);

        const compactF = fw < 470;
        const inW = compactF ? 66 : 86;
        const inX0 = 10;
        const inY = fh / 2;
        const boxW = compactF ? 88 : 116;
        const filterX = compactF ? fw * 0.45 : fw * 0.44;
        const drvX = compactF ? fw - 44 : fw * 0.80;

        const branches = is3
          ? [
              { label: "LOW-PASS", drv: "WOOFER", y: fh * 0.2, gain: lpGain, color: "#34d399", size: compactF ? 22 : 32, tw: false },
              { label: "BAND-PASS", drv: "MID", y: fh * 0.5, gain: bpGain, color: "#fb923c", size: compactF ? 18 : 26, tw: false },
              { label: "HIGH-PASS", drv: "TWEETER", y: fh * 0.8, gain: hpGain, color: "#22d3ee", size: compactF ? 15 : 20, tw: true }
            ]
          : [
              { label: "LOW-PASS", drv: "WOOFER", y: fh * 0.3, gain: lpGain, color: "#34d399", size: compactF ? 25 : 36, tw: false },
              { label: "HIGH-PASS", drv: "TWEETER", y: fh * 0.7, gain: hpGain, color: "#22d3ee", size: compactF ? 17 : 22, tw: true }
            ];

        // Input Box
        fctx.fillStyle = "rgba(255,255,255,0.06)";
        fctx.strokeStyle = "rgba(255,255,255,0.28)";
        fctx.lineWidth = 1.5;
        fctx.beginPath();
        fctx.roundRect(inX0, inY - 24, inW, 48, 10);
        fctx.fill();
        fctx.stroke();
        fctx.fillStyle = "#f1f5f9";
        fctx.font = compactF ? "700 10px 'Space Grotesk', sans-serif" : "700 11px 'Space Grotesk', sans-serif";
        fctx.textAlign = "center";
        fctx.fillText(compactF ? "IN" : "AUDIO IN", inX0 + inW / 2, inY - 3);
        fctx.fillStyle = "#22d3ee";
        fctx.font = compactF ? "10px 'JetBrains Mono', monospace" : "11px 'JetBrains Mono', monospace";
        fctx.fillText(formatHz(state.testFreq), inX0 + inW / 2, inY + 13);

        branches.forEach((b) => {
          const boxL = filterX - boxW / 2;
          const boxR = filterX + boxW / 2;
          const drvLeft = drvX - b.size * 0.7;

          // Wire from Input to Filter
          fctx.strokeStyle = "rgba(255,255,255,0.18)";
          fctx.lineWidth = 2;
          fctx.beginPath();
          fctx.moveTo(inX0 + inW, inY);
          fctx.bezierCurveTo(inX0 + inW + 24, inY, boxL - 24, b.y, boxL, b.y);
          fctx.stroke();

          // Wire from Filter to Driver (brightness reflects passed energy!)
          fctx.strokeStyle = b.color;
          fctx.globalAlpha = 0.2 + b.gain * 0.8;
          fctx.lineWidth = 1.5 + b.gain * 3;
          fctx.beginPath();
          fctx.moveTo(boxR, b.y);
          fctx.lineTo(drvLeft, b.y);
          fctx.stroke();

          // Animated energy pulse dots
          for (let p = 0; p < 3; p++) {
            const t = ((state.phase * 0.35 + p / 3) % 1);
            const px = boxR + t * Math.max(8, drvLeft - boxR);
            fctx.fillStyle = b.color;
            fctx.beginPath();
            fctx.arc(px, b.y, 2 + b.gain * 3.2, 0, TAU);
            fctx.fill();
          }
          fctx.globalAlpha = 1;

          // Filter Box
          fctx.fillStyle = "#0b101b";
          fctx.strokeStyle = b.color;
          fctx.lineWidth = 1.8;
          fctx.beginPath();
          fctx.roundRect(boxL, b.y - 19, boxW, 38, 8);
          fctx.fill();
          fctx.stroke();
          fctx.fillStyle = b.color;
          fctx.font = compactF ? "700 10px 'JetBrains Mono', monospace" : "700 11px 'JetBrains Mono', monospace";
          fctx.textAlign = "center";
          fctx.fillText(b.label, filterX, b.y - 2);
          fctx.fillStyle = "#94a3b8";
          fctx.font = "10px 'JetBrains Mono', monospace";
          fctx.fillText(Math.round(b.gain * 100) + "%", filterX, b.y + 12);

          // Animated Driver
          const exc = Math.sin(state.phase * 1.8) * b.gain * (compactF ? 5 : 8);
          drawSpeakerCutaway(fctx, drvX, b.y, b.size, exc, {
            color: b.color,
            isTweeter: b.tw
          });
          fctx.fillStyle = "#e2e8f0";
          fctx.font = "600 10px 'Space Grotesk', sans-serif";
          if (compactF) {
            fctx.textAlign = "center";
            fctx.fillText(b.drv, drvX, b.y + b.size + 13);
          } else {
            fctx.textAlign = "left";
            fctx.fillText(b.drv, drvX + b.size * 0.45, b.y + 4);
          }
        });

        // 2. Bode Plot Canvas
        const { ctx: bctx, w: bw, h: bh } = setupCanvas(bodeCanvas);
        bctx.clearRect(0, 0, bw, bh);
        const pad = { l: 44, r: 18, t: 20, b: 28 };
        drawFreqGrid(bctx, pad, bw, bh, -30, 6);
        const x0 = pad.l, x1 = bw - pad.r, y0 = pad.t, y1 = bh - pad.b;

        function plotCurve(fn, color, dashed = false) {
          bctx.save();
          bctx.strokeStyle = color;
          bctx.lineWidth = dashed ? 1.8 : 2.6;
          if (dashed) bctx.setLineDash([5, 4]);
          bctx.beginPath();
          for (let i = 0; i <= 180; i++) {
            const f = sliderToLogFreq((i / 180) * 1000);
            const db = clamp(fn(f), -30, 6);
            const x = freqToX(f, x0, x1);
            const y = dbToY(db, y0, y1, -30, 6);
            if (i === 0) bctx.moveTo(x, y);
            else bctx.lineTo(x, y);
          }
          bctx.stroke();
          bctx.restore();
        }

        plotCurve((f) => lpMagDb(f, state.fc1, state.order), "#34d399");
        if (is3) {
          plotCurve((f) => hpMagDb(f, state.fc1, state.order) + lpMagDb(f, state.fc2, state.order), "#fb923c");
        }
        plotCurve((f) => hpMagDb(f, is3 ? state.fc2 : state.fc1, state.order), "#22d3ee");

        // Summed energy curve (power sum illustration)
        plotCurve((f) => {
          const pLp = Math.pow(10, lpMagDb(f, state.fc1, state.order) / 10);
          const pBp = is3 ? Math.pow(10, (hpMagDb(f, state.fc1, state.order) + lpMagDb(f, state.fc2, state.order)) / 10) : 0;
          const pHp = Math.pow(10, hpMagDb(f, is3 ? state.fc2 : state.fc1, state.order) / 10);
          return 10 * Math.log10(Math.max(1e-4, pLp + pBp + pHp));
        }, "rgba(241,245,249,0.7)", true);

        // Probe line
        const px = freqToX(state.testFreq, x0, x1);
        bctx.strokeStyle = "rgba(255,255,255,0.65)";
        bctx.lineWidth = 1.5;
        bctx.beginPath();
        bctx.moveTo(px, y0);
        bctx.lineTo(px, y1);
        bctx.stroke();
      },
      destroy() {
        if (state.audition !== "off") window.R4_AUDIO.setSourceMode("off");
      }
    };
  }

  // =========================================================================
  // SIMULATOR 04: HOME THEATRE (2.1 / 5.1 Bass Management)
  // =========================================================================
  function createHomeTheatreSim(container, app) {
    const state = {
      fc: 100,
      speakerSize: "small", // 'small' | 'large'
      testFreq: 60,
      audition: "off",
      phase: 0
    };

    container.innerHTML = `
      <div class="controls-bar">
        <div class="control-group">
          <div class="control-label-row">
            <span>Decoder Crossover Setting</span>
            <span class="control-value violet" id="ht-fc-val">100 Hz</span>
          </div>
          <div class="pill-row" id="ht-fc-pills">
            <button class="pill-btn" data-fc="60">60 Hz</button>
            <button class="pill-btn" data-fc="80">80 Hz (THX)</button>
            <button class="pill-btn active" data-fc="100">100 Hz</button>
            <button class="pill-btn" data-fc="120">120 Hz</button>
            <button class="pill-btn" data-fc="150">150 Hz</button>
          </div>
        </div>
        <div class="control-group" style="max-width:280px">
          <div class="control-label-row"><span>Main Speakers Setting</span></div>
          <div class="pill-row" id="ht-size-pills">
            <button class="pill-btn active" data-size="small">SMALL (Bass Managed)</button>
            <button class="pill-btn" data-size="large">LARGE (Full Range)</button>
          </div>
        </div>
        <div class="control-group">
          <div class="control-label-row">
            <span>Movie / Music Sound Frequency</span>
            <span class="control-value" id="ht-test-val">60 Hz</span>
          </div>
          <input type="range" id="ht-test" class="studio-slider" min="0" max="1000" value="${logFreqToSlider(60, 20, 6000)}" />
        </div>
      </div>

      <div class="pill-row" style="align-items:center; justify-content:space-between">
        <div class="pill-row" id="ht-scene-pills">
          <button class="pill-btn active" data-f="45">45 Hz Explosion</button>
          <button class="pill-btn" data-f="85">85 Hz Bass Guitar</button>
          <button class="pill-btn" data-f="350">350 Hz Dialogue</button>
          <button class="pill-btn" data-f="3500">3.5 kHz Glass / Effects</button>
        </div>
        <div class="pill-row" id="ht-aud-pills">
          <button class="pill-btn active" data-aud="off">Audio Off</button>
          <button class="pill-btn" data-aud="sub">Hear Sub Only</button>
          <button class="pill-btn" data-aud="mains">Hear Mains Only</button>
        </div>
      </div>

      <div class="sim-grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">2.1 / 5.1 Decoder Bass Routing</span>
            <span class="badge badge-violet" id="ht-route-badge">Routing to Subwoofer</span>
          </div>
          <div class="canvas-wrap" style="height:290px">
            <canvas id="ht-route-canvas"></canvas>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <span class="card-title">Decoder Frequency Split Graph</span>
            <span class="badge badge-cyan">20 Hz – 4 kHz</span>
          </div>
          <div class="canvas-wrap" style="height:290px">
            <canvas id="ht-graph-canvas"></canvas>
          </div>
        </div>
      </div>
    `;

    const testSlider = container.querySelector("#ht-test");
    const routeCanvas = container.querySelector("#ht-route-canvas");
    const graphCanvas = container.querySelector("#ht-graph-canvas");

    function syncAudio() {
      if (state.audition === "off") {
        window.R4_AUDIO.setSourceMode("off");
        return;
      }
      app.ensureAudioOn();
      if (state.audition === "sub") {
        window.R4_AUDIO.setFilter("lowpass", state.fc, 2);
      } else {
        window.R4_AUDIO.setFilter(state.speakerSize === "small" ? "highpass" : "bypass", state.fc, 2);
      }
      window.R4_AUDIO.setChannelGain(0.85);
      window.R4_AUDIO.setSourceMode("pink");
    }

    function updateUI() {
      container.querySelector("#ht-fc-val").textContent = state.fc + " Hz";
      container.querySelector("#ht-test-val").textContent = formatHz(state.testFreq);
      const badge = container.querySelector("#ht-route-badge");
      if (state.speakerSize === "large") {
        badge.textContent = "Mains: Full Range + LFE to Sub";
      } else if (state.testFreq < state.fc) {
        badge.textContent = `< ${state.fc} Hz → Routed to Subwoofer`;
      } else {
        badge.textContent = `> ${state.fc} Hz → Routed to Main Speakers`;
      }
      if (state.audition !== "off") syncAudio();
    }

    container.querySelectorAll("#ht-fc-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#ht-fc-pills .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.fc = Number(b.dataset.fc);
        updateUI();
      });
    });

    container.querySelectorAll("#ht-size-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#ht-size-pills .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.speakerSize = b.dataset.size;
        updateUI();
      });
    });

    testSlider.addEventListener("input", () => {
      state.testFreq = sliderToLogFreq(Number(testSlider.value), 20, 6000);
      updateUI();
    });

    container.querySelectorAll("#ht-scene-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#ht-scene-pills .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.testFreq = Number(b.dataset.f);
        testSlider.value = logFreqToSlider(state.testFreq, 20, 6000);
        updateUI();
      });
    });

    container.querySelectorAll("#ht-aud-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#ht-aud-pills .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.audition = b.dataset.aud;
        syncAudio();
      });
    });

    updateUI();

    return {
      update(dt, paused) {
        if (!paused) state.phase += dt * 4.2;

        const subDb = lpMagDb(state.testFreq, state.fc, 2);
        const mainsDb = state.speakerSize === "small" ? hpMagDb(state.testFreq, state.fc, 2) : 0;
        const subGain = clamp(Math.pow(10, subDb / 20), 0.04, 1);
        const mainsGain = clamp(Math.pow(10, mainsDb / 20), 0.04, 1);

        // 1. Routing Canvas
        const { ctx: rctx, w: rw, h: rh } = setupCanvas(routeCanvas);
        rctx.clearRect(0, 0, rw, rh);

        const compactR = rw < 480;
        const srcW = compactR ? 78 : 114;
        const srcX0 = 10;
        const srcY = rh * 0.5;
        const decW = compactR ? 104 : 136;
        const decX = compactR ? rw * 0.44 : rw * 0.42;
        const decY = rh * 0.5;
        const subX = compactR ? rw - 48 : rw * 0.78;
        const subY = rh * 0.28;
        const mainY = rh * 0.72;

        // Input box
        rctx.fillStyle = "rgba(255,255,255,0.05)";
        rctx.strokeStyle = "rgba(255,255,255,0.22)";
        rctx.beginPath();
        rctx.roundRect(srcX0, srcY - 26, srcW, 52, 10);
        rctx.fill();
        rctx.stroke();
        rctx.fillStyle = "#f1f5f9";
        rctx.font = compactR ? "700 10px 'Space Grotesk', sans-serif" : "700 11px 'Space Grotesk', sans-serif";
        rctx.textAlign = "center";
        rctx.fillText(compactR ? "AUDIO" : "MOVIE / MUSIC", srcX0 + srcW / 2, srcY - 4);
        rctx.fillStyle = "#22d3ee";
        rctx.font = compactR ? "10px 'JetBrains Mono', monospace" : "11px 'JetBrains Mono', monospace";
        rctx.fillText(formatHz(state.testFreq), srcX0 + srcW / 2, srcY + 13);

        // Wire Input -> Decoder
        rctx.strokeStyle = "rgba(255,255,255,0.25)";
        rctx.lineWidth = 2.5;
        rctx.beginPath();
        rctx.moveTo(srcX0 + srcW, srcY);
        rctx.lineTo(decX - decW / 2, decY);
        rctx.stroke();

        // Decoder box
        rctx.fillStyle = "#0e1526";
        rctx.strokeStyle = "#a78bfa";
        rctx.lineWidth = 2;
        rctx.beginPath();
        rctx.roundRect(decX - decW / 2, decY - 34, decW, 68, 12);
        rctx.fill();
        rctx.stroke();
        rctx.fillStyle = "#a78bfa";
        rctx.font = compactR ? "700 10px 'JetBrains Mono', monospace" : "700 11px 'JetBrains Mono', monospace";
        rctx.fillText("AVR DECODER", decX, decY - 12);
        rctx.fillStyle = "#f1f5f9";
        rctx.font = compactR ? "600 10px 'Inter', sans-serif" : "600 11px 'Inter', sans-serif";
        rctx.fillText(compactR ? "Bass Mgmt" : "Bass Management", decX, decY + 4);
        rctx.fillStyle = "#94a3b8";
        rctx.font = "10px 'JetBrains Mono', monospace";
        rctx.fillText(`${state.fc}Hz • ${state.speakerSize.toUpperCase()}`, decX, decY + 19);

        // Paths from Decoder -> Subwoofer & Mains
        const paths = [
          { y: subY, gain: subGain, color: "#a78bfa", label: compactR ? "SUB" : "SUBWOOFER", size: compactR ? 24 : 34 },
          { y: mainY, gain: mainsGain, color: "#22d3ee", label: compactR ? "MAINS" : "MAIN SPEAKERS", size: compactR ? 20 : 28 }
        ];

        paths.forEach((p) => {
          const decRight = decX + decW / 2;
          const drvLeft = subX - p.size * 0.72;
          rctx.strokeStyle = p.color;
          rctx.globalAlpha = 0.2 + p.gain * 0.8;
          rctx.lineWidth = 1.5 + p.gain * 3;
          rctx.beginPath();
          rctx.moveTo(decRight, decY);
          rctx.bezierCurveTo(decRight + 22, decY, drvLeft - 22, p.y, drvLeft, p.y);
          rctx.stroke();

          for (let i = 0; i < 3; i++) {
            const t = (state.phase * 0.35 + i / 3) % 1;
            const px = decRight + t * Math.max(8, drvLeft - decRight);
            const py = decY + (p.y - decY) * t;
            rctx.fillStyle = p.color;
            rctx.beginPath();
            rctx.arc(px, py, 2 + p.gain * 3.2, 0, TAU);
            rctx.fill();
          }
          rctx.globalAlpha = 1;

          drawSpeakerCutaway(rctx, subX, p.y, p.size, Math.sin(state.phase * 1.6) * p.gain * (compactR ? 5 : 8), {
            color: p.color
          });
          if (compactR) {
            rctx.fillStyle = "#f1f5f9";
            rctx.font = "600 10px 'Space Grotesk', sans-serif";
            rctx.textAlign = "center";
            rctx.fillText(`${p.label} (${Math.round(p.gain * 100)}%)`, subX, p.y + p.size + 13);
          } else {
            rctx.fillStyle = "#f1f5f9";
            rctx.font = "600 11px 'Space Grotesk', sans-serif";
            rctx.textAlign = "left";
            rctx.fillText(p.label, subX + 22, p.y - 4);
            rctx.fillStyle = p.color;
            rctx.font = "10px 'JetBrains Mono', monospace";
            rctx.fillText(Math.round(p.gain * 100) + "%", subX + 22, p.y + 12);
          }
        });

        // 2. Graph Canvas (20 Hz - 4000 Hz)
        const { ctx: gctx, w: gw, h: gh } = setupCanvas(graphCanvas);
        gctx.clearRect(0, 0, gw, gh);
        const pad = { l: 44, r: 18, t: 18, b: 28 };
        drawFreqGrid(gctx, pad, gw, gh, -30, 6, 20, 4000);
        const x0 = pad.l, x1 = gw - pad.r, y0 = pad.t, y1 = gh - pad.b;

        function drawCurve(fn, color) {
          gctx.strokeStyle = color;
          gctx.lineWidth = 2.6;
          gctx.beginPath();
          for (let i = 0; i <= 160; i++) {
            const f = sliderToLogFreq((i / 160) * 1000, 20, 4000);
            const db = clamp(fn(f), -30, 6);
            const x = freqToX(f, x0, x1, 20, 4000);
            const y = dbToY(db, y0, y1, -30, 6);
            if (i === 0) gctx.moveTo(x, y);
            else gctx.lineTo(x, y);
          }
          gctx.stroke();
        }

        drawCurve((f) => lpMagDb(f, state.fc, 2), "#a78bfa");
        drawCurve((f) => (state.speakerSize === "small" ? hpMagDb(f, state.fc, 2) : 0), "#22d3ee");

        const px = freqToX(clamp(state.testFreq, 20, 4000), x0, x1, 20, 4000);
        gctx.strokeStyle = "#ffffff";
        gctx.lineWidth = 1.6;
        gctx.beginPath();
        gctx.moveTo(px, y0);
        gctx.lineTo(px, y1);
        gctx.stroke();
      },
      destroy() {
        if (state.audition !== "off") window.R4_AUDIO.setSourceMode("off");
      }
    };
  }

  // =========================================================================
  // SIMULATOR 05: SIMPLE SPEAKER DESIGN (Natural Woofer Roll-off + Cap)
  // =========================================================================
  function createSimpleDesignSim(container) {
    const state = {
      wooferRoll: 3200,
      peaky: false,
      capUf: 6.8,
      ohms: 8,
      phase: 0
    };

    container.innerHTML = `
      <div class="controls-bar">
        <div class="control-group">
          <div class="control-label-row">
            <span>Woofer Natural Roll-off</span>
            <span class="control-value emerald" id="sd-roll-val">3.2 kHz</span>
          </div>
          <input type="range" id="sd-roll" class="studio-slider emerald" min="1500" max="6500" step="100" value="3200" />
        </div>
        <div class="control-group" style="max-width:240px">
          <div class="control-label-row"><span>Woofer HF Behaviour</span></div>
          <div class="pill-row" id="sd-peak-pills">
            <button class="pill-btn active" data-peaky="0">Smooth Roll-Off</button>
            <button class="pill-btn" data-peaky="1">Breakup Peak</button>
          </div>
        </div>
        <div class="control-group">
          <div class="control-label-row">
            <span>Tweeter Series Capacitor (8Ω)</span>
            <span class="control-value" id="sd-cap-val">6.8 µF (fc = 2.9 kHz)</span>
          </div>
          <div class="pill-row" id="sd-cap-pills">
            <button class="pill-btn" data-uf="3.3">3.3 µF</button>
            <button class="pill-btn" data-uf="4.7">4.7 µF</button>
            <button class="pill-btn active" data-uf="6.8">6.8 µF</button>
            <button class="pill-btn" data-uf="10">10 µF</button>
          </div>
        </div>
      </div>

      <div class="sim-grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Simple 2-Way Circuit (No Woofer Inductor)</span>
            <span class="badge badge-emerald">SATELLITE / BUDGET DESIGN</span>
          </div>
          <div class="canvas-wrap" style="height:280px">
            <canvas id="sd-circuit-canvas"></canvas>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <span class="card-title">Acoustic Blending &amp; Summed Response</span>
            <span class="badge badge-cyan" id="sd-blend-badge">Good Smooth Blend</span>
          </div>
          <div class="canvas-wrap" style="height:280px">
            <canvas id="sd-graph-canvas"></canvas>
          </div>
        </div>
      </div>
    `;

    const rollSlider = container.querySelector("#sd-roll");
    const circuitCanvas = container.querySelector("#sd-circuit-canvas");
    const graphCanvas = container.querySelector("#sd-graph-canvas");

    function tweeterFc() {
      return 1 / (TAU * state.ohms * (state.capUf * 1e-6));
    }

    function wooferRespDb(f) {
      let db = lpMagDb(f, state.wooferRoll, 1.5);
      if (state.peaky) {
        const peak = 5.5 * Math.exp(-Math.pow((Math.log10(f) - Math.log10(state.wooferRoll * 1.15)) / 0.12, 2));
        db += peak;
      }
      return db;
    }

    function updateUI() {
      const fcT = tweeterFc();
      container.querySelector("#sd-roll-val").textContent = formatHz(state.wooferRoll);
      container.querySelector("#sd-cap-val").textContent = `${state.capUf} µF (fc = ${formatHz(fcT)})`;

      // Evaluate blend
      const gap = Math.abs(Math.log2(fcT / state.wooferRoll));
      const badge = container.querySelector("#sd-blend-badge");
      if (state.peaky) {
        badge.textContent = "Harsh Breakup Peak Overlap!";
        badge.className = "badge badge-rose";
      } else if (gap < 0.45) {
        badge.textContent = "Clean Acoustic Blend!";
        badge.className = "badge badge-emerald";
      } else if (fcT > state.wooferRoll * 1.4) {
        badge.textContent = "Midrange Dip (Gap between drivers)";
        badge.className = "badge badge-orange";
      } else {
        badge.textContent = "Overlap Bump (+dB)";
        badge.className = "badge badge-orange";
      }
    }

    rollSlider.addEventListener("input", () => {
      state.wooferRoll = Number(rollSlider.value);
      updateUI();
    });

    container.querySelectorAll("#sd-peak-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#sd-peak-pills .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.peaky = b.dataset.peaky === "1";
        updateUI();
      });
    });

    container.querySelectorAll("#sd-cap-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#sd-cap-pills .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.capUf = Number(b.dataset.uf);
        updateUI();
      });
    });

    updateUI();

    return {
      update(dt, paused) {
        if (!paused) state.phase += dt * 4;

        // 1. Circuit Diagram Canvas
        const { ctx: cctx, w: cw, h: ch } = setupCanvas(circuitCanvas);
        cctx.clearRect(0, 0, cw, ch);

        const compactS = cw < 460;
        const ampW = compactS ? 54 : 76;
        const ampX0 = 12;
        const ampY = ch / 2;
        const wY = ch * 0.28, tY = ch * 0.72;
        const drvX = compactS ? cw - 44 : cw * 0.78;
        const badgeW = compactS ? 116 : 155;
        const badgeX = compactS ? cw * 0.44 - badgeW / 2 : cw * 0.34;
        const capX = compactS ? cw * 0.44 : cw * 0.45;

        // Amp Box
        cctx.fillStyle = "rgba(255,255,255,0.06)";
        cctx.strokeStyle = "rgba(255,255,255,0.3)";
        cctx.lineWidth = 1.6;
        cctx.beginPath();
        cctx.roundRect(ampX0, ampY - 24, ampW, 48, 10);
        cctx.fill();
        cctx.stroke();
        cctx.fillStyle = "#f1f5f9";
        cctx.font = "700 12px 'Space Grotesk', sans-serif";
        cctx.textAlign = "center";
        cctx.fillText("AMP", ampX0 + ampW / 2, ampY + 4);

        // Top Branch: Direct to Woofer (No Low-Pass!)
        cctx.strokeStyle = "#34d399";
        cctx.lineWidth = 2.5;
        cctx.beginPath();
        cctx.moveTo(ampX0 + ampW, ampY - 10);
        cctx.lineTo(ampX0 + ampW + 22, wY);
        cctx.lineTo(drvX - 30, wY);
        cctx.stroke();

        cctx.fillStyle = "rgba(52, 211, 153, 0.14)";
        cctx.strokeStyle = "#34d399";
        cctx.beginPath();
        cctx.roundRect(badgeX, wY - 15, badgeW, 30, 8);
        cctx.fill();
        cctx.stroke();
        cctx.fillStyle = "#34d399";
        cctx.font = compactS ? "600 9.5px 'JetBrains Mono', monospace" : "600 11px 'JetBrains Mono', monospace";
        cctx.fillText(compactS ? "DIRECT (No LPF)" : "FULL-RANGE (No LPF)", badgeX + badgeW / 2, wY + 4);

        // Bottom Branch: Capacitor -> Tweeter
        cctx.strokeStyle = "#22d3ee";
        cctx.lineWidth = 2.5;
        cctx.beginPath();
        cctx.moveTo(ampX0 + ampW, ampY + 10);
        cctx.lineTo(ampX0 + ampW + 22, tY);
        cctx.lineTo(capX - 10, tY);
        cctx.moveTo(capX + 10, tY);
        cctx.lineTo(drvX - 30, tY);
        cctx.stroke();

        // Capacitor Symbol
        cctx.strokeStyle = "#fb923c";
        cctx.lineWidth = 3.5;
        cctx.beginPath();
        cctx.moveTo(capX - 10, tY - 18);
        cctx.lineTo(capX - 10, tY + 18);
        cctx.moveTo(capX + 10, tY - 18);
        cctx.lineTo(capX + 10, tY + 18);
        cctx.stroke();
        cctx.fillStyle = "#fb923c";
        cctx.font = compactS ? "700 10px 'JetBrains Mono', monospace" : "700 11px 'JetBrains Mono', monospace";
        cctx.fillText(`CAP (${state.capUf} µF)`, capX, tY - 25);

        drawSpeakerCutaway(cctx, drvX, wY, compactS ? 26 : 34, Math.sin(state.phase) * 5, {
          color: "#34d399",
          breakup: state.peaky ? 0.55 : 0.15,
          phase: state.phase
        });
        drawSpeakerCutaway(cctx, drvX, tY, compactS ? 18 : 22, Math.sin(state.phase * 2.2) * 3, {
          color: "#22d3ee",
          isTweeter: true
        });
        if (compactS) {
          cctx.fillStyle = "#f1f5f9";
          cctx.font = "600 10px 'Space Grotesk', sans-serif";
          cctx.textAlign = "center";
          cctx.fillText("WOOFER", drvX, wY + 38);
          cctx.fillText("TWEETER", drvX, tY + 31);
        } else {
          cctx.fillStyle = "#f1f5f9";
          cctx.font = "600 11px 'Space Grotesk', sans-serif";
          cctx.textAlign = "left";
          cctx.fillText("WOOFER", drvX + 18, wY - 2);
          cctx.fillStyle = "#94a3b8";
          cctx.font = "10px 'Inter', sans-serif";
          cctx.fillText("Natural Roll-off", drvX + 18, wY + 13);
          cctx.fillStyle = "#f1f5f9";
          cctx.font = "600 11px 'Space Grotesk', sans-serif";
          cctx.fillText("TWEETER", drvX + 18, tY + 4);
        }

        // 2. Graph Canvas
        const { ctx: gctx, w: gw, h: gh } = setupCanvas(graphCanvas);
        gctx.clearRect(0, 0, gw, gh);
        const pad = { l: 44, r: 18, t: 20, b: 28 };
        drawFreqGrid(gctx, pad, gw, gh, -24, 9);
        const x0 = pad.l, x1 = gw - pad.r, y0 = pad.t, y1 = gh - pad.b;
        const fcT = tweeterFc();

        function plot(fn, color, lw = 2.4, dash = false) {
          gctx.save();
          gctx.strokeStyle = color;
          gctx.lineWidth = lw;
          if (dash) gctx.setLineDash([5, 4]);
          gctx.beginPath();
          for (let i = 0; i <= 180; i++) {
            const f = sliderToLogFreq((i / 180) * 1000);
            const db = clamp(fn(f), -24, 9);
            const x = freqToX(f, x0, x1);
            const y = dbToY(db, y0, y1, -24, 9);
            if (i === 0) gctx.moveTo(x, y);
            else gctx.lineTo(x, y);
          }
          gctx.stroke();
          gctx.restore();
        }

        plot(wooferRespDb, "#34d399", 2.4);
        plot((f) => hpMagDb(f, fcT, 1), "#22d3ee", 2.4);
        plot((f) => {
          const pW = Math.pow(10, wooferRespDb(f) / 10);
          const pT = Math.pow(10, hpMagDb(f, fcT, 1) / 10);
          return 10 * Math.log10(Math.max(1e-4, pW + pT));
        }, "#ffffff", 2.2, true);
      }
    };
  }

  // =========================================================================
  // SIMULATOR 06: TWEETER CAPACITOR LAB (High-Pass Filter + C = 1/(2πRf))
  // =========================================================================
  function createTweeterCapSim(container, app) {
    const state = {
      connected: true,
      ohms: 4,
      fc: 3000,
      testFreq: 200,
      playing: false,
      sourceType: "sine",
      phase: 0
    };

    function calcUf(r, f) {
      return (1 / (TAU * r * f)) * 1e6;
    }

    container.innerHTML = `
      <div class="controls-bar">
        <div class="control-group" style="max-width:265px">
          <div class="control-label-row"><span>High-Pass Capacitor Switch</span></div>
          <div class="pill-row" id="tc-conn-pills">
            <button class="pill-btn active-emerald" data-conn="1">● Connected (HPF ON)</button>
            <button class="pill-btn" data-conn="0">Bypassed (Direct)</button>
          </div>
        </div>
        <div class="control-group" style="max-width:210px">
          <div class="control-label-row">
            <span>Tweeter Impedance (R)</span>
            <span class="control-value" id="tc-ohm-val">4 Ω</span>
          </div>
          <div class="pill-row" id="tc-ohm-pills">
            <button class="pill-btn active" data-r="4">4 Ω (Cyan)</button>
            <button class="pill-btn active-orange" style="background:transparent;border-color:var(--border-subtle);color:var(--text-secondary)" data-r="8">8 Ω (Orange)</button>
          </div>
        </div>
        <div class="control-group">
          <div class="control-label-row">
            <span>Target Cut-off Frequency (f)</span>
            <span class="control-value orange" id="tc-fc-val">3,000 Hz</span>
          </div>
          <input type="range" id="tc-fc" class="studio-slider orange" min="1000" max="7000" step="100" value="3000" />
        </div>
        <div class="control-group">
          <div class="control-label-row">
            <span>Test Signal Frequency</span>
            <span class="control-value" id="tc-test-val">200 Hz</span>
          </div>
          <input type="range" id="tc-test" class="studio-slider" min="0" max="1000" value="${logFreqToSlider(200)}" />
        </div>
      </div>

      <div class="pill-row" style="align-items:center; justify-content:space-between">
        <div class="pill-row" id="tc-presets">
          <button class="pill-btn" data-tf="100">Test 100 Hz (Dangerous Bass!)</button>
          <button class="pill-btn active" data-tf="200">Test 200 Hz</button>
          <button class="pill-btn" data-tf="1500">Test 1.5 kHz</button>
          <button class="pill-btn" data-tf="3000">Test 3 kHz</button>
          <button class="pill-btn" data-tf="8000">Test 8 kHz (Treble)</button>
        </div>
        <div class="pill-row">
          <button class="action-btn emerald" id="tc-tone-btn">▶ Hear Sine Tone</button>
          <button class="action-btn" id="tc-noise-btn">▶ Hear Pink Noise Filter</button>
        </div>
      </div>

      <div class="formula-box">
        <span>C = 1 ÷ (2 × π × R × f)</span>
        <span id="tc-formula-result">C = 1 ÷ (2 × π × 4Ω × 3,000Hz) = <strong>13.3 µF</strong></span>
        <span class="badge badge-orange">Non-Polarized / Film Cap Only</span>
      </div>

      <div class="sim-grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Series Capacitor Circuit &amp; Tweeter Protection</span>
            <span class="badge badge-emerald" id="tc-safe-badge">SAFE • Bass Blocked (-23.5 dB)</span>
          </div>
          <div class="canvas-wrap" style="height:265px">
            <canvas id="tc-circuit-canvas"></canvas>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <span class="card-title">High-Pass Filter Curve (6 dB/octave)</span>
            <span class="badge badge-cyan" id="tc-db-badge">-23.5 dB at 200 Hz</span>
          </div>
          <div class="canvas-wrap" style="height:265px">
            <canvas id="tc-graph-canvas"></canvas>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Quick Reference Table (4Ω Cyan vs 8Ω Orange)</span>
          <span class="badge">Tap any row to apply</span>
        </div>
        <div class="table-scroll">
          <table class="calc-table">
            <thead>
              <tr><th>Cut-off Frequency (f)</th><th>4 Ω Tweeter (µF)</th><th>8 Ω Tweeter (µF)</th><th>Standard Practical Value</th></tr>
            </thead>
            <tbody>
              <tr data-row-f="2000" style="cursor:pointer"><td>2,000 Hz</td><td class="cyan-text">19.9 µF</td><td class="orange-text">10.0 µF</td><td>20 µF / 10 µF</td></tr>
              <tr data-row-f="3000" class="highlighted" style="cursor:pointer"><td>3,000 Hz</td><td class="cyan-text">13.3 µF</td><td class="orange-text">6.6 µF</td><td>13.3 µF (12–15) / 6.8 µF</td></tr>
              <tr data-row-f="4000" style="cursor:pointer"><td>4,000 Hz</td><td class="cyan-text">10.0 µF</td><td class="orange-text">5.0 µF</td><td>10 µF / 4.7 µF</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    const fcSlider = container.querySelector("#tc-fc");
    const testSlider = container.querySelector("#tc-test");
    const toneBtn = container.querySelector("#tc-tone-btn");
    const noiseBtn = container.querySelector("#tc-noise-btn");
    const circuitCanvas = container.querySelector("#tc-circuit-canvas");
    const graphCanvas = container.querySelector("#tc-graph-canvas");

    function syncAudio() {
      if (!state.playing) {
        window.R4_AUDIO.setSourceMode("off");
        return;
      }
      app.ensureAudioOn();
      window.R4_AUDIO.setFilter(state.connected ? "highpass" : "bypass", state.fc, 1);
      window.R4_AUDIO.setFrequency(state.testFreq);
      window.R4_AUDIO.setChannelGain(0.8);
      window.R4_AUDIO.setSourceMode(state.sourceType);
    }

    function updateUI() {
      const uf = calcUf(state.ohms, state.fc);
      const db = state.connected ? hpMagDb(state.testFreq, state.fc, 1) : 0;
      const danger = !state.connected && state.testFreq < 800;

      container.querySelector("#tc-ohm-val").textContent = state.ohms + " Ω";
      container.querySelector("#tc-ohm-val").className = "control-value " + (state.ohms === 4 ? "" : "orange");
      container.querySelector("#tc-fc-val").textContent = state.fc.toLocaleString() + " Hz";
      container.querySelector("#tc-test-val").textContent = formatHz(state.testFreq);
      container.querySelector("#tc-formula-result").innerHTML =
        `C = 1 ÷ (2 × π × ${state.ohms}Ω × ${state.fc.toLocaleString()}Hz) = <strong>${uf.toFixed(1)} µF</strong>`;

      const safeBadge = container.querySelector("#tc-safe-badge");
      if (danger) {
        safeBadge.textContent = "DANGER • Low Bass Over-Excursion!";
        safeBadge.className = "badge badge-rose";
      } else if (state.connected) {
        safeBadge.textContent = `CAPACITOR ON • ${db.toFixed(1)} dB at ${formatHz(state.testFreq)}`;
        safeBadge.className = "badge badge-emerald";
      } else {
        safeBadge.textContent = "BYPASSED • Full-Range Signal";
        safeBadge.className = "badge badge-orange";
      }
      container.querySelector("#tc-db-badge").textContent = `${db.toFixed(1)} dB at ${formatHz(state.testFreq)}`;

      container.querySelectorAll("tbody tr").forEach((tr) => {
        tr.classList.toggle("highlighted", Number(tr.dataset.rowF) === state.fc);
      });

      if (state.playing) syncAudio();
    }

    container.querySelectorAll("#tc-conn-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#tc-conn-pills .pill-btn").forEach((x) => {
          x.classList.remove("active-emerald", "active-rose");
        });
        state.connected = b.dataset.conn === "1";
        b.classList.add(state.connected ? "active-emerald" : "active-rose");
        updateUI();
      });
    });

    container.querySelectorAll("#tc-ohm-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#tc-ohm-pills .pill-btn").forEach((x) => {
          x.classList.remove("active", "active-orange");
          x.style.background = "";
          x.style.borderColor = "";
          x.style.color = "";
        });
        state.ohms = Number(b.dataset.r);
        b.classList.add(state.ohms === 4 ? "active" : "active-orange");
        updateUI();
      });
    });

    fcSlider.addEventListener("input", () => {
      state.fc = Number(fcSlider.value);
      updateUI();
    });

    testSlider.addEventListener("input", () => {
      state.testFreq = sliderToLogFreq(Number(testSlider.value));
      updateUI();
    });

    container.querySelectorAll("#tc-presets .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#tc-presets .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.testFreq = Number(b.dataset.tf);
        testSlider.value = logFreqToSlider(state.testFreq);
        updateUI();
      });
    });

    container.querySelectorAll("tbody tr").forEach((tr) => {
      tr.addEventListener("click", () => {
        state.fc = Number(tr.dataset.rowF);
        fcSlider.value = state.fc;
        updateUI();
      });
    });

    function toggleAudio(type) {
      if (state.playing && state.sourceType === type) {
        state.playing = false;
      } else {
        state.playing = true;
        state.sourceType = type;
      }
      toneBtn.textContent = state.playing && state.sourceType === "sine" ? "■ Stop Tone" : "▶ Hear Sine Tone";
      noiseBtn.textContent = state.playing && state.sourceType === "pink" ? "■ Stop Noise" : "▶ Hear Pink Noise Filter";
      toneBtn.className = state.playing && state.sourceType === "sine" ? "action-btn rose" : "action-btn emerald";
      noiseBtn.className = state.playing && state.sourceType === "pink" ? "action-btn rose" : "action-btn";
      syncAudio();
    }

    toneBtn.addEventListener("click", () => toggleAudio("sine"));
    noiseBtn.addEventListener("click", () => toggleAudio("pink"));

    updateUI();

    return {
      update(dt, paused) {
        if (!paused) {
          const speed = 1.8 + Math.pow(state.testFreq / 40, 0.45) * 1.1;
          state.phase += dt * speed * TAU;
        }

        const uf = calcUf(state.ohms, state.fc);
        const db = state.connected ? hpMagDb(state.testFreq, state.fc, 1) : 0;
        const passGain = clamp(Math.pow(10, db / 20), 0.03, 1);
        const rawLowStress = state.testFreq < 800 ? clamp(800 / state.testFreq, 1, 2.2) : 0.65;
        const danger = !state.connected && state.testFreq < 800;

        // 1. Circuit & Tweeter Excursion Canvas
        const { ctx: cctx, w: cw, h: ch } = setupCanvas(circuitCanvas);
        cctx.clearRect(0, 0, cw, ch);

        const compactT = cw < 440;
        const posY = ch * 0.36;
        const negY = ch * 0.78;
        const drvX = compactT ? cw - 52 : cw * 0.78;
        const capX = compactT ? cw * 0.44 : cw * 0.45;
        const wireStart = compactT ? 66 : 78;
        const accent = state.ohms === 4 ? "#22d3ee" : "#fb923c";

        // AMP terminal labels
        cctx.fillStyle = "#f1f5f9";
        cctx.font = compactT ? "700 10.5px 'JetBrains Mono', monospace" : "700 12px 'JetBrains Mono', monospace";
        cctx.textAlign = "left";
        cctx.fillText("AMP (+)", 12, posY + 4);
        cctx.fillStyle = "#94a3b8";
        cctx.fillText("AMP (−)", 12, negY + 4);

        // Negative wire straight through
        cctx.strokeStyle = "rgba(148,163,184,0.45)";
        cctx.lineWidth = 2;
        cctx.beginPath();
        cctx.moveTo(wireStart, negY);
        cctx.lineTo(drvX - 28, negY);
        cctx.lineTo(drvX - 28, posY + 24);
        cctx.stroke();

        // Positive wire
        cctx.strokeStyle = danger ? "#f43f5e" : accent;
        cctx.lineWidth = 2.8;
        cctx.beginPath();
        cctx.moveTo(wireStart, posY);
        if (state.connected) {
          cctx.lineTo(capX - 12, posY);
          cctx.moveTo(capX + 12, posY);
          cctx.lineTo(drvX - 30, posY);
        } else {
          cctx.lineTo(drvX - 30, posY);
        }
        cctx.stroke();

        if (state.connected) {
          cctx.strokeStyle = "#fb923c";
          cctx.lineWidth = 4;
          cctx.beginPath();
          cctx.moveTo(capX - 12, posY - 20);
          cctx.lineTo(capX - 12, posY + 20);
          cctx.moveTo(capX + 12, posY - 20);
          cctx.lineTo(capX + 12, posY + 20);
          cctx.stroke();

          cctx.fillStyle = "#fb923c";
          cctx.font = "700 12px 'JetBrains Mono', monospace";
          cctx.textAlign = "center";
          cctx.fillText(`${uf.toFixed(1)} µF`, capX, posY - 28);
          cctx.fillStyle = "#94a3b8";
          cctx.font = "10px 'Inter', sans-serif";
          cctx.fillText("Blocks Low Freq", capX, posY + 34);
        } else {
          cctx.fillStyle = "#f43f5e";
          cctx.font = compactT ? "700 10px 'JetBrains Mono', monospace" : "700 11px 'JetBrains Mono', monospace";
          cctx.textAlign = "center";
          cctx.fillText(compactT ? "BYPASSED (NO CAP)" : "NO CAPACITOR (BYPASSED)", capX, posY - 14);
        }

        const domeExc = Math.sin(state.phase) * 8 * passGain * rawLowStress;
        drawSpeakerCutaway(cctx, drvX, posY + 6, compactT ? 28 : 36, domeExc, {
          color: accent,
          isTweeter: true,
          danger,
          label: `${state.ohms}Ω Tweeter`,
          subLabel: danger ? "OVER-EXCURSION!" : `${Math.round(passGain * 100)}% Signal`
        });

        // 2. Graph Canvas
        const { ctx: gctx, w: gw, h: gh } = setupCanvas(graphCanvas);
        gctx.clearRect(0, 0, gw, gh);
        const pad = { l: 44, r: 18, t: 20, b: 28 };
        drawFreqGrid(gctx, pad, gw, gh, -30, 6);
        const x0 = pad.l, x1 = gw - pad.r, y0 = pad.t, y1 = gh - pad.b;

        // Flat bypassed reference
        gctx.strokeStyle = state.connected ? "rgba(255,255,255,0.18)" : "#f43f5e";
        gctx.lineWidth = state.connected ? 1.5 : 2.8;
        gctx.beginPath();
        gctx.moveTo(x0, dbToY(0, y0, y1, -30, 6));
        gctx.lineTo(x1, dbToY(0, y0, y1, -30, 6));
        gctx.stroke();

        // HPF curve
        gctx.strokeStyle = accent;
        gctx.lineWidth = state.connected ? 2.8 : 1.4;
        gctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const f = sliderToLogFreq((i / 180) * 1000);
          const curveDb = clamp(hpMagDb(f, state.fc, 1), -30, 6);
          const x = freqToX(f, x0, x1);
          const y = dbToY(curveDb, y0, y1, -30, 6);
          if (i === 0) gctx.moveTo(x, y);
          else gctx.lineTo(x, y);
        }
        gctx.stroke();

        // -3dB Cut-off dot
        const fcX = freqToX(state.fc, x0, x1);
        const fcY = dbToY(-3, y0, y1, -30, 6);
        gctx.fillStyle = "#fb923c";
        gctx.beginPath();
        gctx.arc(fcX, fcY, 5.5, 0, TAU);
        gctx.fill();
        gctx.font = "700 11px 'JetBrains Mono', monospace";
        gctx.textAlign = "left";
        gctx.fillText(`fc = ${formatHz(state.fc)} (-3 dB)`, fcX + 8, fcY - 6);

        // Active Test Probe
        const px = freqToX(state.testFreq, x0, x1);
        const py = dbToY(clamp(db, -30, 6), y0, y1, -30, 6);
        gctx.strokeStyle = "rgba(255,255,255,0.45)";
        gctx.lineWidth = 1.4;
        gctx.beginPath();
        gctx.moveTo(px, y0);
        gctx.lineTo(px, y1);
        gctx.stroke();

        gctx.fillStyle = danger ? "#f43f5e" : "#34d399";
        gctx.beginPath();
        gctx.arc(px, py, 6, 0, TAU);
        gctx.fill();
      },
      destroy() {
        if (state.playing) window.R4_AUDIO.setSourceMode("off");
      }
    };
  }

  // =========================================================================
  // SIMULATOR 07: WOOFER & HIGH FREQUENCY (Breakup, Beaming, Roll-Off, LPF)
  // =========================================================================
  function createWooferHfSim(container, app) {
    const state = {
      freq: 250,
      lpfOn: false,
      lpfFc: 2000,
      coneInch: 6.5,
      sweeping: false,
      playing: false,
      sourceType: "sine",
      phase: 0
    };

    container.innerHTML = `
      <div class="controls-bar">
        <div class="control-group" style="flex:1.4">
          <div class="control-label-row">
            <span>Signal Sent to Woofer</span>
            <span class="control-value emerald" id="wh-freq-val">250 Hz</span>
          </div>
          <input type="range" id="wh-freq" class="studio-slider emerald" min="0" max="1000" value="${logFreqToSlider(250, 40, 10000)}" />
        </div>
        <div class="control-group" style="max-width:255px">
          <div class="control-label-row"><span>Woofer Low-Pass Filter (Inductor)</span></div>
          <div class="pill-row" id="wh-lpf-pills">
            <button class="pill-btn active-rose" data-lpf="0">OFF (Direct Full-Range)</button>
            <button class="pill-btn" data-lpf="1">ON (2 kHz LPF)</button>
          </div>
        </div>
        <div class="control-group" style="max-width:190px">
          <div class="control-label-row"><span>Woofer Size</span></div>
          <div class="pill-row" id="wh-size-pills">
            <button class="pill-btn active" data-sz="6.5">6.5"</button>
            <button class="pill-btn" data-sz="10">10"</button>
          </div>
        </div>
        <button class="action-btn" id="wh-sweep-btn">⟳ Sweep</button>
      </div>

      <div class="pill-row" style="align-items:center; justify-content:space-between">
        <div class="pill-row" id="wh-presets">
          <button class="pill-btn" data-f="70">70 Hz (Pure Pistonic Bass)</button>
          <button class="pill-btn active" data-f="250">250 Hz (Clean Midbass)</button>
          <button class="pill-btn" data-f="2400">2.4 kHz (Narrow Dispersion)</button>
          <button class="pill-btn" data-f="4500">4.5 kHz (Cone Breakup + Peaks!)</button>
        </div>
        <div class="pill-row">
          <button class="action-btn emerald" id="wh-tone-btn">▶ Hear Tone</button>
          <button class="action-btn" id="wh-noise-btn">▶ Hear Pink Noise</button>
        </div>
      </div>

      <div class="sim-grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Woofer Cone Motion &amp; Sound Dispersion Pattern</span>
            <span class="badge badge-emerald" id="wh-mode-badge">PISTONIC MOTION • WIDE DISPERSION</span>
          </div>
          <div class="canvas-wrap" style="height:310px">
            <canvas id="wh-phys-canvas"></canvas>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <span class="card-title">Woofer Frequency Response (Roll-off, Peaks/Dips &amp; LPF)</span>
            <span class="badge badge-orange" id="wh-beam-badge">Beam: 180° Wide</span>
          </div>
          <div class="canvas-wrap" style="height:310px">
            <canvas id="wh-graph-canvas"></canvas>
          </div>
        </div>
      </div>
    `;

    const freqSlider = container.querySelector("#wh-freq");
    const sweepBtn = container.querySelector("#wh-sweep-btn");
    const toneBtn = container.querySelector("#wh-tone-btn");
    const noiseBtn = container.querySelector("#wh-noise-btn");
    const physCanvas = container.querySelector("#wh-phys-canvas");
    const graphCanvas = container.querySelector("#wh-graph-canvas");

    function wooferRawDb(f) {
      const sizeScale = 6.5 / state.coneInch;
      const rollFc = 3800 * sizeScale;
      const baseRoll = lpMagDb(f, rollFc, 1.4);
      const breakupCenter = 4300 * sizeScale;
      const peak1 = 5.2 * Math.exp(-Math.pow((Math.log10(f) - Math.log10(breakupCenter)) / 0.08, 2));
      const dip1 = -6.5 * Math.exp(-Math.pow((Math.log10(f) - Math.log10(breakupCenter * 1.42)) / 0.07, 2));
      const peak2 = 4.0 * Math.exp(-Math.pow((Math.log10(f) - Math.log10(breakupCenter * 1.85)) / 0.08, 2));
      return baseRoll + peak1 + dip1 + peak2;
    }

    function totalDb(f) {
      return wooferRawDb(f) + (state.lpfOn ? lpMagDb(f, state.lpfFc, 2) : 0);
    }

    function beamAngleDeg(f) {
      // ka = pi * D * f / 343
      const diamM = state.coneInch * 0.021;
      const ka = (Math.PI * diamM * f) / 343;
      if (ka < 0.7) return 170;
      return clamp(170 / (1 + (ka - 0.7) * 0.85), 32, 170);
    }

    function syncAudio() {
      if (!state.playing) {
        window.R4_AUDIO.setSourceMode("off");
        return;
      }
      app.ensureAudioOn();
      window.R4_AUDIO.setFilter(state.lpfOn ? "lowpass" : "bypass", state.lpfFc, 2);
      window.R4_AUDIO.setFrequency(state.freq);
      window.R4_AUDIO.setChannelGain(0.8);
      window.R4_AUDIO.setSourceMode(state.sourceType);
    }

    function updateUI() {
      container.querySelector("#wh-freq-val").textContent = formatHz(state.freq);
      const beam = Math.round(beamAngleDeg(state.freq));
      container.querySelector("#wh-beam-badge").textContent = `Dispersion: ${beam}°`;

      const modeBadge = container.querySelector("#wh-mode-badge");
      const breakupThresh = 2600 * (6.5 / state.coneInch);
      if (state.lpfOn && state.freq > state.lpfFc) {
        modeBadge.textContent = "FILTERED BY LOW-PASS INDUCTOR";
        modeBadge.className = "badge badge-cyan";
      } else if (state.freq >= breakupThresh) {
        modeBadge.textContent = "CONE BREAKUP • NARROW BEAMING!";
        modeBadge.className = "badge badge-rose";
      } else if (state.freq >= 1200) {
        modeBadge.textContent = "BEAMING STARTS (NARROWING)";
        modeBadge.className = "badge badge-orange";
      } else {
        modeBadge.textContent = "PISTONIC MOTION • WIDE DISPERSION";
        modeBadge.className = "badge badge-emerald";
      }
      if (state.playing) window.R4_AUDIO.setFrequency(state.freq);
    }

    freqSlider.addEventListener("input", () => {
      state.sweeping = false;
      state.freq = sliderToLogFreq(Number(freqSlider.value), 40, 10000);
      updateUI();
    });

    container.querySelectorAll("#wh-lpf-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#wh-lpf-pills .pill-btn").forEach((x) => {
          x.classList.remove("active-rose", "active-emerald");
        });
        state.lpfOn = b.dataset.lpf === "1";
        b.classList.add(state.lpfOn ? "active-emerald" : "active-rose");
        updateUI();
        if (state.playing) syncAudio();
      });
    });

    container.querySelectorAll("#wh-size-pills .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#wh-size-pills .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.coneInch = Number(b.dataset.sz);
        updateUI();
      });
    });

    container.querySelectorAll("#wh-presets .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        state.sweeping = false;
        container.querySelectorAll("#wh-presets .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.freq = Number(b.dataset.f);
        freqSlider.value = logFreqToSlider(state.freq, 40, 10000);
        updateUI();
      });
    });

    sweepBtn.addEventListener("click", () => {
      state.sweeping = !state.sweeping;
      sweepBtn.classList.toggle("orange", state.sweeping);
      sweepBtn.textContent = state.sweeping ? "■ Stop" : "⟳ Sweep";
    });

    function toggleAudio(type) {
      if (state.playing && state.sourceType === type) state.playing = false;
      else {
        state.playing = true;
        state.sourceType = type;
      }
      toneBtn.textContent = state.playing && state.sourceType === "sine" ? "■ Stop Tone" : "▶ Hear Tone";
      noiseBtn.textContent = state.playing && state.sourceType === "pink" ? "■ Stop Noise" : "▶ Hear Pink Noise";
      toneBtn.className = state.playing && state.sourceType === "sine" ? "action-btn rose" : "action-btn emerald";
      noiseBtn.className = state.playing && state.sourceType === "pink" ? "action-btn rose" : "action-btn";
      syncAudio();
    }

    toneBtn.addEventListener("click", () => toggleAudio("sine"));
    noiseBtn.addEventListener("click", () => toggleAudio("pink"));

    updateUI();

    return {
      update(dt, paused) {
        if (!paused) {
          const speed = 1.6 + Math.pow(state.freq / 40, 0.45) * 1.2;
          state.phase += dt * speed * TAU;
          if (state.sweeping) {
            let s = logFreqToSlider(state.freq, 40, 10000) + dt * 110;
            if (s > 1000) s = 0;
            state.freq = sliderToLogFreq(s, 40, 10000);
            freqSlider.value = Math.round(s);
            updateUI();
          }
        }

        // 1. Physics Canvas: Top = Cone Breakup Cross Section, Bottom = Polar Dispersion Beam
        const { ctx: pctx, w: pw, h: ph } = setupCanvas(physCanvas);
        pctx.clearRect(0, 0, pw, ph);

        const compactW = pw < 440;
        const textX = compactW ? 132 : 190;
        const maxTextW = Math.max(120, pw - textX - 12);

        const breakupThresh = 2600 * (6.5 / state.coneInch);
        const lpfScale = state.lpfOn ? clamp(Math.pow(10, lpMagDb(state.freq, state.lpfFc, 2) / 20), 0.04, 1) : 1;
        const breakupAmt = clamp((state.freq - breakupThresh * 0.7) / breakupThresh, 0, 1.2) * lpfScale;
        const exc = Math.sin(state.phase) * clamp(Math.pow(200 / state.freq, 0.35), 0.25, 1.4) * 10 * lpfScale;

        // Top half: Cone motion
        drawSpeakerCutaway(pctx, compactW ? 68 : 108, ph * 0.27, compactW ? 40 : 52, exc, {
          color: breakupAmt > 0.35 ? "#f43f5e" : "#34d399",
          breakup: breakupAmt,
          phase: state.phase
        });

        pctx.fillStyle = "#e2e8f0";
        pctx.font = compactW ? "600 11px 'Space Grotesk', sans-serif" : "600 12px 'Space Grotesk', sans-serif";
        pctx.textAlign = "left";
        drawWrappedText(
          pctx,
          breakupAmt > 0.35 ? "≈ Cone Breakup (Uneven Flexing)" : "✓ Rigid Pistonic Motion",
          textX,
          ph * 0.19,
          maxTextW,
          14
        );
        pctx.fillStyle = "#94a3b8";
        pctx.font = compactW ? "10.5px 'Inter', sans-serif" : "11px 'Inter', sans-serif";
        drawWrappedText(
          pctx,
          breakupAmt > 0.35
            ? "Cone flexes in standing waves instead of moving uniformly."
            : "Entire cone moves forward & back as one solid piston.",
          textX,
          ph * 0.30,
          maxTextW,
          14
        );

        // Divider
        pctx.strokeStyle = "rgba(255,255,255,0.08)";
        pctx.beginPath();
        pctx.moveTo(16, ph * 0.52);
        pctx.lineTo(pw - 16, ph * 0.52);
        pctx.stroke();

        // Bottom half: Dispersion Beam Radiation
        const beamDeg = beamAngleDeg(state.freq);
        const halfRad = (beamDeg * Math.PI) / 360;
        const srcX = compactW ? 52 : 95, srcY = ph * 0.77;
        const maxR = Math.min(pw - srcX - 24, 240);

        // Beam cone shadow
        const grad = pctx.createRadialGradient(srcX, srcY, 10, srcX, srcY, maxR);
        const beamCol = beamDeg < 85 ? "251, 146, 60" : "52, 211, 153";
        grad.addColorStop(0, `rgba(${beamCol}, ${0.32 * lpfScale})`);
        grad.addColorStop(1, `rgba(${beamCol}, 0)`);
        pctx.fillStyle = grad;
        pctx.beginPath();
        pctx.moveTo(srcX, srcY);
        pctx.arc(srcX, srcY, maxR, -halfRad, halfRad);
        pctx.closePath();
        pctx.fill();

        // Radiating wavefront arcs
        for (let i = 0; i < 5; i++) {
          const t = ((state.phase * 0.25 + i / 5) % 1);
          const rad = 18 + t * (maxR - 18);
          pctx.strokeStyle = `rgba(${beamCol}, ${(1 - t) * 0.7 * lpfScale})`;
          pctx.lineWidth = 2;
          pctx.beginPath();
          pctx.arc(srcX, srcY, rad, -halfRad, halfRad);
          pctx.stroke();
        }

        // Speaker icon dot
        pctx.fillStyle = "#e2e8f0";
        pctx.fillRect(srcX - 8, srcY - 14, 10, 28);

        pctx.fillStyle = "#e2e8f0";
        pctx.font = compactW ? "600 11px 'Space Grotesk', sans-serif" : "600 12px 'Space Grotesk', sans-serif";
        drawWrappedText(pctx, `↗ Dispersion Angle: ${Math.round(beamDeg)}°`, textX, ph * 0.63, maxTextW, 14);
        pctx.fillStyle = "#94a3b8";
        pctx.font = compactW ? "10.5px 'Inter', sans-serif" : "11px 'Inter', sans-serif";
        drawWrappedText(
          pctx,
          beamDeg < 90
            ? "High frequencies beam straight ahead (off-axis drops)."
            : "Low frequencies spread wide across the room.",
          textX,
          ph * 0.73,
          maxTextW,
          14
        );

        // 2. Frequency Response Graph
        const { ctx: gctx, w: gw, h: gh } = setupCanvas(graphCanvas);
        gctx.clearRect(0, 0, gw, gh);
        const pad = { l: 44, r: 18, t: 20, b: 28 };
        drawFreqGrid(gctx, pad, gw, gh, -24, 9, 40, 12000);
        const x0 = pad.l, x1 = gw - pad.r, y0 = pad.t, y1 = gh - pad.b;

        // Raw Woofer (faded if LPF on)
        gctx.strokeStyle = state.lpfOn ? "rgba(244,63,94,0.38)" : "#fb923c";
        gctx.lineWidth = state.lpfOn ? 1.8 : 2.8;
        gctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const f = sliderToLogFreq((i / 180) * 1000, 40, 12000);
          const db = clamp(wooferRawDb(f), -24, 9);
          const x = freqToX(f, x0, x1, 40, 12000);
          const y = dbToY(db, y0, y1, -24, 9);
          if (i === 0) gctx.moveTo(x, y);
          else gctx.lineTo(x, y);
        }
        gctx.stroke();

        // LPF curve
        if (state.lpfOn) {
          gctx.strokeStyle = "#22d3ee";
          gctx.lineWidth = 2.8;
          gctx.beginPath();
          for (let i = 0; i <= 180; i++) {
            const f = sliderToLogFreq((i / 180) * 1000, 40, 12000);
            const db = clamp(totalDb(f), -24, 9);
            const x = freqToX(f, x0, x1, 40, 12000);
            const y = dbToY(db, y0, y1, -24, 9);
            if (i === 0) gctx.moveTo(x, y);
            else gctx.lineTo(x, y);
          }
          gctx.stroke();
        }

        // Probe
        const px = freqToX(clamp(state.freq, 40, 12000), x0, x1, 40, 12000);
        const py = dbToY(clamp(totalDb(state.freq), -24, 9), y0, y1, -24, 9);
        gctx.strokeStyle = "rgba(255,255,255,0.4)";
        gctx.lineWidth = 1.5;
        gctx.beginPath();
        gctx.moveTo(px, y0);
        gctx.lineTo(px, y1);
        gctx.stroke();

        gctx.fillStyle = "#34d399";
        gctx.beginPath();
        gctx.arc(px, py, 6, 0, TAU);
        gctx.fill();
      },
      destroy() {
        if (state.playing) window.R4_AUDIO.setSourceMode("off");
      }
    };
  }

  // =========================================================================
  // SIMULATOR 08: PRACTICAL SELECTION (Impedance + L-Pad + Phase/Polarity)
  // =========================================================================
  function createPracticalSim(container) {
    const state = {
      tab: "impedance", // 'impedance' | 'lpad' | 'phase'
      nomOhms: 8,
      zobel: false,
      woofSens: 87,
      tweetSens: 93,
      lpadDb: 0,
      polarityInv: false,
      xoSlope: 4,
      xoFc: 2500
    };

    container.innerHTML = `
      <div class="controls-bar" style="justify-content:space-between">
        <div class="pill-row" id="pr-tabs">
          <button class="pill-btn active" data-tab="impedance">1. Ω Real Impedance Curve</button>
          <button class="pill-btn" data-tab="lpad">2. dB Sensitivity &amp; L-Pad</button>
          <button class="pill-btn" data-tab="phase">3. ∠ Phase &amp; Polarity Alignment</button>
        </div>
        <span class="badge badge-orange">Datasheet + Measurement + Listening Test</span>
      </div>

      <div id="pr-controls" class="controls-bar"></div>

      <div class="card">
        <div class="card-header">
          <span class="card-title" id="pr-chart-title">Driver Impedance vs Frequency (4Ω / 8Ω is only nominal!)</span>
          <span class="badge badge-cyan" id="pr-chart-badge">Resonance Peak at Fs = 48 Hz</span>
        </div>
        <div class="canvas-wrap" style="height:310px">
          <canvas id="pr-canvas"></canvas>
        </div>
      </div>

      <div class="stats-strip" id="pr-stats"></div>
    `;

    const ctrlBox = container.querySelector("#pr-controls");
    const statsBox = container.querySelector("#pr-stats");
    const canvas = container.querySelector("#pr-canvas");

    function impedanceAt(f) {
      const rDc = state.nomOhms * 0.85;
      const fs = 48;
      const qRes = 4.2;
      const zPeak = state.nomOhms * 3.8;
      const resBell = zPeak / (1 + Math.pow(qRes * (f / fs - fs / f), 2));
      const le = state.nomOhms === 4 ? 0.00055 : 0.00095;
      const zInd = TAU * f * le;
      let z = Math.sqrt(Math.pow(rDc + resBell, 2) + zInd * zInd);
      if (state.zobel) {
        // Zobel RC flattens HF inductive rise toward nominal
        const blend = 1 / (1 + Math.pow(f / 1800, 1.5));
        z = z * blend + (rDc + resBell) * (1 - blend);
      }
      return z;
    }

    function renderTabControls() {
      if (state.tab === "impedance") {
        container.querySelector("#pr-chart-title").textContent = "Real Speaker Impedance Curve vs Nominal Rating";
        container.querySelector("#pr-chart-badge").textContent = state.zobel ? "Zobel RC ON (Flat HF Ω)" : "HF Impedance Rises!";
        ctrlBox.innerHTML = `
          <div class="control-group" style="max-width:240px">
            <div class="control-label-row"><span>Nominal Impedance</span></div>
            <div class="pill-row" id="pr-ohm-pills">
              <button class="pill-btn ${state.nomOhms === 4 ? "active" : ""}" data-r="4">4 Ω Nominal</button>
              <button class="pill-btn ${state.nomOhms === 8 ? "active" : ""}" data-r="8">8 Ω Nominal</button>
            </div>
          </div>
          <div class="control-group" style="max-width:260px">
            <div class="control-label-row"><span>Zobel Network (HF Impedance Compensation)</span></div>
            <div class="pill-row" id="pr-zob-pills">
              <button class="pill-btn ${!state.zobel ? "active-rose" : ""}" data-z="0">Zobel OFF</button>
              <button class="pill-btn ${state.zobel ? "active-emerald" : ""}" data-z="1">Zobel ON</button>
            </div>
          </div>
        `;
        ctrlBox.querySelectorAll("#pr-ohm-pills .pill-btn").forEach((b) => {
          b.addEventListener("click", () => { state.nomOhms = Number(b.dataset.r); renderTabControls(); });
        });
        ctrlBox.querySelectorAll("#pr-zob-pills .pill-btn").forEach((b) => {
          b.addEventListener("click", () => { state.zobel = b.dataset.z === "1"; renderTabControls(); });
        });
        statsBox.innerHTML = `
          <div class="stat-box"><span class="stat-label">DC Resistance (Re)</span><span class="stat-val">${(state.nomOhms * 0.85).toFixed(1)} Ω</span></div>
          <div class="stat-box"><span class="stat-label">Impedance at Fs (48 Hz)</span><span class="stat-val orange-text">${impedanceAt(48).toFixed(1)} Ω</span></div>
          <div class="stat-box"><span class="stat-label">Impedance at 3 kHz</span><span class="stat-val cyan-text">${impedanceAt(3000).toFixed(1)} Ω</span></div>
          <div class="stat-box"><span class="stat-label">Impedance at 10 kHz</span><span class="stat-val ${state.zobel ? "emerald-text" : "rose-text"}">${impedanceAt(10000).toFixed(1)} Ω</span></div>
        `;
      } else if (state.tab === "lpad") {
        container.querySelector("#pr-chart-title").textContent = "Sensitivity Matching (Woofer vs Tweeter + L-Pad Attenuation)";
        const diff = state.tweetSens - state.lpadDb - state.woofSens;
        container.querySelector("#pr-chart-badge").textContent = Math.abs(diff) <= 0.5 ? "LEVEL MATCHED!" : `Tweeter ${diff > 0 ? "+" : ""}${diff.toFixed(1)} dB`;
        ctrlBox.innerHTML = `
          <div class="control-group">
            <div class="control-label-row"><span>Woofer Sensitivity</span><span class="control-value emerald">${state.woofSens} dB</span></div>
            <input type="range" id="pr-wsens" class="studio-slider emerald" min="83" max="92" step="1" value="${state.woofSens}" />
          </div>
          <div class="control-group">
            <div class="control-label-row"><span>Tweeter Sensitivity</span><span class="control-value">${state.tweetSens} dB</span></div>
            <input type="range" id="pr-tsens" class="studio-slider" min="86" max="97" step="1" value="${state.tweetSens}" />
          </div>
          <div class="control-group">
            <div class="control-label-row"><span>L-Pad Attenuation</span><span class="control-value orange">-${state.lpadDb.toFixed(1)} dB</span></div>
            <input type="range" id="pr-lpad" class="studio-slider orange" min="0" max="10" step="0.5" value="${state.lpadDb}" />
          </div>
        `;
        ctrlBox.querySelector("#pr-wsens").addEventListener("input", (e) => { state.woofSens = Number(e.target.value); renderTabControls(); });
        ctrlBox.querySelector("#pr-tsens").addEventListener("input", (e) => { state.tweetSens = Number(e.target.value); renderTabControls(); });
        ctrlBox.querySelector("#pr-lpad").addEventListener("input", (e) => { state.lpadDb = Number(e.target.value); renderTabControls(); });

        // 8 ohm L-pad resistor math
        const k = Math.pow(10, state.lpadDb / 20);
        const rSeries = state.lpadDb === 0 ? 0 : 8 * (1 - 1 / k);
        const rParallel = state.lpadDb === 0 ? Infinity : 8 / (k - 1);
        statsBox.innerHTML = `
          <div class="stat-box"><span class="stat-label">Woofer Level</span><span class="stat-val emerald-text">${state.woofSens} dB</span></div>
          <div class="stat-box"><span class="stat-label">Tweeter After L-Pad</span><span class="stat-val cyan-text">${(state.tweetSens - state.lpadDb).toFixed(1)} dB</span></div>
          <div class="stat-box"><span class="stat-label">Series Resistor R1 (8Ω)</span><span class="stat-val orange-text">${rSeries.toFixed(2)} Ω</span></div>
          <div class="stat-box"><span class="stat-label">Parallel Resistor R2 (8Ω)</span><span class="stat-val">${rParallel === Infinity ? "None" : rParallel.toFixed(1) + " Ω"}</span></div>
        `;
      } else {
        container.querySelector("#pr-chart-title").textContent = "Phase & Polarity Alignment at Crossover Frequency (2.5 kHz)";
        const isNull =
          (state.xoSlope === 4 && state.polarityInv) ||
          (state.xoSlope === 2 && !state.polarityInv);
        const badgeEl = container.querySelector("#pr-chart-badge");
        if (state.xoSlope === 1) {
          badgeEl.textContent = "6 dB/oct: 90° Quadrature Sum (Flat)";
          badgeEl.className = "badge badge-cyan";
        } else if (isNull) {
          badgeEl.textContent = "OUT OF PHASE • DEEP CANCELLATION DIP!";
          badgeEl.className = "badge badge-rose";
        } else {
          badgeEl.textContent = state.xoSlope === 2
            ? "12 dB/oct + Inverted Tweeter = IN PHASE!"
            : "24 dB LR + Normal Polarity = IN PHASE!";
          badgeEl.className = "badge badge-emerald";
        }
        ctrlBox.innerHTML = `
          <div class="control-group" style="max-width:280px">
            <div class="control-label-row"><span>Tweeter Polarity</span></div>
            <div class="pill-row" id="pr-pol-pills">
              <button class="pill-btn ${!state.polarityInv ? "active-emerald" : ""}" data-pol="0">0° Normal (+ to +)</button>
              <button class="pill-btn ${state.polarityInv ? "active-rose" : ""}" data-pol="1">180° Inverted (+ to −)</button>
            </div>
          </div>
          <div class="control-group" style="max-width:260px">
            <div class="control-label-row"><span>Filter Slope</span></div>
            <div class="pill-row" id="pr-slp-pills">
              <button class="pill-btn ${state.xoSlope === 1 ? "active" : ""}" data-s="1">6 dB</button>
              <button class="pill-btn ${state.xoSlope === 2 ? "active" : ""}" data-s="2">12 dB</button>
              <button class="pill-btn ${state.xoSlope === 4 ? "active" : ""}" data-s="4">24 dB LR</button>
            </div>
          </div>
        `;
        ctrlBox.querySelectorAll("#pr-pol-pills .pill-btn").forEach((b) => {
          b.addEventListener("click", () => { state.polarityInv = b.dataset.pol === "1"; renderTabControls(); });
        });
        ctrlBox.querySelectorAll("#pr-slp-pills .pill-btn").forEach((b) => {
          b.addEventListener("click", () => { state.xoSlope = Number(b.dataset.s); renderTabControls(); });
        });
        statsBox.innerHTML = `
          <div class="stat-box"><span class="stat-label">Crossover Frequency</span><span class="stat-val">2.5 kHz</span></div>
          <div class="stat-box"><span class="stat-label">Filter Slope</span><span class="stat-val cyan-text">${state.xoSlope * 6} dB/oct</span></div>
          <div class="stat-box"><span class="stat-label">Tweeter Polarity</span><span class="stat-val ${state.polarityInv ? "rose-text" : "emerald-text"}">${state.polarityInv ? "180° Inverted" : "0° Normal"}</span></div>
          <div class="stat-box"><span class="stat-label">T/S Params Note</span><span class="stat-val" style="font-size:12px">Box Design Only</span></div>
        `;
      }
    }

    container.querySelectorAll("#pr-tabs .pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        container.querySelectorAll("#pr-tabs .pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        state.tab = b.dataset.tab;
        renderTabControls();
      });
    });

    renderTabControls();

    return {
      update() {
        const { ctx, w, h } = setupCanvas(canvas);
        ctx.clearRect(0, 0, w, h);
        const pad = { l: 48, r: 20, t: 22, b: 28 };
        const x0 = pad.l, x1 = w - pad.r, y0 = pad.t, y1 = h - pad.b;

        if (state.tab === "impedance") {
          // Impedance grid (0..40 Ohm)
          drawFreqGrid(ctx, pad, w, h, 0, 40);
          // Override left labels with Ohm values
          ctx.fillStyle = "#060911";
          ctx.fillRect(0, 0, pad.l - 2, h);
          ctx.font = "11px 'JetBrains Mono', monospace";
          ctx.textAlign = "right";
          ctx.textBaseline = "middle";
          for (let z = 0; z <= 40; z += 8) {
            const y = dbToY(z, y0, y1, 0, 40);
            ctx.fillStyle = "#94a3b8";
            ctx.fillText(z + " Ω", pad.l - 7, y);
          }

          // Flat nominal line
          const nomY = dbToY(state.nomOhms, y0, y1, 0, 40);
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = "rgba(255,255,255,0.3)";
          ctx.beginPath();
          ctx.moveTo(x0, nomY);
          ctx.lineTo(x1, nomY);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = state.nomOhms === 4 ? "#22d3ee" : "#fb923c";
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i <= 200; i++) {
            const f = sliderToLogFreq((i / 200) * 1000);
            const z = clamp(impedanceAt(f), 0, 40);
            const x = freqToX(f, x0, x1);
            const y = dbToY(z, y0, y1, 0, 40);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          ctx.fillStyle = "#f1f5f9";
          ctx.textAlign = "left";
          ctx.font = "600 11px 'JetBrains Mono', monospace";
          ctx.fillText("Fs Resonance Spike (48 Hz)", freqToX(55, x0, x1), y0 + 18);
          ctx.fillText(state.zobel ? "Flattened by Zobel RC" : "Inductance Rise (Le)", freqToX(3500, x0, x1), y0 + 18);
        } else if (state.tab === "lpad") {
          // L-Pad chart (72 to 100 dB)
          drawFreqGrid(ctx, pad, w, h, 72, 100);
          ctx.fillStyle = "#060911";
          ctx.fillRect(0, 0, pad.l - 2, h);
          ctx.font = "11px 'JetBrains Mono', monospace";
          ctx.textAlign = "right";
          ctx.textBaseline = "middle";
          for (let s = 72; s <= 100; s += 6) {
            ctx.fillStyle = "#94a3b8";
            ctx.fillText(s + "dB", pad.l - 7, dbToY(s, y0, y1, 72, 100));
          }

          function plotSens(fn, color, dash = false) {
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.6;
            if (dash) ctx.setLineDash([5, 4]);
            ctx.beginPath();
            for (let i = 0; i <= 180; i++) {
              const f = sliderToLogFreq((i / 180) * 1000);
              const val = clamp(fn(f), 72, 100);
              const x = freqToX(f, x0, x1);
              const y = dbToY(val, y0, y1, 72, 100);
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.restore();
          }

          plotSens((f) => state.woofSens + lpMagDb(f, 2500, 2), "#34d399");
          plotSens((f) => state.tweetSens + hpMagDb(f, 2500, 2), "rgba(34,211,238,0.28)", true);
          plotSens((f) => state.tweetSens - state.lpadDb + hpMagDb(f, 2500, 2), "#22d3ee");
          plotSens((f) => {
            const wP = Math.pow(10, (state.woofSens + lpMagDb(f, 2500, 2)) / 10);
            const tP = Math.pow(10, (state.tweetSens - state.lpadDb + hpMagDb(f, 2500, 2)) / 10);
            return 10 * Math.log10(wP + tP);
          }, "#ffffff", true);
        } else {
          // Phase & Polarity Summation (-30 to +6 dB)
          drawFreqGrid(ctx, pad, w, h, -30, 6);

          function plotP(fn, color, dash = false, lw = 2.4) {
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = lw;
            if (dash) ctx.setLineDash([5, 4]);
            ctx.beginPath();
            for (let i = 0; i <= 200; i++) {
              const f = sliderToLogFreq((i / 200) * 1000);
              const val = clamp(fn(f), -30, 6);
              const x = freqToX(f, x0, x1);
              const y = dbToY(val, y0, y1, -30, 6);
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.restore();
          }

          const fc = 2500;
          const lpFn = (f) => (state.xoSlope === 4 ? 2 * lpMagDb(f, fc, 2) : lpMagDb(f, fc, state.xoSlope));
          const hpFn = (f) => (state.xoSlope === 4 ? 2 * hpMagDb(f, fc, 2) : hpMagDb(f, fc, state.xoSlope));
          plotP(lpFn, "#34d399", false, 2);
          plotP(hpFn, "#22d3ee", false, 2);

          const isNull =
            (state.xoSlope === 4 && state.polarityInv) ||
            (state.xoSlope === 2 && !state.polarityInv);

          // Vector sum considering polarity & phase shift of filter order
          plotP((f) => {
            const aL = Math.pow(10, lpFn(f) / 20);
            const aH = Math.pow(10, hpFn(f) / 20);
            const basePhase = state.xoSlope === 2 ? Math.PI : state.xoSlope === 1 ? Math.PI / 2 : 0;
            const pol = state.polarityInv ? Math.PI : 0;
            const phaseDiff = basePhase + pol;
            const sumSq = aL * aL + aH * aH + 2 * aL * aH * Math.cos(phaseDiff);
            return 10 * Math.log10(Math.max(1e-4, sumSq));
          }, isNull ? "#f43f5e" : "#ffffff", false, 3);
        }
      }
    };
  }

  window.R4_SIMS = {
    "sound-physics": createSoundPhysicsSim,
    "frequency-range": createFrequencyRangeSim,
    "speaker-drivers": createDriversSim,
    "crossover": createCrossoverSim,
    "home-theatre": createHomeTheatreSim,
    "simple-design": createSimpleDesignSim,
    "tweeter-capacitor": createTweeterCapSim,
    "woofer-hf": createWooferHfSim,
    "practical-selection": createPracticalSim
  };
})();
