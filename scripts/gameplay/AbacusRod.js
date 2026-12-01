export class AbacusRod {
  constructor(index, lane = "ALPHA") {
    this.index = index;
    this.lane = lane;
    this.heavenActive = false;
    this.earthCount = 0;
    this.targetValue = 0;
    this.heavenAnim = 0;
    this.earthAnims = [0, 0, 0, 0];
    this.wasMatched = false;
    this.x = 0;
    this.topY = 0;
    this.bottomY = 0;
    this.barY = 0;
  }

  get currentValue() {
    return (this.heavenActive ? 5 : 0) + this.earthCount;
  }

  get isMatched() {
    return this.currentValue === this.targetValue;
  }

  setTarget(val) {
    this.targetValue = Math.max(0, Math.min(9, val));
    this.wasMatched = this.isMatched;
  }

  resetBeads() {
    this.heavenActive = false;
    this.earthCount = 0;
    this.wasMatched = this.isMatched;
  }

  toggleHeaven() {
    this.heavenActive = !this.heavenActive;
  }

  setEarthCount(count) {
    this.earthCount = Math.max(0, Math.min(4, count));
  }

  incrementEarth() {
    this.earthCount = this.earthCount >= 4 ? 0 : this.earthCount + 1;
  }

  decrementEarth() {
    this.earthCount = Math.max(0, this.earthCount - 1);
  }

  update(dt) {
    const speed = dt * 14;
    const targetH = this.heavenActive ? 1 : 0;
    this.heavenAnim += (targetH - this.heavenAnim) * Math.min(1, speed);

    for (let i = 0; i < 4; i++) {
      const active = i < this.earthCount ? 1 : 0;
      this.earthAnims[i] += (active - this.earthAnims[i]) * Math.min(1, speed);
    }
  }

  layout(x, topY, height) {
    this.x = x;
    this.topY = topY;
    this.bottomY = topY + height;
    this.barY = topY + height * 0.30;
  }

  handleClick(mx, my) {
    if (Math.abs(mx - this.x) > 30) return null;
    if (my < this.topY - 12 || my > this.bottomY + 12) return null;

    if (my < this.barY) {
      this.toggleHeaven();
      return "heaven";
    } else {
      const earthSpan = this.bottomY - this.barY - 24;
      const rel = (my - (this.barY + 16)) / earthSpan;
      const clickedIndex = Math.max(0, Math.min(3, Math.floor(rel * 4)));
      if (clickedIndex < this.earthCount) {
        this.setEarthCount(clickedIndex);
      } else {
        this.setEarthCount(clickedIndex + 1);
      }
      return "earth";
    }
  }

  draw(ctx, isSelected, isLocked) {
    const { x, topY, bottomY, barY } = this;
    ctx.save();

    if (isSelected) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
      ctx.beginPath();
      ctx.roundRect(x - 28, topY - 14, 56, bottomY - topY + 28, 12);
      ctx.fill();
    }

    const rodGrad = ctx.createLinearGradient(x - 4, topY, x + 4, topY);
    rodGrad.addColorStop(0, "#334155");
    rodGrad.addColorStop(0.5, isSelected ? "#7dd3fc" : "#94a3b8");
    rodGrad.addColorStop(1, "#1e293b");
    ctx.fillStyle = rodGrad;
    ctx.fillRect(x - 4, topY, 8, bottomY - topY);

    ctx.fillStyle = this.isMatched ? "#10b981" : "#475569";
    ctx.fillRect(x - 28, barY - 4, 56, 8);

    const hInactiveY = topY + 20;
    const hActiveY = barY - 20;
    const hy = hInactiveY + (hActiveY - hInactiveY) * this.heavenAnim;
    this.drawBead(ctx, x, hy, this.heavenActive, true, isLocked);

    const spacing = 26;
    for (let i = 0; i < 4; i++) {
      const activeY = barY + 20 + i * spacing;
      const inactiveY = bottomY - 18 - (3 - i) * spacing;
      const ey = inactiveY + (activeY - inactiveY) * this.earthAnims[i];
      this.drawBead(ctx, x, ey, i < this.earthCount, false, isLocked);
    }

    const matched = this.isMatched;
    ctx.fillStyle = matched ? "rgba(16, 185, 129, 0.22)" : "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = matched ? "#34d399" : isSelected ? "#38bdf8" : "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - 24, topY - 54, 48, 34, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = matched ? "#6ee7b7" : "#f8fafc";
    ctx.font = "bold 16px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${this.currentValue}/${this.targetValue}`, x, topY - 32);

    ctx.fillStyle = this.lane === "BETA" ? "#fb923c" : "#38bdf8";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText(this.lane, x, topY - 62);

    ctx.restore();
  }

  drawBead(ctx, x, y, active, isHeaven, isLocked) {
    const w = 42;
    const h = 20;
    ctx.save();
    const grad = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
    if (isLocked) {
      grad.addColorStop(0, "#9f1239");
      grad.addColorStop(1, "#4c0519");
    } else if (active) {
      if (isHeaven) {
        grad.addColorStop(0, "#fb923c");
        grad.addColorStop(1, "#ea580c");
      } else {
        grad.addColorStop(0, "#38bdf8");
        grad.addColorStop(1, "#0284c7");
      }
    } else {
      grad.addColorStop(0, "#475569");
      grad.addColorStop(1, "#1e293b");
    }

    ctx.fillStyle = grad;
    ctx.strokeStyle = active ? "#ffffff" : "#64748b";
    ctx.lineWidth = active ? 1.8 : 1;

    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 6, y - h / 2);
    ctx.lineTo(x + w / 2 - 6, y - h / 2);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w / 2 - 6, y + h / 2);
    ctx.lineTo(x - w / 2 + 6, y + h / 2);
    ctx.lineTo(x - w / 2, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? "#ffffff" : "#94a3b8";
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText(isHeaven ? "5" : "1", x, y + 3.5);
    ctx.restore();
  }
}
