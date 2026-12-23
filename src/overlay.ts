import type { CatchUnlocksSummary } from "./catch-unlocks.ts";
import type { BaseStat, EnemySummary, ProgressState } from "./enemy-summary.ts";
import type { Messages } from "./messages.ts";
import { PALETTES, type TextColors, type TextTone, type Theme, type ToneColors } from "./palettes.ts";
import type { ColorPalette, TooltipPosition } from "./settings.ts";
import type { StarterSummary } from "./starter-select.ts";
import type { WindowStyle } from "./window-style.ts";

/**
 * What the overlay describes: an enemy in battle, what catching it would unlock, or a starter on
 * the starter select screen.
 */
export type OverlaySummary = EnemySummary | CatchUnlocksSummary | StarterSummary;

export const CLASS_PREFIX = "rogue-lens";
/** The game draws its 320-pixel-wide UI layout onto a canvas six times as wide. */
export const CANVAS_PIXELS_PER_UI_PIXEL = 6;
/** Gap between the pointer and the window in UI pixels, as the game leaves beside its own tooltips. */
const POINTER_GAP = 2;
export const VIEWPORT_MARGIN = 8;
/** Gap between the window and the edges of the game canvas in a corner position, in UI pixels. */
export const CORNER_MARGIN = 4;
/** Base stat value that fills a stat bar completely. */
const STAT_BAR_MAX = 200;

/**
 * Text sizes, line heights and shadow offsets in game canvas pixels. The game's arena flyout draws
 * its header (`BATTLE_INFO` at 54), column headings (the `SUMMARY_*` styles at 54) and effect lines
 * (`BATTLE_INFO` at 48) one font size apart. Its tooltip draws `TOOLTIP_CONTENT` at 64, with lines
 * 63 apart, since its window grows by 10.5 UI pixels a line. Shadow offsets come from
 * `getTextStyleOptions` in `src/ui/text.ts`.
 */
const TEXT_KINDS = {
  title: { fontSize: 54, lineHeight: 54, shadowOffset: 3.5 },
  heading: { fontSize: 54, lineHeight: 54, shadowOffset: 3 },
  body: { fontSize: 48, lineHeight: 48, shadowOffset: 3.5 },
  tooltip: { fontSize: 64, lineHeight: 63, shadowOffset: 3 },
} as const;
export type TextKind = keyof typeof TEXT_KINDS;

export type GameTextFactory = (content: string, tone: TextTone, kind: TextKind) => HTMLCanvasElement;

const PROGRESS_TONES: Record<ProgressState, TextTone> = {
  done: "good",
  starterOnly: "evolution",
  missing: "missing",
  info: "text",
};

