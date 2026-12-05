import { ACHIEVEMENTS_LIST } from "../../settings/config.js";
import { LEVELS } from "../../levels/levelsData.js";

export class UIManager {
  constructor(container, saveSystem, audioSystem, callbacks) {
    this.container = container;
    this.saveSystem = saveSystem;
    this.audio = audioSystem;
    this.callbacks = callbacks;
  }

  clear() {
    this.container.innerHTML = "";
  }

  showInGameHudControls() {
    this.container.innerHTML = `
      <button class="hud-help-btn" id="btn-hud-howto" title="Press H for How to Play">? HOW TO PLAY (H)</button>
    `;
    this.bind("btn-hud-howto", () => this.callbacks.openHowToPlay());
  }

  showMainMenu() {
    const hasSession = Boolean(this.saveSystem.data.activeSession);
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">G0681 • SPACE GEOTHERMAL PUZZLE-ARCADE</div>
          <h1 class="game-title">GEYSER ABACUS</h1>
          <p class="subtitle">
            Operate vent-steam abacus rigs across orbital geothermal basins. Slide plasma beads to balance column sums and chain clean ledger passes before eruption pressure locks the route.
          </p>
          <div style="margin-bottom: 14px; font-size: 13px; color: #38bdf8;">
            Rig Credits: <strong>${this.saveSystem.data.credits} CR</strong> &nbsp;|&nbsp;
            Achievements: <strong>${this.saveSystem.data.achievements.length}/${ACHIEVEMENTS_LIST.length}</strong>
          </div>
          <div class="menu-grid">
            <button class="btn btn-primary" id="btn-play">PLAY GAME (SECTOR 01)</button>
            ${hasSession ? `<button class="btn" id="btn-continue" style="grid-column: span 2; border-color: #34d399; color: #6ee7b7;">CONTINUE SAVED RIG SESSION</button>` : ""}
            <button class="btn btn-howto" id="btn-howto">HOW TO PLAY</button>
            <button class="btn" id="btn-levels">LEVEL SELECTION</button>
            <button class="btn" id="btn-settings">SETTINGS</button>
            <button class="btn" id="btn-achievements">ACHIEVEMENTS</button>
            <button class="btn" id="btn-credits" style="grid-column: span 2;">CREDITS</button>
          </div>
        </div>
      </div>
    `;

    this.bind("btn-play", () => this.callbacks.startLevel(1));
    if (hasSession) {
      this.bind("btn-continue", () => this.callbacks.continueSession());
    }
    this.bind("btn-howto", () => this.showHowToPlay(() => this.showMainMenu()));
    this.bind("btn-levels", () => this.showLevelSelect());
    this.bind("btn-settings", () => this.showSettings(() => this.showMainMenu()));
    this.bind("btn-achievements", () => this.showAchievements());
    this.bind("btn-credits", () => this.showCredits());
  }

  showHowToPlay(onClose) {
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">OPERATOR FIELD MANUAL</div>
          <h2 style="margin-bottom:6px;">How to Play Geyser Abacus</h2>
          <p class="subtitle" style="margin-bottom:10px;">
            Balance every vertical abacus column so its <strong>Current Value</strong> matches the <strong>Target Number</strong> shown at the top of each rod before the countdown locks.
          </p>

          <div class="howto-grid">
            <div class="howto-box">
              <h3>1. Reading the Soroban Beads</h3>
              • <strong>Top Orange Bead (Heaven):</strong> Worth <strong>5</strong> when slid down to the center bar.<br/>
              • <strong>Bottom Blue Beads (Earth):</strong> Each bead pushed up to the bar is worth <strong>1</strong> (up to 4).<br/>
              • <em>Example:</em> Target <strong>7</strong> = Top bead (<strong>5</strong>) + Two bottom beads (<strong>2</strong>).
            </div>

            <div class="howto-box">
              <h3>2. Combos & Timer Extension</h3>
              • Every balanced rod turns <strong style="color:#34d399;">Emerald Green</strong>.<br/>
              • Matching all rods triggers a <strong>Clean Pass</strong>, multiplies your score, and <strong>adds bonus seconds</strong> to the countdown clock.
            </div>

            <div class="howto-box">
              <h3>3. Eruption Lockouts & Hazards</h3>
              • If the timer hits <strong>0.0s</strong>, an eruption surge damages <strong>Rig Integrity (-22%)</strong> and resets your combo.<br/>
              • In <strong>Sector 02+</strong>, watch for <em>VENT SURGE</em> warnings—erupting rods lock temporarily!
            </div>

            <div class="howto-box">
              <h3>4. Controls (Mouse / Touch / Keys)</h3>
              • <strong>Click / Tap:</strong> Directly slide any top (5) or bottom (1) bead.<br/>
              • <strong>A / D or Left / Right:</strong> Move rig drone between rods.<br/>
              • <strong>W / S or Up / Down:</strong> Add / remove Earth (1) beads.<br/>
              • <strong>Space:</strong> Toggle Heaven (5) bead • <strong>R:</strong> Clear rod • <strong>P / H:</strong> Pause / Help.
            </div>
          </div>

          <button class="btn btn-primary" id="btn-howto-close" style="width:100%;">GOT IT — BACK TO RIG</button>
        </div>
      </div>
    `;
    this.bind("btn-howto-close", onClose);
  }

