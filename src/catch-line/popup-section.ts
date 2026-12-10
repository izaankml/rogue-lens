// The toolbar menu's catch line section, in personal builds only: the steps to search for a catch
// line in the battle on screen, and the line loaded for the follower. What the page reports is
// checked and only ever shown as text.

import { extensionApi } from "../extension/browser-api.ts";
import type { CatchLineRecord } from "./line-file.ts";
import { parseSearchBattle, SEARCH_BATTLE_REQUEST, type SearchBattle } from "./protocol.ts";
import { buildSearchCommand, type SearchFolders } from "./search-command.ts";
import {
  loadCatchLineRecord,
  loadSearchFolders,
  onCatchLineRecordChange,
  onSearchFoldersChange,
  updateCatchLineRecord,
} from "./storage.ts";

const STYLES = `
.catch-line { margin-top: 10px; padding: 8px 10px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface); }
.catch-line h2 { margin-top: 0; }
.catch-line ol { margin: 6px 0 0; padding-left: 18px; display: grid; gap: 4px; }
.catch-line .command { display: grid; grid-template-columns: 1fr auto; gap: 2px 6px; align-items: center; margin-top: 4px; }
.catch-line code { font: 12px ui-monospace, "SF Mono", Menlo, monospace; overflow-wrap: anywhere; }
.catch-line .command .muted { grid-column: 1; }
.catch-line button { padding: 3px 8px; font-size: 12px; }
.catch-line .loaded { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 6px; }
`;

async function readSearchBattle(): Promise<SearchBattle | null> {
  const [activeTab] = await extensionApi.tabs.query({ active: true, currentWindow: true });
  if (activeTab?.id === undefined) {
    return null;
  }
  try {
    return parseSearchBattle(await extensionApi.tabs.sendMessage(activeTab.id, { type: SEARCH_BATTLE_REQUEST }));
  } catch {
    // Tabs other than the game have no bridge to answer.
    return null;
  }
}

function element<TagName extends keyof HTMLElementTagNameMap>(
  tagName: TagName,
  text = "",
  className = "",
): HTMLElementTagNameMap[TagName] {
  const created = document.createElement(tagName);
  created.textContent = text;
  if (className) {
    created.className = className;
  }
  return created;
}

function copyButton(text: string): HTMLButtonElement {
  const button = element("button", "Copy");
  button.type = "button";
  button.addEventListener("click", () => {
    void navigator.clipboard.writeText(text).then(
      () => {
        button.textContent = "Copied";
      },
      () => {
        button.textContent = "Select it";
      },
    );
  });
  return button;
}

function settingsButton(text: string): HTMLButtonElement {
  const button = element("button", text);
  button.type = "button";
  button.addEventListener("click", () => {
    void extensionApi.tabs.create({ url: extensionApi.runtime.getURL("options.html#catch-line") });
    window.close();
  });
  return button;
}

function renderSteps(battle: SearchBattle, record: CatchLineRecord, folders: SearchFolders): HTMLElement[] {
  // The page reported the line it had when the menu opened, which a Clear since then removes.
  if (battle.lineLoaded && record.line?.waveIndex === battle.waveIndex) {
    return [
      element(
        "p",
        `The loaded line is for wave ${battle.waveIndex}. Refresh the game and choose Continue to follow it from turn 1.`,
      ),
    ];
  }
  const intro = element("p", `Wave ${battle.waveIndex} is a wild double battle. To search for a catch line:`);
  const steps = element("ol");
  steps.append(element("li", `In the game, open Manage Data, choose Export Session, then Slot ${battle.saveSlot}.`));
  const searchStep = element("li", "In a terminal, run the search for the Pokémon to catch:");
  for (const enemy of battle.enemies) {
    const command = buildSearchCommand(battle, enemy, folders);
    const side = enemy.slot === 1 ? "left" : "right";
    const row = element("div", "", "command");
    row.append(
      element("code", command),
      copyButton(command),
      element("span", `${enemy.name}, on the ${side}${enemy.shiny ? ", shiny" : ""}`, "muted"),
    );
    searchStep.append(row);
  }
  const notes = [
    `It searches from the newest session export in ${folders.exportsFolder}, and stops if that export is from `
      + `another wave.`,
    ...(battle.gameVersion ? [`The PokeRogue checkout must be on game version ${battle.gameVersion}.`] : []),
  ];
  const notesParagraph = element("p", `${notes.join(" ")} `, "muted");
  notesParagraph.append(settingsButton("Change folders"));
  searchStep.append(notesParagraph);
  const loadStep = element("li", `Load battle-search.line.json from ${folders.toolsFolder} on the settings page. `);
  loadStep.append(settingsButton("Load line"));
  steps.append(searchStep, loadStep);
  return [intro, steps];
}

function renderLoadedLine(record: CatchLineRecord): HTMLElement[] {
  const { line } = record;
  if (!line) {
    return [];
  }
  const row = element("div", "", "loaded");
  const turns = line.turns.length === 1 ? "1 turn" : `${line.turns.length} turns`;
  const clearButton = element("button", "Clear");
  clearButton.type = "button";
  clearButton.addEventListener("click", () => {
    void updateCatchLineRecord({ line: null, fileName: null });
  });
  row.append(element("span", `Loaded: wave ${line.waveIndex}, ${turns}`, "muted"), clearButton);
  return [row];
}

/** Adds the section before `before`. */
export async function addCatchLineSection(before: HTMLElement): Promise<void> {
  const style = document.createElement("style");
  style.textContent = STYLES;
  document.head.append(style);
  const section = element("section", "", "catch-line");
  section.setAttribute("aria-label", "Catch line");
  before.before(section);

  const [battle, initialRecord, initialFolders] = await Promise.all([
    readSearchBattle(),
    loadCatchLineRecord(),
    loadSearchFolders(),
  ]);
  let record = initialRecord;
  let folders = initialFolders;
  const render = (): void => {
    const steps = battle
      ? renderSteps(battle, record, folders)
      : [element("p", "In a wild double battle, this lists the steps to search for a catch line.", "muted")];
    section.replaceChildren(element("h2", "Catch line"), ...steps, ...renderLoadedLine(record));
  };
  render();
  onCatchLineRecordChange(changedRecord => {
    record = changedRecord;
    render();
  });
  onSearchFoldersChange(changedFolders => {
    folders = changedFolders;
    render();
  });
}
