export const GAME_CONFIG = {
  GAME_ID: "G0681",
  TITLE: "Geyser Abacus",
  VERSION: "1.1.0",
  TARGET_FPS: 60,
  BASE_INTEGRITY: 100,
  ERUPTION_DAMAGE: 22,
  COMBO_TIME_BONUS: 2.5,
  BASE_PASS_SCORE: 250,
  DIFFICULTY_MULTIPLIERS: {
    cadet: { timeScale: 1.25, scoreScale: 0.85, eruptionRate: 0.75 },
    engineer: { timeScale: 1.0, scoreScale: 1.0, eruptionRate: 1.0 },
    overdrive: { timeScale: 0.8, scoreScale: 1.35, eruptionRate: 1.3 }
  }
};

export const ACHIEVEMENTS_LIST = [
  { id: "first_pass", title: "Ledger Calibrated", desc: "Complete your first column ledger pass." },
  { id: "combo_5", title: "Thermal Harmonic", desc: "Reach a 5x combo chain without a lockout." },
  { id: "lvl1_clear", title: "Basin Stabilized", desc: "Clear Level 1: Calm Geothermal Basin." },
  { id: "lvl2_clear", title: "Split-Lane Master", desc: "Clear Level 2: Split-Lane Eruption Basin." },
  { id: "perfect_rig", title: "Zero Vent Leaks", desc: "Complete any level with 100% rig integrity." },
  { id: "high_roller", title: "Exosphere Accountant", desc: "Score over 5,000 points in a single run." }
];