// Laid out like the game's arena flyout, in game UI pixels (`--rogue-lens-px`): a thin window with the
// title on an extra-thin tab across its top edge, and text rows 8 UI pixels apart. The tab is
// at least two borders tall so its frame draws at full scale.
const STYLES = `
.${CLASS_PREFIX}-root {
  --rogue-lens-px: 4px;
  --rogue-lens-border: 8;
  --rogue-lens-tab-height: max(14, calc(var(--rogue-lens-border) * 2));
  --rogue-lens-bar-track: rgba(255, 255, 255, 0.16);
  position: fixed;
  z-index: 2147483647;
  display: none;
  box-sizing: content-box;
  margin-top: calc(var(--rogue-lens-px) * var(--rogue-lens-tab-height) / 2);
  padding: calc(var(--rogue-lens-px) * 4) calc(var(--rogue-lens-px) * 2) var(--rogue-lens-px);
  border-style: solid;
  border-color: transparent;
  border-width: calc(var(--rogue-lens-px) * 4);
  border-image-source: var(--rogue-lens-window);
  border-image-slice: var(--rogue-lens-border) fill;
  border-image-width: calc(var(--rogue-lens-px) * var(--rogue-lens-border));
  image-rendering: pixelated;
  pointer-events: none;
}
.${CLASS_PREFIX}-root[data-kind="enemy"] { min-width: calc(var(--rogue-lens-px) * 120); }
/*
 * Laid out like the game's own tooltip: its regular window with no tab, text 6 UI pixels from the
 * sides and 4 from the top, and a window 19 UI pixels tall for one line.
 */
.${CLASS_PREFIX}-root[data-kind="unlocks"] {
  margin-top: 0;
  padding: 0 calc(var(--rogue-lens-px) * 2) calc(var(--rogue-lens-px) * 0.5);
  border-image-source: var(--rogue-lens-tooltip-window);
}
.${CLASS_PREFIX}-root[data-theme="legacy"] { --rogue-lens-bar-track: rgba(0, 0, 0, 0.12); }
.${CLASS_PREFIX}-root[data-theme="fallback"] {
  border: 2px solid #5b6478;
  border-image: none;
  border-radius: 6px;
  background: rgba(22, 24, 33, 0.94);
}
.${CLASS_PREFIX}-root canvas { display: block; image-rendering: pixelated; }
/*
 * The tab stays in flow, so the window is always wider than the title. Its margins lift it past
 * the window's 4-pixel top border and padding to straddle the top edge, and its minimum width is
 * half the window's padding box.
 */
.${CLASS_PREFIX}-tab {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: max-content;
  min-width: calc(50% + var(--rogue-lens-px) * 2);
  height: calc(var(--rogue-lens-px) * var(--rogue-lens-tab-height));
  margin: calc(var(--rogue-lens-px) * (-8 - var(--rogue-lens-tab-height) / 2)) auto
    calc(var(--rogue-lens-px) * (8 - var(--rogue-lens-tab-height) / 2));
  padding: 0 calc(var(--rogue-lens-px) * 6);
  border-style: solid;
  border-color: transparent;
  border-width: var(--rogue-lens-px);
  border-image-source: var(--rogue-lens-tab-window);
  border-image-slice: var(--rogue-lens-border) fill;
  border-image-width: calc(var(--rogue-lens-px) * var(--rogue-lens-border));
  white-space: nowrap;
}
.${CLASS_PREFIX}-root[data-theme="fallback"] .${CLASS_PREFIX}-tab {
  border: 2px solid #5b6478;
  border-image: none;
  border-radius: 6px;
  background: rgb(22, 24, 33);
}
/* Headings sit in the centre column, with any side notes at the left and right edges. */
.${CLASS_PREFIX}-heading-row {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: end;
  column-gap: calc(var(--rogue-lens-px) * 4);
}
.${CLASS_PREFIX}-heading-row > * { grid-row: 1; }
/* Raised toward the window's corner, but less so where it reaches under the title tab. */
.${CLASS_PREFIX}-heading-start-note {
  position: relative;
  top: calc(var(--rogue-lens-px) * -3);
  grid-column: 1;
  justify-self: start;
}
.${CLASS_PREFIX}-heading-start-note.${CLASS_PREFIX}-under-tab { top: calc(var(--rogue-lens-px) * -1); }
.${CLASS_PREFIX}-heading-title { grid-column: 2; }
.${CLASS_PREFIX}-heading-note { grid-column: 3; justify-self: end; }
.${CLASS_PREFIX}-heading-row + .${CLASS_PREFIX}-heading-row,
.${CLASS_PREFIX}-stats + .${CLASS_PREFIX}-heading-row { margin-top: calc(var(--rogue-lens-px) * 2); }
.${CLASS_PREFIX}-stats {
  display: grid;
  grid-template-rows: repeat(3, auto);
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  column-gap: calc(var(--rogue-lens-px) * 8);
}
/* The label column widens to the longest stat label, which some languages need. */
.${CLASS_PREFIX}-stat {
  display: grid;
  grid-template-columns: max(calc(var(--rogue-lens-px) * 12), var(--rogue-lens-stat-label-width, 0px)) 1fr calc(var(--rogue-lens-px) * 11);
  align-items: center;
  column-gap: calc(var(--rogue-lens-px) * 2);
}
.${CLASS_PREFIX}-stat-value { justify-self: end; }
.${CLASS_PREFIX}-bar { height: calc(var(--rogue-lens-px) * 2); background: var(--rogue-lens-bar-track); }
.${CLASS_PREFIX}-bar-fill { height: 100%; }
/*
 * Three columns spread to both edges. The last column's items align to the right edge, so each
 * row reaches both edges, and the other columns' items align left so their lines start together.
 */
.${CLASS_PREFIX}-progress {
  display: grid;
  grid-template-columns: repeat(3, auto);
  justify-content: space-between;
  column-gap: calc(var(--rogue-lens-px) * 4);
}
.${CLASS_PREFIX}-progress > :nth-child(3n) { justify-self: end; }
.${CLASS_PREFIX}-centered { margin-inline: auto; }
`;

/** Which parts of the enemy window to show. */
export interface EnemySections {
  baseStats: boolean;
  starterProgress: boolean;
}

export interface OverlayAppearance extends WindowAppearance {
  palette: ColorPalette;
  messages: Messages;
  enemySections: EnemySections;
  position: TooltipPosition;
  /** The game canvas's area in the viewport, which the corner positions are inside. */
  gameArea: DOMRect;
}