  showLevelSelect() {
    const unlocked = this.saveSystem.data.unlockedLevel;
    const cardsHtml = LEVELS.map((lvl) => {
      const isLocked = lvl.id > unlocked;
      const hi = this.saveSystem.data.highScores[lvl.id] || 0;
      const stars = this.saveSystem.data.stars[lvl.id] || 0;
      const starStr = "★".repeat(stars) + "☆".repeat(3 - stars);
      return `
        <div class="level-card ${isLocked ? "locked" : ""}" data-lvl="${lvl.id}">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="color:#38bdf8; font-size:16px;">${lvl.code}: ${lvl.name}</strong>
            <span style="color:#fbbf24; font-size:15px;">${isLocked ? "LOCKED" : starStr}</span>
          </div>
          <p style="font-size:13px; color:#94a3b8; margin:6px 0;">${lvl.subtitle}</p>
          <div style="font-size:12px; color:#cbd5e1;">
            Rods: ${lvl.rods} &nbsp;•&nbsp; Target Passes: ${lvl.endless ? "Endless" : lvl.passesRequired} &nbsp;•&nbsp; Best Score: ${hi}
          </div>
        </div>
      `;
    }).join("");

    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">SECTOR DEPLOYMENT</div>
          <h2 style="margin-bottom:16px;">Select Geothermal Basin</h2>
          ${cardsHtml}
          <button class="btn" id="btn-back" style="width:100%; margin-top:8px;">BACK TO MAIN MENU</button>
        </div>
      </div>
    `;

    this.container.querySelectorAll(".level-card:not(.locked)").forEach((el) => {
      el.addEventListener("click", () => {
        this.audio.playUiClick();
        this.callbacks.startLevel(Number(el.dataset.lvl));
      });
    });
    this.bind("btn-back", () => this.showMainMenu());
  }

  showSettings(onClose) {
    const s = this.saveSystem.data.settings;
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">RIG CALIBRATION</div>
          <h2 style="margin-bottom:16px;">Game Settings</h2>
          <div class="setting-row">
            <span>Music Volume (${Math.round(s.musicVolume * 100)}%)</span>
            <input type="range" id="set-music" min="0" max="1" step="0.05" value="${s.musicVolume}" />
          </div>
          <div class="setting-row">
            <span>SFX Volume (${Math.round(s.sfxVolume * 100)}%)</span>
            <input type="range" id="set-sfx" min="0" max="1" step="0.05" value="${s.sfxVolume}" />
          </div>
          <div class="setting-row">
            <span>Difficulty Regime</span>
            <select id="set-diff" style="padding:6px 10px; border-radius:6px; background:#0f172a; color:#fff; border:1px solid #38bdf8;">
              <option value="cadet" ${s.difficulty === "cadet" ? "selected" : ""}>Cadet (Relaxed Timer)</option>
              <option value="engineer" ${s.difficulty === "engineer" ? "selected" : ""}>Engineer (Standard)</option>
              <option value="overdrive" ${s.difficulty === "overdrive" ? "selected" : ""}>Overdrive (Tight Timing)</option>
            </select>
          </div>
          <div class="setting-row">
            <span>Camera Shake Feedback</span>
            <input type="checkbox" id="set-shake" ${s.screenShake ? "checked" : ""} />
          </div>
          <div style="display:flex; gap:10px; margin-top:16px;">
            <button class="btn btn-danger" id="btn-reset-save" style="flex:1;">RESET SAVE DATA</button>
            <button class="btn btn-primary" id="btn-save-close" style="flex:2;">APPLY & RETURN</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("set-music").addEventListener("input", (e) => {
      s.musicVolume = parseFloat(e.target.value);
      this.saveSystem.save();
    });
    document.getElementById("set-sfx").addEventListener("input", (e) => {
      s.sfxVolume = parseFloat(e.target.value);
      this.saveSystem.save();
      this.audio.playUiClick();
    });
    document.getElementById("set-diff").addEventListener("change", (e) => {
      s.difficulty = e.target.value;
      this.saveSystem.save();
    });
    document.getElementById("set-shake").addEventListener("change", (e) => {
      s.screenShake = e.target.checked;
      this.saveSystem.save();
    });
    this.bind("btn-reset-save", () => {
      this.saveSystem.resetAll();
      this.showSettings(onClose);
    });
    this.bind("btn-save-close", onClose);
  }

  showAchievements() {
    const unlocked = this.saveSystem.data.achievements;
    const listHtml = ACHIEVEMENTS_LIST.map((a) => {
      const done = unlocked.includes(a.id);
      return `
        <div class="achievement-item ${done ? "unlocked" : ""}">
          <div>
            <strong style="color:${done ? "#6ee7b7" : "#e2e8f0"};">${a.title}</strong>
            <div style="font-size:12px; color:#94a3b8;">${a.desc}</div>
          </div>
          <span style="font-size:12px; font-weight:700; color:${done ? "#34d399" : "#64748b"};">
            ${done ? "UNLOCKED" : "LOCKED"}
          </span>
        </div>
      `;
    }).join("");

    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">SERVICE COMMENDATIONS</div>
          <h2 style="margin-bottom:14px;">Achievements</h2>
          ${listHtml}
          <button class="btn" id="btn-back" style="width:100%; margin-top:10px;">BACK TO MAIN MENU</button>
        </div>
      </div>
    `;
    this.bind("btn-back", () => this.showMainMenu());
  }

