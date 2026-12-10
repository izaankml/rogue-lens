import {
  CANVAS_PIXELS_PER_UI_PIXEL,
  CLASS_PREFIX,
  CORNER_MARGIN,
  createElement,
  createGameText,
  type GameTextFactory,
  GameWindow,
  VIEWPORT_MARGIN,
  type WindowAppearance,
  withClass,
} from "../overlay.ts";
import { PALETTES, type TextTone } from "../palettes.ts";
import type { ColorPalette } from "../settings.ts";
import type { PanelPosition } from "./line-file.ts";

export interface PanelText {
  text: string;
  tone: TextTone;
}

/** What the panel shows: a title, then rows of a name and a command, or of one line of text. */
export interface PanelContent {
  title: string;
  rows: (readonly [PanelText] | readonly [PanelText, PanelText])[];
}

export interface PanelAppearance extends WindowAppearance {
  palette: ColorPalette;
  position: PanelPosition;
  /** The game canvas's area in the viewport. */
  gameArea: DOMRect;
}

// The game's tooltip window, with no tab, as the catch unlocks window uses: the title on its first
// line, then two columns, names and commands, with lines of text across both. Built in a function,
// so that loading this module has no effects of its own.
const panelStyles = (): string => `
.${CLASS_PREFIX}-root[data-kind="catch-line"] {
  margin-top: 0;
  padding: 0 calc(var(--rogue-lens-px) * 2) calc(var(--rogue-lens-px) * 0.5);
  border-image-source: var(--rogue-lens-tooltip-window);
}
.${CLASS_PREFIX}-line-rows {
  display: grid;
  grid-template-columns: auto auto;
  column-gap: calc(var(--rogue-lens-px) * 4);
}
.${CLASS_PREFIX}-line-wide { grid-column: 1 / -1; }
`;

let stylesAdded = false;

/** The catch line's window over the top of the game canvas. */
export class CatchLinePanel extends GameWindow {
  private renderedKey: string | null = null;

  show(content: PanelContent, appearance: PanelAppearance): void {
    const { element, theme } = this.prepare(appearance);
    if (!stylesAdded) {
      const style = document.createElement("style");
      style.textContent = panelStyles();
      document.head.append(style);
      stylesAdded = true;
    }
    const renderKey = JSON.stringify([content, theme, appearance.uiPixelSize, appearance.palette]);
    if (renderKey !== this.renderedKey) {
      const toneColors = PALETTES[appearance.palette][theme];
      const canvasPixelSize = appearance.uiPixelSize / CANVAS_PIXELS_PER_UI_PIXEL;
      const text: GameTextFactory = (value, tone, kind) =>
        createGameText(value, toneColors[tone], kind, canvasPixelSize);
      element.dataset.kind = "catch-line";
      element.replaceChildren(renderRows(content, text));
      this.renderedKey = renderKey;
    }
    element.style.display = "block";
    placeAtTop(element, appearance);
  }

  hide(): void {
    super.hide();
    this.renderedKey = null;
  }
}

function renderRows(content: PanelContent, text: GameTextFactory): HTMLElement {
  const rows = createElement("div", "line-rows");
  rows.append(withClass(text(content.title, "heading", "body"), "line-wide"));
  for (const row of content.rows) {
    const [first, second] = row;
    if (second) {
      rows.append(text(first.text, first.tone, "body"), text(second.text, second.tone, "body"));
    } else {
      rows.append(withClass(text(first.text, first.tone, "body"), "line-wide"));
    }
  }
  return rows;
}

/** Places the window at the top of the game canvas. */
function placeAtTop(element: HTMLElement, { position, gameArea, uiPixelSize }: PanelAppearance): void {
  const margin = CORNER_MARGIN * uiPixelSize;
  const { width } = element.getBoundingClientRect();
  let left: number;
  if (position === "topLeft") {
    left = gameArea.left + margin;
  } else if (position === "topRight") {
    left = gameArea.right - margin - width;
  } else {
    left = gameArea.left + (gameArea.width - width) / 2;
  }
  element.style.left = `${Math.max(left, VIEWPORT_MARGIN)}px`;
  element.style.top = `${Math.max(gameArea.top + margin, VIEWPORT_MARGIN)}px`;
}
