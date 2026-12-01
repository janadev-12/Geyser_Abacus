const STORAGE_KEY = "G0681_GEYSER_ABACUS_SAVE_V1";

const DEFAULT_SAVE = {
  unlockedLevel: 1,
  highScores: { 1: 0, 2: 0, 3: 0 },
  stars: { 1: 0, 2: 0, 3: 0 },
  credits: 0,
  achievements: [],
  activeSession: null,
  settings: {
    musicVolume: 0.45,
    sfxVolume: 0.7,
    difficulty: "engineer",
    screenShake: true
  }
};

export class SaveSystem {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) },
        highScores: { ...DEFAULT_SAVE.highScores, ...(parsed.highScores || {}) },
        stars: { ...DEFAULT_SAVE.stars, ...(parsed.stars || {}) }
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn("Save failed:", e);
    }
  }

  unlockAchievement(id) {
    if (!this.data.achievements.includes(id)) {
      this.data.achievements.push(id);
      this.save();
      return true;
    }
    return false;
  }

  recordLevelClear(levelId, score, integrity) {
    if (score > (this.data.highScores[levelId] || 0)) {
      this.data.highScores[levelId] = score;
    }
    const earnedStars = integrity >= 95 ? 3 : integrity >= 60 ? 2 : 1;
    if (earnedStars > (this.data.stars[levelId] || 0)) {
      this.data.stars[levelId] = earnedStars;
    }
    if (levelId + 1 > this.data.unlockedLevel && levelId < 3) {
      this.data.unlockedLevel = levelId + 1;
    }
    this.data.credits += Math.floor(score / 25);
    this.data.activeSession = null;
    this.save();
    return earnedStars;
  }

  saveSession(sessionState) {
    this.data.activeSession = sessionState;
    this.save();
  }

  clearSession() {
    this.data.activeSession = null;
    this.save();
  }

  resetAll() {
    this.data = structuredClone(DEFAULT_SAVE);
    this.save();
  }
}
