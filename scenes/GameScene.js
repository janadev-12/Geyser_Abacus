import { GAME_CONFIG } from "../settings/config.js";
import { LEVELS } from "../levels/levelsData.js";
import { AbacusRod } from "../scripts/gameplay/AbacusRod.js";
import { RigController } from "../scripts/player/RigController.js";
import { GeyserHazard } from "../scripts/enemies/GeyserHazard.js";
import { ParticleSystem } from "../scripts/gameplay/ParticleSystem.js";

export class GameScene {
  constructor(canvas, saveSystem, audioSystem, uiManager) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.saveSystem = saveSystem;
    this.audio = audioSystem;
    this.ui = uiManager;

    this.state = "MENU";
    this.level = LEVELS[0];
    this.rods = [];
    this.rig = new RigController();
    this.particles = new ParticleSystem();
    this.hazards = [];

    this.score = 0;
    this.combo = 1;
    this.maxCombo = 1;
    this.passesCompleted = 0;
    this.integrity = GAME_CONFIG.BASE_INTEGRITY;
    this.timeLeft = 25;
    this.maxTime = 25;
    this.hazardSpawnTimer = 0;
    this.shakeTimer = 0;
    this.steamTimer = 0;
    this.toastText = "";
    this.toastTimer = 0;
  }

  startLevel(levelId, restoredState = null) {
    this.level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    const diff = GAME_CONFIG.DIFFICULTY_MULTIPLIERS[this.saveSystem.data.settings.difficulty];

    this.rods = [];
    for (let i = 0; i < this.level.rods; i++) {
      const lane = this.level.splitLane && i >= Math.floor(this.level.rods / 2) ? "BETA" : "ALPHA";
      this.rods.push(new AbacusRod(i, lane));
    }

    this.hazards = [];
    this.rig = new RigController();
    this.particles = new ParticleSystem();

    if (restoredState) {
      this.score = restoredState.score;
      this.combo = restoredState.combo;
      this.maxCombo = restoredState.maxCombo;
      this.passesCompleted = restoredState.passesCompleted;
      this.integrity = restoredState.integrity;
      this.timeLeft = restoredState.timeLeft;
      this.maxTime = restoredState.maxTime;
      restoredState.targets.forEach((t, i) => {
        if (this.rods[i]) this.rods[i].setTarget(t);
      });
    } else {
      this.score = 0;
      this.combo = 1;
      this.maxCombo = 1;
      this.passesCompleted = 0;
      this.integrity = GAME_CONFIG.BASE_INTEGRITY;
      this.maxTime = Math.round(this.level.baseTime * diff.timeScale);
      this.timeLeft = this.maxTime;
      this.generateNewTargets();
    }

    this.hazardSpawnTimer = this.level.geyserHazardInterval / diff.eruptionRate;
    this.state = "PLAYING";
    this.ui.showInGameHudControls();
    this.audio.startAmbience();
    this.showToast(`${this.level.code}: ${this.level.name}`);
  }

  generateNewTargets() {
    let anyUnmatched = false;
    for (const rod of this.rods) {
      rod.resetBeads();
      const target = 1 + Math.floor(Math.random() * 9);
      rod.setTarget(target);
      if (!rod.isMatched) anyUnmatched = true;
    }
    if (!anyUnmatched && this.rods.length > 0) {
      this.rods[0].setTarget(7);
    }
  }

  showToast(text) {
    this.toastText = text;
    this.toastTimer = 2.4;
  }

  pause() {
    if (this.state !== "PLAYING") return;
    this.state = "PAUSED";
    this.ui.showPauseMenu();
  }

  openHowToPlay() {
    if (this.state === "PLAYING") {
      this.state = "PAUSED";
      this.ui.showHowToPlay(() => this.resume());
    }
  }

  resume() {
    if (this.state !== "PAUSED") return;
    this.state = "PLAYING";
    this.ui.showInGameHudControls();
  }

  quitToMenu(saveProgress = true) {
    if (saveProgress && this.state !== "ENDED") {
      this.saveSystem.saveSession({
        levelId: this.level.id,
        score: this.score,
        combo: this.combo,
        maxCombo: this.maxCombo,
        passesCompleted: this.passesCompleted,
        integrity: this.integrity,
        timeLeft: this.timeLeft,
        maxTime: this.maxTime,
        targets: this.rods.map((r) => r.targetValue)
      });
    }
    this.state = "MENU";
    this.ui.showMainMenu();
  }

  handlePointerDown(x, y) {
    if (this.state !== "PLAYING") return;
    for (let i = 0; i < this.rods.length; i++) {
      const rod = this.rods[i];
      if (Math.abs(x - rod.x) <= 32) {
        this.rig.selectedRodIndex = i;
        if (this.isRodLocked(i)) {
          this.audio.playEruption();
          this.showToast("VENT SURGE ACTIVE! ROD LOCKED");
          return;
        }
        const action = rod.handleClick(x, y);
        if (action) {
          this.audio.playBeadSlide(action === "heaven");
          this.rig.triggerPulse();
          this.particles.emitBurst(rod.x, y, "#38bdf8", 8);
          this.checkRodMatchFeedback(rod);
          this.checkAllMatched();
        }
        break;
      }
    }
  }

  handleKeyDown(code) {
    if (code === "Escape" || code === "KeyP") {
      if (this.state === "PLAYING") this.pause();
      else if (this.state === "PAUSED") this.resume();
      return;
    }
    if (code === "KeyH") {
      if (this.state === "PLAYING") this.openHowToPlay();
      return;
    }
    if (this.state !== "PLAYING") return;

    if (code === "ArrowLeft" || code === "KeyA") {
      this.rig.selectedRodIndex = (this.rig.selectedRodIndex - 1 + this.rods.length) % this.rods.length;
      this.audio.playUiClick();
    } else if (code === "ArrowRight" || code === "KeyD") {
      this.rig.selectedRodIndex = (this.rig.selectedRodIndex + 1) % this.rods.length;
      this.audio.playUiClick();
    } else {
      const idx = this.rig.selectedRodIndex;
      const rod = this.rods[idx];
      if (!rod) return;
      if (this.isRodLocked(idx)) {
        this.audio.playEruption();
        return;
      }
      if (code === "Space" || code === "Enter") {
        rod.toggleHeaven();
        this.audio.playBeadSlide(true);
        this.rig.triggerPulse();
      } else if (code === "ArrowUp" || code === "KeyW") {
        rod.incrementEarth();
        this.audio.playBeadSlide(false);
        this.rig.triggerPulse();
      } else if (code === "ArrowDown" || code === "KeyS") {
        rod.decrementEarth();
        this.audio.playBeadSlide(false);
        this.rig.triggerPulse();
      } else if (code === "KeyR") {
        rod.resetBeads();
        this.audio.playUiClick();
      }
      this.checkRodMatchFeedback(rod);
      this.checkAllMatched();
    }
  }

  isRodLocked(rodIndex) {
    return this.hazards.some((h) => h.rodIndex === rodIndex && h.isBlocking());
  }

  checkRodMatchFeedback(rod) {
    if (rod.isMatched && !rod.wasMatched) {
      this.audio.playRodMatched();
      this.particles.emitBurst(rod.x, rod.barY, "#34d399", 14);
    }
    rod.wasMatched = rod.isMatched;
  }

  checkAllMatched() {
    if (this.rods.every((r) => r.isMatched)) {
      const diff = GAME_CONFIG.DIFFICULTY_MULTIPLIERS[this.saveSystem.data.settings.difficulty];
      const timeBonus = Math.round(this.timeLeft * 12);
      const earned = Math.round((GAME_CONFIG.BASE_PASS_SCORE + timeBonus) * this.combo * diff.scoreScale);
      this.score += earned;
      this.passesCompleted++;
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);

      this.timeLeft = Math.min(this.maxTime, this.timeLeft + GAME_CONFIG.COMBO_TIME_BONUS + 4.5);

      this.audio.playLedgerPass(this.combo);
      this.rods.forEach((r) => this.particles.emitBurst(r.x, r.barY, "#34d399", 16));
      this.showToast(`CLEAN PASS! +${earned} PTS  |  COMBO ${this.combo}x`);

      if (this.saveSystem.unlockAchievement("first_pass")) {
        this.showToast("ACHIEVEMENT: Ledger Calibrated!");
      }
      if (this.combo >= 5 && this.saveSystem.unlockAchievement("combo_5")) {
        this.showToast("ACHIEVEMENT: Thermal Harmonic!");
      }
      if (this.score >= 5000) {
        this.saveSystem.unlockAchievement("high_roller");
      }

      if (!this.level.endless && this.passesCompleted >= this.level.passesRequired) {
        this.finishGame(true);
      } else {
        this.generateNewTargets();
      }
    }
  }

  finishGame(victory) {
    this.state = "ENDED";
    let stars = 0;
    if (victory) {
      this.audio.playVictory();
      stars = this.saveSystem.recordLevelClear(this.level.id, this.score, this.integrity);
      if (this.level.id === 1) this.saveSystem.unlockAchievement("lvl1_clear");
      if (this.level.id === 2) this.saveSystem.unlockAchievement("lvl2_clear");
      if (this.integrity >= 100) this.saveSystem.unlockAchievement("perfect_rig");
    } else {
      this.audio.playGameOver();
      this.saveSystem.clearSession();
    }

    this.ui.showEndScreen({
      victory,
      level: this.level,
      score: this.score,
      maxCombo: this.maxCombo,
      integrity: this.integrity,
      stars
    });
  }

  update(dt) {
    if (this.state !== "PLAYING") return;

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.audio.playEruption();
      this.rig.triggerDamage();
      this.shakeTimer = 0.4;
      this.integrity -= GAME_CONFIG.ERUPTION_DAMAGE;
      this.combo = 1;
      this.showToast("LEDGER LOCKED! ERUPTION SURGE -22% INTEGRITY");

      if (this.integrity <= 0) {
        this.integrity = 0;
        this.finishGame(false);
        return;
      }
      this.timeLeft = this.maxTime * 0.85;
      this.generateNewTargets();
    }

    this.rods.forEach((r) => r.update(dt));
    const activeRod = this.rods[this.rig.selectedRodIndex];
    if (activeRod) {
      this.rig.setTarget(activeRod.x, activeRod.topY - 92);
    }
    this.rig.update(dt);

    if (this.level.geyserHazardInterval > 0) {
      this.hazardSpawnTimer -= dt;
      if (this.hazardSpawnTimer <= 0 && this.hazards.length < 2) {
        const diff = GAME_CONFIG.DIFFICULTY_MULTIPLIERS[this.saveSystem.data.settings.difficulty];
        this.hazardSpawnTimer = this.level.geyserHazardInterval / diff.eruptionRate;
        const candidate = Math.floor(Math.random() * this.rods.length);
        if (!this.hazards.some((h) => h.rodIndex === candidate)) {
          this.hazards.push(new GeyserHazard(candidate));
        }
      }
    }

    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      const event = h.update(dt);
      if (event === "erupted") {
        this.audio.playEruption();
        this.shakeTimer = 0.25;
        const r = this.rods[h.rodIndex];
        if (r) this.particles.emitBurst(r.x, r.bottomY, "#fb923c", 22);
      }
      if (h.phase === "done") {
        this.hazards.splice(i, 1);
      }
    }

    this.steamTimer -= dt;
    if (this.steamTimer <= 0) {
      this.steamTimer = 0.14;
      for (const r of this.rods) {
        this.particles.emitSteam(r.x, r.bottomY + 12, this.level.theme.steam, 1);
      }
    }

    this.particles.update(dt);
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.toastTimer > 0) this.toastTimer -= dt;
  }

  draw() {
    const { ctx, canvas } = this;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);

    ctx.save();
    if (this.shakeTimer > 0 && this.saveSystem.data.settings.screenShake) {
      const mag = this.shakeTimer * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, this.level.theme.skyTop);
    bgGrad.addColorStop(1, this.level.theme.skyBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.22, 110, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(w * 0.82, h * 0.22, 175, 32, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (this.state === "MENU") {
      ctx.restore();
      return;
    }

    const frameW = Math.min(w - 40, this.rods.length * 108 + 70);
    const frameH = Math.min(340, h * 0.52);
    const frameX = (w - frameW) / 2;
    const frameY = Math.max(155, (h - frameH) / 2 + 25);

    ctx.fillStyle = "rgba(9, 17, 32, 0.82)";
    ctx.strokeStyle = this.level.theme.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(frameX, frameY - 76, frameW, frameH + 104, 18);
    ctx.fill();
    ctx.stroke();

    if (this.level.splitLane) {
      const midX = w / 2;
      ctx.strokeStyle = "rgba(251, 146, 60, 0.45)";
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(midX, frameY - 68);
      ctx.lineTo(midX, frameY + frameH + 18);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const stepX = frameW / (this.rods.length + 1);
    this.rods.forEach((rod, idx) => {
      rod.layout(frameX + stepX * (idx + 1), frameY, frameH);
      rod.draw(ctx, idx === this.rig.selectedRodIndex, this.isRodLocked(idx));
    });

    this.hazards.forEach((hz) => {
      const r = this.rods[hz.rodIndex];
      if (r) hz.draw(ctx, r.x, r.topY, r.bottomY);
    });
    this.particles.draw(ctx);
    this.rig.draw(ctx, frameY);

    this.drawHUD(ctx, w, h, frameY + frameH + 46);

    ctx.restore();
  }

  drawHUD(ctx, w, h, footerY) {
    ctx.fillStyle = "rgba(8, 15, 29, 0.9)";
    ctx.fillRect(0, 0, w, 64);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(w, 64);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`RIG INTEGRITY: ${Math.round(this.integrity)}%`, 20, 22);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(20, 30, 170, 14);
    ctx.fillStyle = this.integrity > 40 ? "#10b981" : "#f43f5e";
    ctx.fillRect(20, 30, 170 * (this.integrity / 100), 14);

    const timerW = Math.min(260, w * 0.28);
    const timerX = (w - timerW) / 2;
    const ratio = Math.max(0, this.timeLeft / this.maxTime);
    ctx.fillStyle = "#e2e8f0";
    ctx.textAlign = "center";
    ctx.fillText(`LEDGER LOCK IN ${this.timeLeft.toFixed(1)}s`, w / 2, 22);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(timerX, 30, timerW, 14);
    ctx.fillStyle = ratio > 0.3 ? "#38bdf8" : "#f43f5e";
    ctx.fillRect(timerX, 30, timerW * ratio, 14);

    ctx.textAlign = "right";
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 15px monospace";
    ctx.fillText(`SCORE: ${this.score}`, w - 20, 24);

    ctx.fillStyle = "#fb923c";
    ctx.font = "bold 12px sans-serif";
    const passLabel = this.level.endless
      ? `PASSES: ${this.passesCompleted} • COMBO ${this.combo}x`
      : `PASSES: ${this.passesCompleted}/${this.level.passesRequired} • COMBO ${this.combo}x`;
    ctx.fillText(passLabel, w - 20, 44);

    if (this.toastTimer > 0) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.strokeStyle = "#38bdf8";
      ctx.beginPath();
      ctx.roundRect(w / 2 - 210, 74, 420, 30, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e0f2fe";
      ctx.textAlign = "center";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText(this.toastText, w / 2, 93);
    } else if (this.level.tutorial) {
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.font = "12px sans-serif";
      ctx.fillText("TIP: Top bead = 5 | Bottom beads = 1 each. Match all Current/Target ratios before the timer locks!", w / 2, 92);
    }

    if (footerY < h - 14) {
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "center";
      ctx.font = "12px sans-serif";
      ctx.fillText("[Click/Tap Beads]  •  [A/D] Select Rod  •  [W/S] Earth (+1/-1)  •  [Space] Heaven (5)  •  [H] How to Play  •  [P] Pause", w / 2, Math.min(h - 14, footerY + 12));
    }
  }
}
