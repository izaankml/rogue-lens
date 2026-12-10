/**
 * The extension API: Firefox's `browser`, or Chrome's `chrome`. Both return promises in Manifest V3,
 * and both offer the members this extension uses under the same names.
 */
export const extensionApi: typeof chrome = (globalThis as { browser?: typeof chrome }).browser ?? chrome;

/** Name of the keyboard command in the manifest that turns the extension on or off. */
export const TOGGLE_COMMAND = "toggle-extension";