/** How a window is framed: the game's current window textures at the game's scale. */
export interface WindowAppearance {
  /** CSS pixels per game UI pixel, including any size setting. */
  uiPixelSize: number;
  /** The game's current windows, or `null` to fall back to a plain dark panel. */
  windowStyle: WindowStyle | null;
}

let stylesAdded = false;

/** A window drawn over the game canvas in the game's own window style. */
export class GameWindow {
  private element: HTMLDivElement | null = null;
  private appearanceKey = "";

  hide(): void {
    if (this.element) {
      this.element.style.display = "none";
    }
  }

  /** The window's element, framed for the appearance, and the theme its text follows. */
  protected prepare(appearance: WindowAppearance): { element: HTMLDivElement; theme: Theme } {
    const element = this.getElement();
    return { element, theme: this.applyAppearance(element, appearance) };
  }

  private applyAppearance(element: HTMLDivElement, { uiPixelSize, windowStyle }: WindowAppearance): Theme {
    const theme: Theme = windowStyle ? (windowStyle.isLegacy ? "legacy" : "modern") : "fallback";
    const devicePixelRatio = window.devicePixelRatio || 1;
    const appearanceKey = `${windowStyle?.textureKey ?? "fallback"}|${uiPixelSize}|${devicePixelRatio}`;
    if (appearanceKey === this.appearanceKey) {
      return theme;
    }
    this.appearanceKey = appearanceKey;
    element.dataset.theme = theme;
    // Whole device pixels per game pixel keep the window frame's pixels even.
    const snappedUiPixelSize = Math.max(1, Math.round(uiPixelSize * devicePixelRatio)) / devicePixelRatio;
    element.style.setProperty("--rogue-lens-px", `${snappedUiPixelSize}px`);
    if (windowStyle) {
      element.style.setProperty("--rogue-lens-window", `url("${windowStyle.windowImageUrl}")`);
      element.style.setProperty("--rogue-lens-tab-window", `url("${windowStyle.tabImageUrl}")`);
      element.style.setProperty("--rogue-lens-tooltip-window", `url("${windowStyle.tooltipImageUrl}")`);
      element.style.setProperty("--rogue-lens-border", String(windowStyle.borderSize));
    }
    return theme;
  }

  private getElement(): HTMLDivElement {
    if (!this.element) {
      if (!stylesAdded) {
        const style = document.createElement("style");
        style.textContent = STYLES;
        document.head.append(style);
        stylesAdded = true;
      }
      this.element = createElement("div", "root");
      document.body.append(this.element);
    }
    return this.element;
  }
}

/** Tooltip drawn over the game canvas next to the pointer, or in a corner of the canvas. */
export class HoverOverlay extends GameWindow {
  private renderedKey: string | null = null;
  /** Whether the rendered window opens right of the pointer, as the game's own tooltips do. */
  private opensRightOfPointer = false;

  /** Shows the summary, rebuilding it only when the target, theme or scale changes, or after `invalidate`. */
  show(
    targetKey: string,
    buildSummary: () => OverlaySummary,
    clientX: number,
    clientY: number,
    appearance: OverlayAppearance,
  ): void {
    const { element, theme } = this.prepare(appearance);
    const renderKey = `${targetKey}|${theme}|${appearance.uiPixelSize}`;
    if (renderKey !== this.renderedKey) {
      const summary = buildSummary();
      const canvasPixelSize = appearance.uiPixelSize / CANVAS_PIXELS_PER_UI_PIXEL;
      element.dataset.kind = summary.kind;
      element.replaceChildren(
        ...renderSummary(summary, PALETTES[appearance.palette][theme], canvasPixelSize, appearance),
      );
      this.opensRightOfPointer = summary.kind === "unlocks";
      this.renderedKey = renderKey;
      // The window can only be measured while it is displayed.
      element.style.display = "block";
      keepStartNoteClearOfTab(element);
    }
    element.style.display = "block";
    if (appearance.position === "pointer") {
      positionNearPointer(element, clientX, clientY, appearance.uiPixelSize, this.opensRightOfPointer);
    } else {
      positionInCorner(element, appearance.position, appearance.gameArea, appearance.uiPixelSize);
    }
  }

  hide(): void {
    super.hide();
    this.renderedKey = null;
  }

  /** Makes the next `show` rebuild the window, after a setting that changes its content. */
  invalidate(): void {
    this.renderedKey = null;
  }
}

