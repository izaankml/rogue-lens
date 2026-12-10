import { CLASS_PREFIX } from "../overlay.ts";
import type { TextColors } from "../palettes.ts";

/** An area of the game canvas, in canvas pixels. */
export interface CanvasArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Built in functions, so that loading this module has no effects of its own.
const highlightClass = (): string => `${CLASS_PREFIX}-highlight`;

const highlightStyles = (): string => `
.${highlightClass()} {
  position: fixed;
  z-index: 2147483646;
  box-sizing: border-box;
  border: var(--rogue-lens-highlight-width) solid var(--rogue-lens-highlight-color);
  box-shadow: 0 0 0 var(--rogue-lens-highlight-width) var(--rogue-lens-highlight-shadow);
  pointer-events: none;
  animation: ${CLASS_PREFIX}-highlight-pulse 0.8s ease-in-out infinite alternate;
}
@keyframes ${CLASS_PREFIX}-highlight-pulse {
  to { opacity: 0.4; }
}
@media (prefers-reduced-motion: reduce) {
  .${highlightClass()} { animation: none; }
}
`;

/** Space between an outlined object and its outline, in UI pixels. */
const OUTLINE_GAP = 1;

/** Outlines what to choose where the game shows no text to color, such as the Terastallize button. */
export class HighlightLayer {
  private readonly boxes: HTMLDivElement[] = [];
  private stylesAdded = false;

  /** Outlines each area; `uiPixelSize` is CSS pixels per game UI pixel. */
  show(areas: readonly CanvasArea[], canvas: HTMLCanvasElement, uiPixelSize: number, colors: TextColors): void {
    const canvasRect = canvas.getBoundingClientRect();
    if (canvas.width === 0 || canvas.height === 0) {
      this.clear();
      return;
    }
    const scaleX = canvasRect.width / canvas.width;
    const scaleY = canvasRect.height / canvas.height;
    const gap = OUTLINE_GAP * uiPixelSize;
    const borderWidth = Math.max(2, Math.round(uiPixelSize * 0.75));
    areas.forEach((area, index) => {
      const box = this.getBox(index);
      box.style.left = `${canvasRect.left + area.x * scaleX - gap - borderWidth}px`;
      box.style.top = `${canvasRect.top + area.y * scaleY - gap - borderWidth}px`;
      box.style.width = `${area.width * scaleX + 2 * (gap + borderWidth)}px`;
      box.style.height = `${area.height * scaleY + 2 * (gap + borderWidth)}px`;
      box.style.setProperty("--rogue-lens-highlight-width", `${borderWidth}px`);
      box.style.setProperty("--rogue-lens-highlight-color", colors.fill);
      box.style.setProperty("--rogue-lens-highlight-shadow", colors.shadow);
      box.style.display = "block";
    });
    for (const box of this.boxes.slice(areas.length)) {
      box.style.display = "none";
    }
  }

  clear(): void {
    for (const box of this.boxes) {
      box.style.display = "none";
    }
  }

  private getBox(index: number): HTMLDivElement {
    if (!this.stylesAdded) {
      const style = document.createElement("style");
      style.textContent = highlightStyles();
      document.head.append(style);
      this.stylesAdded = true;
    }
    let box = this.boxes[index];
    if (!box) {
      box = document.createElement("div");
      box.className = highlightClass();
      document.body.append(box);
      this.boxes.push(box);
    }
    return box;
  }
}
