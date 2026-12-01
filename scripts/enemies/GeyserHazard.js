export class GeyserHazard {
  constructor(rodIndex, warningDuration = 2.4, eruptionDuration = 2.6) {
    this.rodIndex = rodIndex;
    this.warningDuration = warningDuration;
    this.eruptionDuration = eruptionDuration;
    this.timer = warningDuration;
    this.phase = "warning";
    this.pressure = 0;
  }

  update(dt) {
    this.timer -= dt;
    if (this.phase === "warning") {
      this.pressure = 1 - Math.max(0, this.timer / this.warningDuration);
      if (this.timer <= 0) {
        this.phase = "erupting";
        this.timer = this.eruptionDuration;
        this.pressure = 1;
        return "erupted";
      }
    } else if (this.phase === "erupting") {
      if (this.timer <= 0) {
        this.phase = "done";
      }
    }
    return null;
  }

  isBlocking() {
    return this.phase === "erupting";
  }

  draw(ctx, x, topY, bottomY) {
    ctx.save();
    if (this.phase === "warning") {
      const radius = 14 + this.pressure * 14;
      ctx.strokeStyle = `rgba(251, 146, 60, ${0.4 + this.pressure * 0.6})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, bottomY + 14, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#fb923c";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("VENT SURGE", x, bottomY + 38);
    } else if (this.phase === "erupting") {
      const grad = ctx.createLinearGradient(x, bottomY, x, topY);
      grad.addColorStop(0, "rgba(244, 63, 94, 0.85)");
      grad.addColorStop(0.5, "rgba(251, 146, 60, 0.55)");
      grad.addColorStop(1, "rgba(251, 146, 60, 0.05)");
      ctx.fillStyle = grad;
      ctx.fillRect(x - 24, topY - 10, 48, bottomY - topY + 24);

      ctx.fillStyle = "#ffe4e6";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("LOCKED", x, bottomY + 38);
    }
    ctx.restore();
  }
}
