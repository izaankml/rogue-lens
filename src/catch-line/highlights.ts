import type { FramedSpriteView, TextureFrameView } from "../game-types.ts";
import { CLASS_PREFIX } from "../overlay.ts";

/**
 * The Terastallize button's outline color, #202028, in every frame and theme. Matching it exactly
 * leaves alone the dark pixels inside some frames, such as Stellar's.
 */
const OUTLINE_RGB = [0x20, 0x20, 0x28] as const;

/**
 * Recolors a sprite's dark outline, such as the Terastallize button's, which has no text to color.
 * It draws the outline again in the new color over the game's canvas and leaves the sprite as is.
 */
export class SpriteOutlineLayer {
  private canvas: HTMLCanvasElement | null = null;
  private drawnKey: string | null = null;

  show(sprite: FramedSpriteView | null, gameCanvas: HTMLCanvasElement, color: string): void {
    const frame = sprite?.visible ? sprite.frame : undefined;
    const bounds = sprite?.getBounds();
    if (!frame || !bounds || bounds.width <= 0 || bounds.height <= 0 || gameCanvas.width === 0) {
      this.clear();
      return;
    }
    const canvas = this.getCanvas();
    const drawKey = `${frame.texture.key}/${frame.name}/${color}`;
    if (drawKey !== this.drawnKey) {
      if (!drawOutline(canvas, frame, color)) {
        this.clear();
        return;
      }
      this.drawnKey = drawKey;
    }
    const gameArea = gameCanvas.getBoundingClientRect();
    const scaleX = gameArea.width / gameCanvas.width;
    const scaleY = gameArea.height / gameCanvas.height;
    canvas.style.left = `${gameArea.left + bounds.x * scaleX}px`;
    canvas.style.top = `${gameArea.top + bounds.y * scaleY}px`;
    canvas.style.width = `${bounds.width * scaleX}px`;
    canvas.style.height = `${bounds.height * scaleY}px`;
    canvas.style.display = "block";
  }

  clear(): void {
    if (this.canvas) {
      this.canvas.style.display = "none";
    }
  }

  private getCanvas(): HTMLCanvasElement {
    if (!this.canvas) {
      const canvas = document.createElement("canvas");
      canvas.className = `${CLASS_PREFIX}-sprite-outline`;
      Object.assign(canvas.style, {
        position: "fixed",
        zIndex: "2147483646",
        pointerEvents: "none",
        imageRendering: "pixelated",
        display: "none",
      });
      document.body.append(canvas);
      this.canvas = canvas;
    }
    return this.canvas;
  }
}

/** Draws the frame's outline pixels in `color` and leaves the rest clear. */
function drawOutline(canvas: HTMLCanvasElement, frame: TextureFrameView, color: string): boolean {
  const image = frame.source.image;
  const rgb = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  if (!image || !rgb) {
    return false;
  }
  canvas.width = frame.realWidth;
  canvas.height = frame.realHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    return false;
  }
  context.drawImage(
    image,
    frame.cutX,
    frame.cutY,
    frame.cutWidth,
    frame.cutHeight,
    frame.x,
    frame.y,
    frame.cutWidth,
    frame.cutHeight,
  );
  let imageData: ImageData;
  try {
    imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  } catch {
    // The browser keeps an image from another origin unreadable.
    return false;
  }
  const [red, green, blue] = [rgb[1], rgb[2], rgb[3]].map(channel => Number.parseInt(channel ?? "0", 16));
  const { data } = imageData;
  for (let index = 0; index < data.length; index += 4) {
    const isOutline = (data[index + 3] ?? 0) > 0
      && data[index] === OUTLINE_RGB[0]
      && data[index + 1] === OUTLINE_RGB[1]
      && data[index + 2] === OUTLINE_RGB[2];
    data[index] = red ?? 0;
    data[index + 1] = green ?? 0;
    data[index + 2] = blue ?? 0;
    data[index + 3] = isOutline ? 255 : 0;
  }
  context.putImageData(imageData, 0, 0);
  return true;
}
