import { extensionApi } from "../extension/browser-api.ts";
import { CATCH_LINE_STORAGE_KEY, type CatchLineRecord, parseCatchLineRecord } from "./line-file.ts";
import { parseSearchFolders, SEARCH_FOLDERS_STORAGE_KEY, type SearchFolders } from "./search-command.ts";

// The loaded line stays in `storage.local`, in this browser profile only, so it outlasts the
// refreshes that restart a wave.

export async function loadCatchLineRecord(): Promise<CatchLineRecord> {
  const stored = await extensionApi.storage.local.get(CATCH_LINE_STORAGE_KEY);
  return parseCatchLineRecord(stored[CATCH_LINE_STORAGE_KEY]);
}

/** Applies changes on top of the stored record. */
export async function updateCatchLineRecord(changes: Partial<CatchLineRecord>): Promise<void> {
  const record = { ...(await loadCatchLineRecord()), ...changes };
  await extensionApi.storage.local.set({ [CATCH_LINE_STORAGE_KEY]: record });
}

export function onCatchLineRecordChange(listener: (record: CatchLineRecord) => void): void {
  extensionApi.storage.onChanged.addListener((changes, areaName) => {
    const change = changes[CATCH_LINE_STORAGE_KEY];
    if (areaName === "local" && change) {
      listener(parseCatchLineRecord(change.newValue));
    }
  });
}

export async function loadSearchFolders(): Promise<SearchFolders> {
  const stored = await extensionApi.storage.local.get(SEARCH_FOLDERS_STORAGE_KEY);
  return parseSearchFolders(stored[SEARCH_FOLDERS_STORAGE_KEY]);
}

export async function updateSearchFolders(changes: Partial<SearchFolders>): Promise<void> {
  const folders = parseSearchFolders({ ...(await loadSearchFolders()), ...changes });
  await extensionApi.storage.local.set({ [SEARCH_FOLDERS_STORAGE_KEY]: folders });
}

export function onSearchFoldersChange(listener: (folders: SearchFolders) => void): void {
  extensionApi.storage.onChanged.addListener((changes, areaName) => {
    const change = changes[SEARCH_FOLDERS_STORAGE_KEY];
    if (areaName === "local" && change) {
      listener(parseSearchFolders(change.newValue));
    }
  });
}
