// The user's settings, shared by the page script, the bridge, the background script and the
// extension's own pages. Every setting is a choice from a fixed list, so stored values that are
// not on the list fall back to the default.

export type ColorPalette = "standard" | "colorBlind";
/** `game` follows the game's language where the extension has a translation, otherwise English. */
export type OverlayLanguage = "game" | "en";
export type TooltipPosition = "pointer" | "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
export type HoldKey = "none" | "Control" | "Alt";

export interface Settings {
  /** Turns every feature on or off at once. The keyboard shortcut toggles it. */
  enabled: boolean;
  enemyTooltip: boolean;
  enemyBaseStats: boolean;
  enemyStarterProgress: boolean;
  /** Grays out the owned icon for a new nature or IV, beyond the game's own unlocks. */
  catchUnlockTint: boolean;
  /** Lists what a catch would unlock when hovering a grayed-out owned icon. */
  catchUnlockList: boolean;
  /** Colors a new nature or shiny in the window shown after a catch by whether the starter gains it. */
  catchNatureColor: boolean;
  mintLabels: boolean;
  meltanRoute: boolean;
  /** Also highlights biomes whose simulated value is within the tie tolerance of the best. */
  meltanRouteNearBest: boolean;
  starterNatures: boolean;
  palette: ColorPalette;
  language: OverlayLanguage;
  tooltipPosition: TooltipPosition;
  /** Multiplies the tooltip's size, which otherwise matches the game's UI scale. */
  tooltipScale: number;
  hoverDelayMs: number;
  /** A key that must be held for tooltips to show, or `none`. */
  holdKey: HoldKey;
  showGuideLinks: boolean;
  debugLogging: boolean;
}

export const DEFAULT_SETTINGS: Readonly<Settings> = {
  enabled: true,
  enemyTooltip: true,
  enemyBaseStats: true,
  enemyStarterProgress: true,
  catchUnlockTint: true,
  catchUnlockList: true,
  catchNatureColor: true,
  mintLabels: true,
  meltanRoute: true,
  meltanRouteNearBest: true,
  starterNatures: true,
  palette: "standard",
  language: "game",
  tooltipPosition: "pointer",
  tooltipScale: 1,
  hoverDelayMs: 0,
  holdKey: "none",
  showGuideLinks: true,
  debugLogging: false,
};

const BOOLEAN_CHOICES = [true, false] as const;

/** The values each setting accepts. */
export const SETTING_CHOICES: { readonly [Key in keyof Settings]: readonly Settings[Key][] } = {
  enabled: BOOLEAN_CHOICES,
  enemyTooltip: BOOLEAN_CHOICES,
  enemyBaseStats: BOOLEAN_CHOICES,
  enemyStarterProgress: BOOLEAN_CHOICES,
  catchUnlockTint: BOOLEAN_CHOICES,
  catchUnlockList: BOOLEAN_CHOICES,
  catchNatureColor: BOOLEAN_CHOICES,
  mintLabels: BOOLEAN_CHOICES,
  meltanRoute: BOOLEAN_CHOICES,
  meltanRouteNearBest: BOOLEAN_CHOICES,
  starterNatures: BOOLEAN_CHOICES,
  palette: ["standard", "colorBlind"],
  language: ["game", "en"],
  tooltipPosition: ["pointer", "topLeft", "topRight", "bottomLeft", "bottomRight"],
  tooltipScale: [0.75, 1, 1.25, 1.5],
  hoverDelayMs: [0, 150, 300, 500, 1000],
  holdKey: ["none", "Control", "Alt"],
  showGuideLinks: BOOLEAN_CHOICES,
  debugLogging: BOOLEAN_CHOICES,
};

export const SETTING_KEYS = Object.keys(SETTING_CHOICES) as (keyof Settings)[];

/** The key in `storage.local` that holds the settings object. */
export const SETTINGS_STORAGE_KEY = "settings";

/** Reads stored settings, keeping only values each setting accepts. */
export function parseSettings(stored: unknown): Settings {
  const storedValues: Partial<Record<string, unknown>> =
    typeof stored === "object" && stored !== null ? (stored as Record<string, unknown>) : {};
  const settings: Settings = { ...DEFAULT_SETTINGS };
  for (const key of SETTING_KEYS) {
    const value = storedValues[key];
    if ((SETTING_CHOICES[key] as readonly unknown[]).includes(value)) {
      (settings as Record<keyof Settings, unknown>)[key] = value;
    }
  }
  return settings;
}

/** The settings that differ from the defaults, for diagnostics. */
export function describeChangedSettings(settings: Settings): string {
  const changed = SETTING_KEYS.filter(key => settings[key] !== DEFAULT_SETTINGS[key]).map(
    key => `${key}=${String(settings[key])}`,
  );
  return changed.length > 0 ? changed.join(", ") : "defaults";
}
