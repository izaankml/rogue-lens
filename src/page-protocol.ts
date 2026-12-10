// How the page script and the bridge content script exchange data. The page script runs in the
// page's own JavaScript context, where extension APIs are unavailable, so the bridge hands it the
// settings through an attribute on the root element. Everything exchanged here is visible to the
// page, so it holds only settings and status, never anything from the extension's storage beyond them.

/** `dataset` key on `<html>` that holds the settings as JSON, written by the bridge. */
export const SETTINGS_DATASET_KEY = "rogueLensSettings";

/** Event the bridge dispatches on `window` after it updates the settings attribute. */
export const SETTINGS_EVENT = "rogue-lens-settings";

/** `dataset` keys on `<html>` that the page script writes and the bridge reads for the popup. */
export const STATUS_DATASET_KEYS = {
  state: "rogueLensState",
  gameVersion: "rogueLensGameVersion",
  language: "rogueLensLanguage",
  lastError: "rogueLensLastError",
} as const;

export type PageState = "waiting" | "attached";

/** What the bridge reports to the popup about its tab. */
export interface PageStatus {
  state: PageState;
  gameVersion: string | null;
  /** The language the extension's own text uses. */
  language: string | null;
  lastError: string | null;
}

/** Type of the message the popup sends to the bridge in the active tab. */
export const STATUS_REQUEST = "rogue-lens-status-request";

export const LOG_PREFIX = "[rogue-lens]";
