import { SETTINGS_DATASET_KEY, SETTINGS_EVENT } from "./page-protocol.ts";
import { DEFAULT_SETTINGS, parseSettings, type Settings } from "./settings.ts";

type SettingsListener = (settings: Settings) => void;

let currentSettings: Settings = { ...DEFAULT_SETTINGS };
const listeners: SettingsListener[] = [];

/** The latest settings from the bridge, or the defaults until they arrive. */
export function getSettings(): Settings {
  return currentSettings;
}

export function onSettingsChange(listener: SettingsListener): void {
  listeners.push(listener);
}

/** Reads the settings the bridge publishes, now and each time they change. */
export function watchSettings(): void {
  readPublishedSettings();
  window.addEventListener(SETTINGS_EVENT, readPublishedSettings);
}

function readPublishedSettings(): void {
  const settingsJson = document.documentElement?.dataset[SETTINGS_DATASET_KEY];
  if (settingsJson === undefined) {
    return;
  }
  let storedSettings: unknown;
  try {
    storedSettings = JSON.parse(settingsJson);
  } catch {
    return;
  }
  currentSettings = parseSettings(storedSettings);
  for (const listener of listeners) {
    listener(currentSettings);
  }
}