/** Lowers the note in the top left corner when it is long enough to reach under the title tab. */
function keepStartNoteClearOfTab(element: HTMLElement): void {
  const startNote = element.querySelector(`.${CLASS_PREFIX}-heading-start-note`);
  const tab = element.querySelector(`.${CLASS_PREFIX}-tab`);
  if (startNote && tab) {
    const reachesTab = startNote.getBoundingClientRect().right > tab.getBoundingClientRect().left;
    startNote.classList.toggle(`${CLASS_PREFIX}-under-tab`, reachesTab);
  }
}

function renderSummary(
  summary: OverlaySummary,
  toneColors: ToneColors,
  canvasPixelSize: number,
  { messages, enemySections }: OverlayAppearance,
): HTMLElement[] {
  const text: GameTextFactory = (content, tone, kind) =>
    createGameText(content, toneColors[tone], kind, canvasPixelSize);
  switch (summary.kind) {
    case "enemy":
      return [renderTab(summary.title, text), ...renderEnemyBody(summary, text, messages, enemySections)];
    case "starter":
      return [renderTab(summary.title, text), ...renderStarterBody(summary, text)];
    case "unlocks":
      // Like the game's own tooltips, the list has no title.
      return renderUnlocksBody(summary, text, messages);
  }
}

function renderTab(title: string, text: GameTextFactory): HTMLElement {
  const tab = createElement("div", "tab");
  tab.append(text(title, "text", "title"));
  return tab;
}

function renderStarterBody(summary: StarterSummary, text: GameTextFactory): HTMLElement[] {
  return [withClass(text(summary.natures.text, PROGRESS_TONES[summary.natures.state], "body"), "centered")];
}

/**
 * One line of tooltip text per unlock, green for one a starter gains and orange for one only a
 * later stage gains. The list is empty when the game grays out the owned icon for something a
 * catch cannot unlock.
 */
function renderUnlocksBody(summary: CatchUnlocksSummary, text: GameTextFactory, messages: Messages): HTMLElement[] {
  if (summary.unlocks.length === 0) {
    return [text(messages.nothingNew, "text", "tooltip")];
  }
  return summary.unlocks.map(unlock =>
    text(unlock.text, unlock.scope === "starter" ? "good" : "evolution", "tooltip"),
  );
}

function renderEnemyBody(
  summary: EnemySummary,
  text: GameTextFactory,
  messages: Messages,
  sections: EnemySections,
): HTMLElement[] {
  const nodes: HTMLElement[] = [];
  if (sections.baseStats) {
    const statsHeading = createElement("div", "heading-row");
    statsHeading.append(
      withClass(text(messages.baseStats, "heading", "heading"), "heading-title"),
      withClass(text(messages.baseStatTotal(summary.baseStatTotal), "heading", "heading"), "heading-note"),
    );
    const statRows = summary.baseStats.map(stat => ({
      stat,
      label: text(stat.label, PROGRESS_TONES[stat.ivState], "body"),
    }));
    const stats = createElement("div", "stats");
    const labelWidth = Math.max(...statRows.map(({ label }) => Number.parseFloat(label.style.width) || 0));
    stats.style.setProperty("--rogue-lens-stat-label-width", `${labelWidth}px`);
    stats.append(...statRows.map(({ stat, label }) => renderStat(stat, label, text)));
    nodes.push(statsHeading, stats);
  }

  if (sections.starterProgress && summary.starterProgress.length > 0) {
    const progressHeading = createElement("div", "heading-row");
    progressHeading.append(withClass(text(messages.starterProgress, "heading", "heading"), "heading-title"));
    const progress = createElement("div", "progress");
    progress.append(...summary.starterProgress.map(item => text(item.text, PROGRESS_TONES[item.state], "body")));
    nodes.push(progressHeading, progress);
  }
  // The rarity goes in the top left corner, beside the heading of the first section shown.
  if (summary.rarity !== null) {
    nodes[0]?.prepend(withClass(text(summary.rarity, "text", "heading"), "heading-start-note"));
  }
  return nodes;
}

function renderStat(stat: BaseStat, label: HTMLElement, text: GameTextFactory): HTMLElement {
  const cell = createElement("div", "stat");
  const bar = createElement("div", "bar");
  const fill = createElement("div", "bar-fill");
  fill.style.width = `${Math.min(stat.value / STAT_BAR_MAX, 1) * 100}%`;
  // Hue runs from red for low stats to cyan for high ones.
  fill.style.background = `hsl(${Math.min(Math.floor((stat.value * 180) / 255), 180)}, 85%, 50%)`;
  bar.append(fill);
  cell.append(
    label,
    bar,
    withClass(text(String(stat.value), "text", "body"), "stat-value"),
  );
  return cell;
}

