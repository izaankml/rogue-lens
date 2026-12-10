// The settings page's catch line section, in personal builds only: loads a line written by the
// battle search for the follower, clears it, places its panel, and sets the folders in the
// toolbar menu's search command.

import { type CatchLineRecord, PANEL_POSITIONS, type PanelPosition, parseCatchLine } from "./line-file.ts";
import { DEFAULT_SEARCH_FOLDERS, type SearchFolders } from "./search-command.ts";
import {
  loadCatchLineRecord,
  loadSearchFolders,
  onCatchLineRecordChange,
  onSearchFoldersChange,
  updateCatchLineRecord,
  updateSearchFolders,
} from "./storage.ts";

const STYLES = `
#catch-line input[type="text"] {
  width: 22em;
  font: 12px ui-monospace, "SF Mono", Menlo, monospace;
  padding: 4px 6px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--bg);
  color: inherit;
}
`;

const FOLDER_LABELS: Record<keyof SearchFolders, string> = {
  toolsFolder: "pokerogue-endless-tools folder",
  exportsFolder: "Folder session exports download to",
};

/** A text field for one of the search command's folders, saved when it changes. */
function folderField(key: keyof SearchFolders): { label: HTMLLabelElement; input: HTMLInputElement } {
  const label = document.createElement("label");
  label.className = "choice";
  const text = document.createElement("span");
  text.textContent = FOLDER_LABELS[key];
  const input = document.createElement("input");
  input.type = "text";
  input.spellcheck = false;
  input.placeholder = DEFAULT_SEARCH_FOLDERS[key];
  input.addEventListener("change", () => {
    void updateSearchFolders({ [key]: input.value });
  });
  label.append(text, input);
  return { label, input };
}

const POSITION_LABELS: Record<PanelPosition, string> = {
  topLeft: "Top left of the game",
  topCenter: "Top center of the game",
  topRight: "Top right of the game",
};

/** The anchor the toolbar menu opens the settings page at. */
const SECTION_ID = "catch-line";

function describeRecord(record: CatchLineRecord): string {
  const { line } = record;
  if (!line) {
    return "No line loaded.";
  }
  const turns = line.turns.length === 1 ? "1 turn" : `${line.turns.length} turns`;
  return `Loaded ${record.fileName ?? "a line"}: wave ${line.waveIndex}, ${turns}, found on game ${line.gameVersion}.`;
}

/** Adds the section before `before`. */
export async function addCatchLineSection(before: HTMLElement): Promise<void> {
  const section = document.createElement("fieldset");
  section.id = SECTION_ID;
  const legend = document.createElement("legend");
  legend.textContent = "Catch line (your own build only)";
  const about = document.createElement("p");
  about.className = "muted";
  about.textContent =
    "Follows a line from the battle search in pokerogue-endless-tools. On the line's wave, a panel shows each "
    + "turn's commands, the game's menus outline what to choose, and each turn's HP is checked against the line.";

  const fileLabel = document.createElement("label");
  fileLabel.className = "choice";
  const fileText = document.createElement("span");
  fileText.textContent = "Line file (battle-search.line.json)";
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = ".json,application/json";
  fileLabel.append(fileText, fileInput);

  const status = document.createElement("p");
  status.className = "muted";
  status.setAttribute("role", "status");

  const clearButton = document.createElement("button");
  clearButton.type = "button";
  clearButton.textContent = "Clear the line";

  const positionLabel = document.createElement("label");
  positionLabel.className = "choice";
  const positionText = document.createElement("span");
  positionText.textContent = "Panel position";
  const positionSelect = document.createElement("select");
  positionSelect.append(...PANEL_POSITIONS.map(position => new Option(POSITION_LABELS[position], position)));
  positionLabel.append(positionText, positionSelect);

  const actions = document.createElement("div");
  actions.className = "actions";
  actions.append(clearButton, status);

  const searchAbout = document.createElement("p");
  searchAbout.className = "muted";
  searchAbout.textContent =
    "In a wild double battle, the toolbar menu gives a command that runs the search from these folders. "
    + "A folder may start with ~ for your home folder.";
  const toolsField = folderField("toolsFolder");
  const exportsField = folderField("exportsFolder");

  const style = document.createElement("style");
  style.textContent = STYLES;
  document.head.append(style);
  section.append(
    legend,
    about,
    fileLabel,
    positionLabel,
    actions,
    searchAbout,
    toolsField.label,
    exportsField.label,
  );
  before.before(section);

  const showRecord = (record: CatchLineRecord): void => {
    status.textContent = describeRecord(record);
    positionSelect.value = record.panelPosition;
    clearButton.disabled = record.line === null;
  };
  const showFolders = (folders: SearchFolders): void => {
    toolsField.input.value = folders.toolsFolder;
    exportsField.input.value = folders.exportsFolder;
  };
  const [initialRecord, initialFolders] = await Promise.all([loadCatchLineRecord(), loadSearchFolders()]);
  showRecord(initialRecord);
  showFolders(initialFolders);
  onCatchLineRecordChange(showRecord);
  onSearchFoldersChange(showFolders);
  if (location.hash === `#${SECTION_ID}`) {
    section.scrollIntoView();
  }

  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (!file) {
      return;
    }
    void file.text().then(contents => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(contents);
      } catch {
        status.textContent = `${file.name} is not JSON.`;
        return;
      }
      const line = parseCatchLine(parsed);
      if (typeof line === "string") {
        status.textContent = line;
        return;
      }
      void updateCatchLineRecord({ line, fileName: file.name });
    });
    fileInput.value = "";
  });
  clearButton.addEventListener("click", () => {
    void updateCatchLineRecord({ line: null, fileName: null });
  });
  positionSelect.addEventListener("change", () => {
    const position = PANEL_POSITIONS.find(choice => choice === positionSelect.value);
    if (position) {
      void updateCatchLineRecord({ panelPosition: position });
    }
  });
}
