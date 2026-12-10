// Background script: handles the keyboard shortcut and marks the toolbar button while the
// extension is turned off.

import type { Settings } from "../settings.ts";
import { extensionApi, TOGGLE_COMMAND } from "./browser-api.ts";
import { loadSettings, onStoredSettingsChange, updateSettings } from "./settings-storage.ts";

const OFF_BADGE_COLOR = "#5b6577";

function showEnabledState({ enabled }: Settings): void {
  void extensionApi.action.setBadgeText({ text: enabled ? "" : "off" });
  void extensionApi.action.setBadgeBackgroundColor({ color: OFF_BADGE_COLOR });
}

async function toggleEnabled(): Promise<void> {
  const { enabled } = await loadSettings();
  await updateSettings({ enabled: !enabled });
}

extensionApi.commands.onCommand.addListener(command => {
  if (command === TOGGLE_COMMAND) {
    void toggleEnabled();
  }
});
onStoredSettingsChange(showEnabledState);
// The badge does not survive a browser restart.
extensionApi.runtime.onStartup.addListener(() => void loadSettings().then(showEnabledState));
extensionApi.runtime.onInstalled.addListener(() => void loadSettings().then(showEnabledState));
