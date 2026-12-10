import { getSettings } from "./page-settings.ts";
import { LOG_PREFIX, type PageState, STATUS_DATASET_KEYS } from "./page-protocol.ts";

/** Keeps a long error message from filling the popup. */
const MAX_ERROR_MESSAGE_LENGTH = 300;

const loggedErrorMessages = new Set<string>();

export function reportState(state: PageState): void {
  writeStatus(STATUS_DATASET_KEYS.state, state);
}

export function reportGameVersion(gameVersion: string): void {
  writeStatus(STATUS_DATASET_KEYS.gameVersion, gameVersion);
}

export function reportLanguage(language: string): void {
  writeStatus(STATUS_DATASET_KEYS.language, language);
}

/** Logs each distinct error once, and keeps the latest one for the popup's diagnostics. */
export function reportError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  writeStatus(STATUS_DATASET_KEYS.lastError, message.slice(0, MAX_ERROR_MESSAGE_LENGTH));
  if (!loggedErrorMessages.has(message)) {
    loggedErrorMessages.add(message);
    console.error(LOG_PREFIX, error);
  }
}

/** Logs details for a bug report while the debug logging setting is on. */
export function debugLog(...details: unknown[]): void {
  if (getSettings().debugLogging) {
    console.info(LOG_PREFIX, ...details);
  }
}

function writeStatus(datasetKey: string, value: string): void {
  const rootElement = document.documentElement;
  if (rootElement) {
    rootElement.dataset[datasetKey] = value;
  }
}
