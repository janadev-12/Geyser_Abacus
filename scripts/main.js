import { SaveSystem } from "./systems/SaveSystem.js";
import { AudioSystem } from "./systems/AudioSystem.js";
import { UIManager } from "./ui/UIManager.js";
import { GameScene } from "../scenes/GameScene.js";

const canvas = document.getElementById("gameCanvas");
const uiLayer = document.getElementById("ui-layer");

const saveSystem = new SaveSystem();
const audioSystem = new AudioSystem(saveSystem);

let scene;
const uiManager = new UIManager(uiLayer, saveSystem, audioSystem, {
  startLevel: (lvlId) => scene.startLevel(lvlId),
  continueSession: () => {
    const saved = saveSystem.data.activeSession;
    if (saved) scene.startLevel(saved.levelId, saved);
  },
  resumeGame: () => scene.resume(),
  openHowToPlay: () => scene.openHowToPlay(),
  restartLevel: () => scene.startLevel(scene.level.id),
  quitToMenu: (saveProg = true) => scene.quitToMenu(saveProg)
});

scene = new GameScene(canvas, saveSystem, audioSystem, uiManager);

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
resize();

canvas.addEventListener("pointerdown", (e) => {
  const rect = canvas.getBoundingClientRect();
  scene.handlePointerDown(e.clientX - rect.left, e.clientY - rect.top);
});

window.addEventListener("keydown", (e) => {
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
    e.preventDefault();
  }
  scene.handleKeyDown(e.code);
});

uiManager.showMainMenu();

let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  scene.update(dt);
  scene.draw();
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);
