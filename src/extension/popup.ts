// The toolbar popup: the active tab's status, the on/off switch, diagnostics and the guide links.

import { addCatchLineSection } from "../catch-line/popup-section.ts";
import { type PageStatus, STATUS_REQUEST } from "../page-protocol.ts";
import { describeChangedSettings, type Settings } from "../settings.ts";
import { extensionApi } from "./browser-api.ts";
import { describeBrowser } from "./describe-browser.ts";
import { type GuideLink, groupGuideLinks, PUBLIC_GUIDE_LINKS } from "./guide-links.ts";
import { loadSettings, onStoredSettingsChange, updateSettings } from "./settings-storage.ts";

/** Links from the gitignored personal links file, which only personal builds include. */
declare const PERSONAL_GUIDE_LINKS: readonly GuideLink[];

const extensionVersion = extensionApi.runtime.getManifest().version;

function getElement<ElementType extends HTMLElement>(id: string): ElementType {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`The popup has no #${id} element`);
  }
  return element as ElementType;
}

/** Asks the bridge in the active tab for the page script's status; `null` when the tab is not the game. */
async function readActiveTabStatus(): Promise<PageStatus | null> {
  const [activeTab] = await extensionApi.tabs.query({ active: true, currentWindow: true });
  if (activeTab?.id === undefined) {
    return null;
  }
  try {
    const response: unknown = await extensionApi.tabs.sendMessage(activeTab.id, { type: STATUS_REQUEST });
    return isPageStatus(response) ? response : null;
  } catch {
    // Tabs other than the game have no bridge to answer.
    return null;
  }
}

function isPageStatus(value: unknown): value is PageStatus {
  return typeof value === "object" && value !== null && "state" in value;
}

function showStatus(pageStatus: PageStatus | null, settings: Settings): void {
  const status = getElement("status");
  const statusText = getElement("status-text");
  const statusDetail = getElement("status-detail");
  let detail: string | null = null;
  if (!pageStatus) {
    status.dataset.tone = "neutral";
    statusText.textContent = "This tab is not PokeRogue. Open pokerogue.net to use the extension.";
  } else if (pageStatus.state === "waiting") {
    status.dataset.tone = "warning";
    statusText.textContent = "Waiting for the game to start.";
    detail =
      "If the game is already showing, reload the tab. If it still does not attach, a game update may need a new version of the extension.";
  } else {
    status.dataset.tone = settings.enabled ? "good" : "neutral";
    const gameVersion = pageStatus.gameVersion ? ` ${pageStatus.gameVersion}` : "";
    statusText.textContent = settings.enabled
      ? `Working in PokeRogue${gameVersion}.`
      : `Turned off in PokeRogue${gameVersion}.`;
    if (pageStatus.lastError) {
      status.dataset.tone = "warning";
      detail = `Last error: ${pageStatus.lastError}`;
    }
  }
  statusDetail.textContent = detail ?? "";
  statusDetail.hidden = detail === null;
}

/** Everything a bug report needs, and nothing from the save: versions, settings and the last error. */
function buildDiagnostics(pageStatus: PageStatus | null, settings: Settings): string {
  const gameState = pageStatus
    ? [
        pageStatus.state,
        pageStatus.gameVersion && `version ${pageStatus.gameVersion}`,
        pageStatus.language && `text language ${pageStatus.language}`,
      ]
        .filter(Boolean)
        .join(", ")
    : "not open in this tab";
  return [
    `Rogue Lens ${extensionVersion}`,
    `Browser: ${describeBrowser(navigator.userAgent)}`,
    `Game: ${gameState}`,
    `Settings: ${describeChangedSettings(settings)}`,
    `Last error: ${pageStatus?.lastError ?? "none"}`,
  ].join("\n");
}

async function copyDiagnostics(): Promise<void> {
  const [pageStatus, settings] = await Promise.all([readActiveTabStatus(), loadSettings()]);
  const diagnostics = buildDiagnostics(pageStatus, settings);
  const diagnosticsBox = getElement<HTMLTextAreaElement>("diagnostics");
  const note = getElement("diagnostics-note");
  // The text stays visible, so the user sees exactly what they would share.
  diagnosticsBox.value = diagnostics;
  getElement("diagnostics-panel").hidden = false;
  try {
    await navigator.clipboard.writeText(diagnostics);
    note.textContent = "Copied. Paste it into a bug report on GitHub.";
  } catch {
    diagnosticsBox.select();
    note.textContent = "Select the text below and copy it into a bug report on GitHub.";
  }
}

function renderGuides(links: readonly GuideLink[]): void {
  const container = getElement("guides");
  container.replaceChildren();
  for (const [sectionName, sectionLinks] of groupGuideLinks(links)) {
    const heading = document.createElement("h2");
    heading.textContent = sectionName;
    const list = document.createElement("ul");
    for (const link of sectionLinks) {
      const anchor = document.createElement("a");
      anchor.href = link.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      const title = document.createElement("b");
      title.textContent = link.title;
      const description = document.createElement("span");
      description.textContent = link.description;
      anchor.append(title, description);
      const item = document.createElement("li");
      item.append(anchor);
      list.append(item);
    }
    container.append(heading, list);
  }
}

async function initializePopup(): Promise<void> {
  getElement("version").textContent = `v${extensionVersion}`;
  const enabledToggle = getElement<HTMLInputElement>("enabled");
  let [pageStatus, settings] = await Promise.all([readActiveTabStatus(), loadSettings()]);

  const render = (): void => {
    enabledToggle.checked = settings.enabled;
    showStatus(pageStatus, settings);
    renderGuides(settings.showGuideLinks ? [...PERSONAL_GUIDE_LINKS, ...PUBLIC_GUIDE_LINKS] : []);
  };
  render();

  enabledToggle.addEventListener("change", () => {
    void updateSettings({ enabled: enabledToggle.checked });
  });
  onStoredSettingsChange(changedSettings => {
    settings = changedSettings;
    render();
  });
  getElement("open-settings").addEventListener("click", () => {
    void extensionApi.runtime.openOptionsPage();
    window.close();
  });
  getElement("copy-diagnostics").addEventListener("click", () => {
    void copyDiagnostics();
  });
  // Releases leave out blocks with this label.
  personalBuild: {
    void addCatchLineSection(getElement("guides"));
  }
  // The page script reports an error as it happens, so the status is read again while the popup is open.
  window.setInterval(async () => {
    pageStatus = await readActiveTabStatus();
    showStatus(pageStatus, settings);
  }, 2000);
}

void initializePopup();