/**
 * Draws one line of text as Phaser's text objects do: on a canvas at the game's own resolution,
 * with the game's drop shadow. The canvas is then scaled by the same factor as the game's canvas,
 * so the browser renders it the same way as the game's text.
 */
export function createGameText(
  text: string,
  colors: TextColors,
  kind: TextKind,
  canvasPixelSize: number,
): HTMLCanvasElement {
  const { fontSize, lineHeight, shadowOffset } = TEXT_KINDS[kind];
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", text);
  const context = canvas.getContext("2d");
  if (!context) {
    return canvas;
  }
  const font = `${fontSize}px emerald`;
  context.font = font;
  canvas.width = Math.ceil(context.measureText(text).width + shadowOffset);
  canvas.height = Math.ceil(fontSize + shadowOffset);
  // Resizing the canvas resets its drawing state.
  context.font = font;
  context.fillStyle = colors.fill;
  context.shadowColor = colors.shadow;
  context.shadowOffsetX = shadowOffset;
  context.shadowOffsetY = shadowOffset;
  // A line one em tall centres the font's 0.75 em ascent and 0.125 em descent, as CSS does.
  context.fillText(text, 0, fontSize * 0.8125);
  canvas.style.width = `${canvas.width * canvasPixelSize}px`;
  canvas.style.height = `${canvas.height * canvasPixelSize}px`;
  // Rows are spaced by the line height alone; the shadow below the last line overhangs it.
  canvas.style.marginBottom = `${(lineHeight - canvas.height) * canvasPixelSize}px`;
  return canvas;
}

/**
 * Places the window just below the pointer, on its left unless `opensRight` is set. Enemies stand
 * on the right of the battle field, so the left side has room for every enemy, and the overlay
 * stays put when moving between the two enemies of a double battle. The starter grid also sits
 * right of centre on its screen. The catch unlocks window opens on the right, as the game's own
 * tooltips do. Like those, the window moves to the pointer's other side or above it where it would
 * not fit.
 */
function positionNearPointer(
  element: HTMLElement,
  clientX: number,
  clientY: number,
  uiPixelSize: number,
  opensRight: boolean,
): void {
  const gap = POINTER_GAP * uiPixelSize;
  // The element's box starts at the window's frame; the tab rises above it by the top margin.
  const { width, height } = element.getBoundingClientRect();
  const tabRise = Number.parseFloat(getComputedStyle(element).marginTop) || 0;
  const leftOfPointer = clientX - gap - width;
  const rightOfPointer = clientX + gap;
  let left: number;
  if (opensRight) {
    left = rightOfPointer + width > window.innerWidth - VIEWPORT_MARGIN ? leftOfPointer : rightOfPointer;
  } else {
    left = leftOfPointer < VIEWPORT_MARGIN ? rightOfPointer : leftOfPointer;
  }
  let windowTop = clientY + gap;
  if (windowTop + height > window.innerHeight - VIEWPORT_MARGIN) {
    windowTop = clientY - gap - height;
  }
  element.style.left = `${Math.max(left, VIEWPORT_MARGIN)}px`;
  element.style.top = `${Math.max(windowTop - tabRise, VIEWPORT_MARGIN)}px`;
}

/** Places the window, its tab included, inside one corner of the game canvas. */
function positionInCorner(
  element: HTMLElement,
  corner: Exclude<TooltipPosition, "pointer">,
  gameArea: DOMRect,
  uiPixelSize: number,
): void {
  const margin = CORNER_MARGIN * uiPixelSize;
  const { width, height } = element.getBoundingClientRect();
  const tabRise = Number.parseFloat(getComputedStyle(element).marginTop) || 0;
  const left = corner === "topLeft" || corner === "bottomLeft" ? gameArea.left + margin : gameArea.right - margin - width;
  // The element's top is the top of its margin, which the tab rises into.
  const top =
    corner === "topLeft" || corner === "topRight" ? gameArea.top + margin : gameArea.bottom - margin - height - tabRise;
  element.style.left = `${Math.max(left, VIEWPORT_MARGIN)}px`;
  element.style.top = `${Math.max(top, VIEWPORT_MARGIN)}px`;
}

export function withClass<T extends HTMLElement>(element: T, classSuffix: string): T {
  element.classList.add(`${CLASS_PREFIX}-${classSuffix}`);
  return element;
}

export function createElement<TagName extends keyof HTMLElementTagNameMap>(
  tagName: TagName,
  classSuffix: string,
): HTMLElementTagNameMap[TagName] {
  const element = document.createElement(tagName);
  element.className = `${CLASS_PREFIX}-${classSuffix}`;
  return element;
}
