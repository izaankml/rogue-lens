// Content script in the extension's isolated world on the game's pages. It hands the settings to
// the page script and answers the popup's status request. The page can set the same attributes
// and dispatch the same event, so nothing here acts on what the page writes: status attributes are
// only read out as text for the popup.

import {
  LOG_PREFIX,
  type PageState,
  type PageStatus,
  SETTINGS_DATASET_KEY,
  SETTINGS_EVENT,
  STATUS_DATASET_KEYS,
  STATUS_REQUEST,
} from "../page-protocol.ts";
import { startCatchLineBridge } from "../catch-line/bridge-side.ts";
import type { Settings } from "../settings.ts";
import { extensionApi } from "./browser-api.ts";
import { loadSettings, onStoredSettingsChange } from "./settings-storage.ts";

function publishSettings(settings: Settings): void {
  document.documentElement.dataset[SETTINGS_DATASET_KEY] = JSON.stringify(settings);
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}

function readPageStatus(): PageStatus {
  const { dataset } = document.documentElement;
  const state: PageState = dataset[STATUS_DATASET_KEYS.state] === "attached" ? "attached" : "waiting";
  return {
    state,
    gameVersion: dataset[STATUS_DATASET_KEYS.gameVersion] ?? null,
    language: dataset[STATUS_DATASET_KEYS.language] ?? null,
    lastError: dataset[STATUS_DATASET_KEYS.lastError] ?? null,
  };
}

loadSettings().then(publishSettings, (error: unknown) => console.error(LOG_PREFIX, error));
onStoredSettingsChange(publishSettings);
// Releases leave out blocks with this label.
personalBuild: {
  startCatchLineBridge();
}

extensionApi.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
  if (typeof message === "object" && message !== null && "type" in message && message.type === STATUS_REQUEST) {
    sendResponse(readPageStatus());
  }
  return false;
});