  showCredits() {
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">STUDIO PRODUCTION</div>
          <h2 style="margin-bottom:12px;">G0681: Geyser Abacus</h2>
          <p class="subtitle">
            Designed & Engineered as a Modular HTML5 Canvas 2D Indie Production.<br/>
            Features procedural Web Audio synthesis, spring-interpolated soroban abacus physics, split-lane geyser hazards, and persistent local progression.
          </p>
          <div style="margin:14px 0;padding:12px;border-radius:8px;background:rgba(255,255,255,0.04);text-align:left;line-height:1.6;">
            <div><strong>Creator / Developer:</strong> JANAVANTH R GITHUB:(janadev-12) 2D Artist & Game Developer</div>
            <div><strong>Role:</strong> Game Design, Canvas Engine &amp; Audio Architecture</div>
            <div><strong>Platform:</strong> HTML5 Canvas 2D, ES6 Modules &amp; Web Audio</div>
            <div><strong>Repository:</strong> github.com/janadev-12/Geyser_Abacus</div>
          </div>
          <button class="btn btn-primary" id="btn-back" style="width:100%;">RETURN TO COMMAND</button>
        </div>
      </div>
    `;
    this.bind("btn-back", () => this.showMainMenu());
  }

  showPauseMenu() {
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card" style="max-width:460px;">
          <div class="title-badge">SYSTEM PAUSED</div>
          <h2 style="margin-bottom:18px;">Rig Operations Halted</h2>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <button class="btn btn-primary" id="btn-resume">RESUME OPERATIONS</button>
            <button class="btn btn-howto" id="btn-pause-howto">HOW TO PLAY</button>
            <button class="btn" id="btn-restart">RESTART SECTOR</button>
            <button class="btn" id="btn-pause-settings">SETTINGS</button>
            <button class="btn btn-danger" id="btn-quit">SAVE & EXIT TO MAIN MENU</button>
          </div>
        </div>
      </div>
    `;
    this.bind("btn-resume", () => this.callbacks.resumeGame());
    this.bind("btn-pause-howto", () => this.showHowToPlay(() => this.showPauseMenu()));
    this.bind("btn-restart", () => this.callbacks.restartLevel());
    this.bind("btn-pause-settings", () => this.showSettings(() => this.showPauseMenu()));
    this.bind("btn-quit", () => this.callbacks.quitToMenu());
  }

  showEndScreen({ victory, level, score, maxCombo, integrity, stars }) {
    const starStr = victory ? "★".repeat(stars) + "☆".repeat(3 - stars) : "☆☆☆";
    const hasNext = victory && level.id < LEVELS.length;
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card" style="max-width:520px;">
          <div class="title-badge" style="color:${victory ? "#34d399" : "#fb7185"}; border-color:${victory ? "#34d399" : "#fb7185"};">
            ${victory ? "SECTOR LEDGER BALANCED" : "ERUPTION LOCKOUT • RIG FAILURE"}
          </div>
          <h1 class="game-title" style="font-size:34px;">${victory ? "VICTORY" : "GAME OVER"}</h1>
          <div style="font-size:26px; color:#fbbf24; margin:8px 0;">${starStr}</div>
          <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin:18px 0;">
            <div class="setting-row" style="flex-direction:column;">
              <span style="font-size:11px; color:#94a3b8;">FINAL SCORE</span>
              <strong style="font-size:18px; color:#38bdf8;">${score}</strong>
            </div>
            <div class="setting-row" style="flex-direction:column;">
              <span style="font-size:11px; color:#94a3b8;">MAX COMBO</span>
              <strong style="font-size:18px; color:#fb923c;">${maxCombo}x</strong>
            </div>
            <div class="setting-row" style="flex-direction:column;">
              <span style="font-size:11px; color:#94a3b8;">INTEGRITY</span>
              <strong style="font-size:18px; color:#34d399;">${Math.max(0, Math.round(integrity))}%</strong>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${hasNext ? `<button class="btn btn-primary" id="btn-next">DEPLOY TO NEXT SECTOR</button>` : ""}
            <button class="btn ${hasNext ? "" : "btn-primary"}" id="btn-retry">PLAY SECTOR AGAIN</button>
            <button class="btn" id="btn-menu">MAIN MENU</button>
          </div>
        </div>
      </div>
    `;
    if (hasNext) {
      this.bind("btn-next", () => this.callbacks.startLevel(level.id + 1));
    }
    this.bind("btn-retry", () => this.callbacks.restartLevel());
    this.bind("btn-menu", () => this.callbacks.quitToMenu(false));
  }

  bind(id, fn) {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("click", () => {
        this.audio.playUiClick();
        fn();
      });
    }
  }
}
