// Colors the text of what to choose in the game's own menus, as the Meltan route colors a biome.

import type { BbCodeTextView, ColorableTextView } from "../game-types.ts";
import type { TextColors } from "../palettes.ts";

/** A text to color, or one line of a text that holds an option a line. */
export type TextHighlight =
  | { kind: "text"; text: ColorableTextView }
  | { kind: "line"; text: BbCodeTextView; line: number };

/**
 * The game's `ME_OPTION_SPECIAL` colors, which the Meltan route gives a biome: green in the
 * modern theme and gold in the legacy one.
 */
export const SPECIAL_OPTION_COLORS: Readonly<Record<"modern" | "legacy", TextColors>> = {
  modern: { fill: "#78c850", shadow: "#306850" },
  legacy: { fill: "#f8b050", shadow: "#c07800" },
};

const COLOR_TAG = /\[\/?(?:color|shadow)(?:=[^\]]*)?\]/g;

interface ColoredText {
  kind: "text";
  text: ColorableTextView;
  colors: TextColors;
  /** The colors to give back. */
  original: TextColors;
}

interface ColoredLine {
  kind: "line";
  text: BbCodeTextView;
  line: number;
  colors: TextColors;
  /** The text as colored, and as it was before, to give back. */
  colored: string;
  original: string;
}

type ColoredEntry = ColoredText | ColoredLine;

/** Keeps the chosen texts colored, and gives every other text back its own colors. */
export class TextHighlighter {
  private readonly colored = new Map<object, ColoredEntry>();

  show(targets: readonly TextHighlight[], colors: TextColors): void {
    const targetTexts = new Set<object>(targets.map(target => target.text));
    for (const [text, entry] of this.colored) {
      if (!targetTexts.has(text)) {
        restore(entry);
        this.colored.delete(text);
      }
    }
    for (const target of targets) {
      const previous = this.colored.get(target.text);
      const entry = target.kind === "text"
        ? colorText(target.text, colors, previous)
        : colorLine(target.text, target.line, colors, previous);
      this.colored.set(target.text, entry);
    }
  }

  clear(): void {
    for (const entry of this.colored.values()) {
      restore(entry);
    }
    this.colored.clear();
  }
}

function hasColors(style: ColorableTextView["style"], colors: TextColors): boolean {
  return style.color === colors.fill && style.shadowColor === colors.shadow;
}

function colorText(text: ColorableTextView, colors: TextColors, previous: ColoredEntry | undefined): ColoredText {
  const { style } = text;
  // Colors the game set since this text was colored are the ones to give back.
  const original = previous?.kind === "text" && hasColors(style, previous.colors)
    ? previous.original
    : { fill: style.color, shadow: style.shadowColor };
  if (!hasColors(style, colors)) {
    text.setColor(colors.fill);
    text.setShadowColor(colors.shadow);
  }
  return { kind: "text", text, colors, original };
}

function colorLine(
  text: BbCodeTextView,
  line: number,
  colors: TextColors,
  previous: ColoredEntry | undefined,
): ColoredLine {
  const stillColored = previous?.kind === "line" && text.text === previous.colored;
  if (stillColored && previous.line === line && previous.colors === colors) {
    return previous;
  }
  const original = stillColored ? previous.original : text.text;
  const lines = original.split("\n");
  const label = lines[line];
  if (label !== undefined) {
    // The tags the game's option menus write around a colored option.
    lines[line] = `[color=${colors.fill}][shadow=${colors.shadow}]${label.replace(COLOR_TAG, "")}[/color][/shadow]`;
  }
  const colored = lines.join("\n");
  text.setText(colored);
  return { kind: "line", text, line, colors, colored, original };
}

/** Gives a text back its own colors, unless the game has destroyed or recolored it since. */
function restore(entry: ColoredEntry): void {
  if (!entry.text.scene) {
    return;
  }
  if (entry.kind === "text") {
    if (hasColors(entry.text.style, entry.colors)) {
      entry.text.setColor(entry.original.fill);
      entry.text.setShadowColor(entry.original.shadow);
    }
  } else if (entry.text.text === entry.colored) {
    entry.text.setText(entry.original);
  }
}
