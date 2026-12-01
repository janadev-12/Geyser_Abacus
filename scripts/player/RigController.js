export class RigController {
  constructor() {
    this.selectedRodIndex = 0;
    this.droneX = 0;
    this.droneY = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.bobPhase = 0;
    this.beamAlpha = 0;
    this.state = "idle";
    this.stateTimer = 0;
  }

  setTarget(x, y) {
    this.targetX = x;
    this.targetY = y;
    if (this.droneX === 0 && this.droneY === 0) {
      this.droneX = x;
      this.droneY = y;
    }
  }

  triggerPulse() {
    this.state = "pulsing";
    this.stateTimer = 0.25;
    this.beamAlpha = 1.0;
  }

  triggerDamage() {
    this.state = "damaged";
    this.stateTimer = 0.45;
  }

  update(dt) {
    this.bobPhase += dt * 4.2;
    const dx = this.targetX - this.droneX;
    const dy = this.targetY - this.droneY;
    this.droneX += dx * Math.min(1, dt * 14);
    this.droneY += dy * Math.min(1, dt * 14);

    if (Math.abs(dx) > 4 && this.state === "idle") {
      this.state = "moving";
    } else if (this.state === "moving" && Math.abs(dx) <= 4) {
      this.state = "idle";
    }

    if (this.stateTimer > 0) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = "idle";
      }
    }
    this.beamAlpha = Math.max(0, this.beamAlpha - dt * 3.5);
  }

  draw(ctx, rodTopY) {
    const y = this.droneY + Math.sin(this.bobPhase) * 4;
    ctx.save();

    if (this.beamAlpha > 0.02) {
      const grad = ctx.createLinearGradient(this.droneX, y, this.droneX, rodTopY + 180);
      grad.addColorStop(0, `rgba(56, 189, 248, ${this.beamAlpha * 0.45})`);
      grad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(this.droneX - 10, y + 10);
      ctx.lineTo(this.droneX + 10, y + 10);
      ctx.lineTo(this.droneX + 26, rodTopY + 180);
      ctx.lineTo(this.droneX - 26, rodTopY + 180);
      ctx.closePath();
      ctx.fill();
    }

    const coreColor = this.state === "damaged" ? "#f43f5e" : "#38bdf8";
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.roundRect(this.droneX - 22, y - 10, 44, 20, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(this.droneX, y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(this.droneX - 28, y - 4, 5, 8);
    ctx.fillRect(this.droneX + 23, y - 4, 5, 8);

    ctx.restore();
  }
}
