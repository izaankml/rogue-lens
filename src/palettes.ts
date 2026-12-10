import type { ColorPalette } from "./settings.ts";

/** The game's UI theme, or `fallback` when its window textures cannot be read. */
export type Theme = "modern" | "legacy" | "fallback";

/**
 * `evolution` marks an unlock that only a later stage of a starter's line gains, or progress that
 * the starter has completed but a later stage has not.
 */
export type TextTone = "text" | "heading" | "good" | "evolution" | "missing";

export interface TextColors {
  fill: string;
  shadow: string;
}

export type ToneColors = Record<TextTone, TextColors>;

/**
 * The game's battle text styles from `src/ui/text.ts`: `SUMMARY_GREEN` for good, `PERFECT_IV` for
 * evolution and `MESSAGE` for text.
 */
const STANDARD_MODERN: ToneColors = {
  text: { fill: "#f8f8f8", shadow: "#6b5a73" },
  heading: { fill: "#f8b050", shadow: "#c07800" },
  good: { fill: "#78c850", shadow: "#306850" },
  evolution: { fill: "#f8b050", shadow: "#c07800" },
  missing: { fill: "#f89890", shadow: "#984038" },
};

/**
 * The game's legacy body text, with darker tones than the game's, dark with a light shadow like its
 * body text, so they stay readable on the light window.
 */
const STANDARD_LEGACY: ToneColors = {
  text: { fill: "#404040", shadow: "#ded6b5" },
  heading: { fill: "#a86000", shadow: "#f0d8a8" },
  good: { fill: "#2f8030", shadow: "#c0e0b8" },
  evolution: { fill: "#a86000", shadow: "#f0d8a8" },
  missing: { fill: "#c04010", shadow: "#f8c8b0" },
};

/**
 * Blue, yellow and pink in place of green, orange and red, which differ mostly in hue and look
 * alike to people with red-green color blindness. The three also differ in lightness, so they stay
 * apart under protanopia, deuteranopia and tritanopia.
 */
const COLOR_BLIND_MODERN: ToneColors = {
  ...STANDARD_MODERN,
  good: { fill: "#58a8f8", shadow: "#285888" },
  evolution: { fill: "#f8d840", shadow: "#987800" },
  missing: { fill: "#f088b0", shadow: "#904060" },
};

const COLOR_BLIND_LEGACY: ToneColors = {
  ...STANDARD_LEGACY,
  good: { fill: "#1858c8", shadow: "#c0d8f8" },
  evolution: { fill: "#8a6a00", shadow: "#f0e0a0" },
  missing: { fill: "#d03890", shadow: "#f8c8e0" },
};

export const PALETTES: Record<ColorPalette, Record<Theme, ToneColors>> = {
  standard: { modern: STANDARD_MODERN, legacy: STANDARD_LEGACY, fallback: STANDARD_MODERN },
  colorBlind: { modern: COLOR_BLIND_MODERN, legacy: COLOR_BLIND_LEGACY, fallback: COLOR_BLIND_MODERN },
};
