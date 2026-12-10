import { parseSettings, SETTINGS_STORAGE_KEY, type Settings } from "../settings.ts";
import { extensionApi } from "./browser-api.ts";

// Settings live in `storage.local`, which stays in this browser profile. `storage.sync` would copy
// them to the user's browser account, so it is not used.

export async function loadSettings(): Promise<Settings> {
  const stored = await extensionApi.storage.local.get(SETTINGS_STORAGE_KEY);
  return parseSettings(stored[SETTINGS_STORAGE_KEY]);
}

export async function saveSettings(settings: Settings): Promise<void> {
  await extensionApi.storage.local.set({ [SETTINGS_STORAGE_KEY]: settings });
}

/** Applies changes on top of the stored settings, and returns the result. */
export async function updateSettings(changes: Partial<Settings>): Promise<Settings> {
  const settings = { ...(await loadSettings()), ...changes };
  await saveSettings(settings);
  return settings;
}

export function onStoredSettingsChange(listener: (settings: Settings) => void): void {
  extensionApi.storage.onChanged.addListener((changes, areaName) => {
    const change = changes[SETTINGS_STORAGE_KEY];
    if (areaName === "local" && change) {
      listener(parseSettings(change.newValue));
    }
  });
}
