// The bridge's part of the catch line follower: it hands the stored line to the page script, and
// answers the toolbar menu with the battle the page script describes, as text for it to check.

import { extensionApi } from "../extension/browser-api.ts";
import { LOG_PREFIX } from "../page-protocol.ts";
import type { CatchLineRecord } from "./line-file.ts";
import { CATCH_LINE_DATASET_KEY, CATCH_LINE_EVENT, SEARCH_BATTLE_DATASET_KEY, SEARCH_BATTLE_REQUEST } from "./protocol.ts";
import { loadCatchLineRecord, onCatchLineRecordChange } from "./storage.ts";

function publishCatchLine(record: CatchLineRecord): void {
  document.documentElement.dataset[CATCH_LINE_DATASET_KEY] = JSON.stringify(record);
  window.dispatchEvent(new Event(CATCH_LINE_EVENT));
}

export function startCatchLineBridge(): void {
  loadCatchLineRecord().then(publishCatchLine, (error: unknown) => console.error(LOG_PREFIX, error));
  onCatchLineRecordChange(publishCatchLine);
  extensionApi.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
    if (typeof message === "object" && message !== null && "type" in message && message.type === SEARCH_BATTLE_REQUEST) {
      sendResponse(document.documentElement.dataset[SEARCH_BATTLE_DATASET_KEY] ?? null);
    }
    return false;
  });
}
