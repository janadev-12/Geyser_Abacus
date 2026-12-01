export class AudioSystem {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.ctx = null;
    this.bgmTimer = null;
    this.step = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  get sfxVol() {
    return this.saveSystem.data.settings.sfxVolume;
  }

  get musicVol() {
    return this.saveSystem.data.settings.musicVolume;
  }

  playTone(freq, type = "sine", duration = 0.12, gainScale = 0.25, slideTo = null) {
    if (this.sfxVol <= 0.01) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(this.sfxVol * gainScale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playBeadSlide(isHeaven = false) {
    this.playTone(isHeaven ? 520 : 340, "triangle", 0.09, 0.28, isHeaven ? 740 : 480);
  }

  playRodMatched() {
    this.playTone(660, "sine", 0.14, 0.25, 880);
  }

  playLedgerPass(combo = 1) {
    const base = 440 + Math.min(combo, 8) * 45;
    this.playTone(base, "triangle", 0.16, 0.3);
    setTimeout(() => this.playTone(base * 1.25, "triangle", 0.2, 0.3), 75);
    setTimeout(() => this.playTone(base * 1.5, "sine", 0.28, 0.32), 150);
  }

  playEruption() {
    this.playTone(135, "sawtooth", 0.45, 0.38, 42);
  }

  playUiClick() {
    this.playTone(600, "sine", 0.06, 0.18, 820);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, idx) => {
      setTimeout(() => this.playTone(note, "triangle", 0.28, 0.3), idx * 110);
    });
  }

  playGameOver() {
    [330, 293.66, 246.94, 196].forEach((note, idx) => {
      setTimeout(() => this.playTone(note, "sawtooth", 0.32, 0.25), idx * 140);
    });
  }

  startAmbience() {
    if (this.bgmTimer) return;
    const scale = [110, 130.81, 146.83, 164.81, 196, 220];
    this.bgmTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== "running" || this.musicVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const freq = scale[this.step % scale.length];
      this.step++;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(this.musicVol * 0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.56);
    }, 620);
  }

  stopAmbience() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}
