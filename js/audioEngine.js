/* Safe Web Audio API Sound Engine for R4 Acoustics Lab */
(function () {
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.masterVolume = 0.35;
      this.sourceMode = "off"; // 'off' | 'sine' | 'rich' | 'pink'
      this.frequency = 120;
      this.filterType = "bypass"; // 'bypass' | 'lowpass' | 'highpass' | 'bandpass'
      this.filterFreq = 2500;
      this.filterOrder = 1; // 1 => 6dB/oct, 2 => 12dB/oct, 3 => 18dB/oct, 4 => 24dB/oct
      this.channelGain = 1.0;

      this.osc = null;
      this.noiseNode = null;
      this.sourceGain = null;
      this.filters = [];
      this.masterGain = null;
      this.limiter = null;
      this.noiseBuffer = null;
    }

    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      // Pink noise buffer (3 seconds loop)
      const bufSize = this.ctx.sampleRate * 3;
      this.noiseBuffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const output = this.noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }

      this.sourceGain = this.ctx.createGain();
      this.sourceGain.gain.value = 0;

      this.limiter = this.ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -10;
      this.limiter.knee.value = 12;
      this.limiter.ratio.value = 12;
      this.limiter.attack.value = 0.003;
      this.limiter.release.value = 0.15;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;

      this.rebuildFilterChain();
      this.limiter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    setEnabled(flag) {
      this.enabled = !!flag;
      if (this.enabled) {
        this.init();
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume();
        }
        this.startSourceNodes();
      }
      this.updateGains();
    }

    setMasterVolume(vol0to1) {
      this.masterVolume = Math.max(0, Math.min(1, vol0to1));
      this.updateGains();
    }

    setSourceMode(mode) {
      this.sourceMode = mode;
      if (this.enabled) {
        this.init();
        this.startSourceNodes();
      }
      this.updateGains();
    }

    setFrequency(hz) {
      this.frequency = Math.max(20, Math.min(20000, hz));
      if (this.osc && this.ctx) {
        this.osc.frequency.setTargetAtTime(this.frequency, this.ctx.currentTime, 0.02);
      }
    }

    setChannelGain(gain) {
      this.channelGain = Math.max(0, Math.min(1.2, gain));
      this.updateGains();
    }

    setFilter(type, freq, order = 1, bandHighFreq = null) {
      const changedChain =
        this.filterType !== type ||
        this.filterOrder !== order;
      this.filterType = type;
      this.filterFreq = Math.max(20, Math.min(20000, freq));
      this.filterOrder = Math.max(1, Math.min(4, order));
      this.bandHighFreq = bandHighFreq;

      if (!this.ctx) return;
      if (changedChain) {
        this.rebuildFilterChain();
      } else {
        this.updateFilterParams();
      }
    }

    rebuildFilterChain() {
      if (!this.ctx || !this.sourceGain || !this.limiter) return;
      try {
        this.sourceGain.disconnect();
      } catch (_) {}
      this.filters.forEach((f) => {
        try { f.disconnect(); } catch (_) {}
      });
      this.filters = [];

      if (this.filterType === "bypass") {
        this.sourceGain.connect(this.limiter);
        return;
      }

      if (this.filterType === "bandpass") {
        // Cascade HPF at filterFreq and LPF at bandHighFreq
        const hpf = this.ctx.createBiquadFilter();
        hpf.type = "highpass";
        hpf.Q.value = 0.707;
        const lpf = this.ctx.createBiquadFilter();
        lpf.type = "lowpass";
        lpf.Q.value = 0.707;
        this.filters.push(hpf, lpf);
      } else {
        // For 1st-order (6dB/oct) WebAudio Biquad is 2nd order (12dB),
        // we use Q=0.5 or single stage for gentle slope, and cascade stages for steeper slopes.
        const stages = Math.max(1, Math.ceil(this.filterOrder / 2));
        for (let i = 0; i < stages; i++) {
          const f = this.ctx.createBiquadFilter();
          f.type = this.filterType;
          f.Q.value = this.filterOrder === 1 ? 0.5 : 0.707;
          this.filters.push(f);
        }
      }

      let prev = this.sourceGain;
      this.filters.forEach((f) => {
        prev.connect(f);
        prev = f;
      });
      prev.connect(this.limiter);
      this.updateFilterParams();
    }

    updateFilterParams() {
      if (!this.ctx || this.filters.length === 0) return;
      const now = this.ctx.currentTime;
      if (this.filterType === "bandpass" && this.filters.length >= 2) {
        this.filters[0].frequency.setTargetAtTime(this.filterFreq, now, 0.02);
        this.filters[1].frequency.setTargetAtTime(this.bandHighFreq || 3500, now, 0.02);
      } else {
        this.filters.forEach((f) => {
          f.frequency.setTargetAtTime(this.filterFreq, now, 0.02);
        });
      }
    }

    startSourceNodes() {
      if (!this.ctx) return;

      if (this.sourceMode === "sine" || this.sourceMode === "rich") {
        if (!this.osc) {
          this.osc = this.ctx.createOscillator();
          this.osc.frequency.value = this.frequency;
          this.osc.connect(this.sourceGain);
          this.osc.start();
        }
        this.osc.type = this.sourceMode === "rich" ? "sawtooth" : "sine";
        if (this.noiseNode) {
          try { this.noiseNode.stop(); this.noiseNode.disconnect(); } catch (_) {}
          this.noiseNode = null;
        }
      } else if (this.sourceMode === "pink") {
        if (this.osc) {
          try { this.osc.stop(); this.osc.disconnect(); } catch (_) {}
          this.osc = null;
        }
        if (!this.noiseNode && this.noiseBuffer) {
          this.noiseNode = this.ctx.createBufferSource();
          this.noiseNode.buffer = this.noiseBuffer;
          this.noiseNode.loop = true;
          this.noiseNode.connect(this.sourceGain);
          this.noiseNode.start();
        }
      } else {
        if (this.osc) {
          try { this.osc.stop(); this.osc.disconnect(); } catch (_) {}
          this.osc = null;
        }
        if (this.noiseNode) {
          try { this.noiseNode.stop(); this.noiseNode.disconnect(); } catch (_) {}
          this.noiseNode = null;
        }
      }
    }

    updateGains() {
      if (!this.ctx || !this.masterGain || !this.sourceGain) return;
      const now = this.ctx.currentTime;
      const targetMaster = this.enabled ? this.masterVolume * 0.45 : 0;
      const baseSource =
        this.sourceMode === "off"
          ? 0
          : this.sourceMode === "rich"
            ? 0.22
            : this.sourceMode === "pink"
              ? 0.75
              : 0.45;
      this.masterGain.gain.setTargetAtTime(targetMaster, now, 0.03);
      this.sourceGain.gain.setTargetAtTime(baseSource * this.channelGain, now, 0.03);
    }
  }

  window.R4_AUDIO = new AudioEngine();
})();
