// The settings page. Each form control is named after the setting it edits, and each list's
// options come from `SETTING_CHOICES`, so the page offers exactly the values the settings accept.

import { addCatchLineSection } from "../catch-line/options-section.ts";
import { DEFAULT_SETTINGS, SETTING_CHOICES, SETTING_KEYS, type Settings } from "../settings.ts";
import { extensionApi, TOGGLE_COMMAND } from "./browser-api.ts";
import { loadSettings, onStoredSettingsChange, saveSettings, updateSettings } from "./settings-storage.ts";

type SettingControl = HTMLInputElement | HTMLSelectElement;

const CHOICE_LABELS: Partial<Record<string, string>> = {
  "language:game": "Follow the game",
  "language:en": "English",
  "palette:standard": "Standard: green, orange and red",
  "palette:colorBlind": "Color-blind friendly: blue, yellow and pink",
  "tooltipPosition:pointer": "Next to the pointer",
  "tooltipPosition:topLeft": "Top left of the game",
  "tooltipPosition:topRight": "Top right of the game",
  "tooltipPosition:bottomLeft": "Bottom left of the game",
  "tooltipPosition:bottomRight": "Bottom right of the game",
  "holdKey:none": "No, always show",
  "holdKey:Control": "Ctrl",
  "holdKey:Alt": "Alt (Option on Mac)",
};

function describeChoice(key: keyof Settings, choice: unknown): string {
  if (key === "tooltipScale" && typeof choice === "number") {
    return choice === 1 ? "100%, the game's size" : `${choice * 100}%`;
  }
  if (key === "hoverDelayMs" && typeof choice === "number") {
    return choice === 0 ? "None" : `${choice} ms`;
  }
  return CHOICE_LABELS[`${key}:${String(choice)}`] ?? String(choice);
}

function isSettingKey(name: string): name is keyof Settings {
  return (SETTING_KEYS as string[]).includes(name);
}

function findControls(form: HTMLFormElement): Map<keyof Settings, SettingControl> {
  const controls = new Map<keyof Settings, SettingControl>();
  for (const control of form.querySelectorAll<SettingControl>("input[name], select[name]")) {
    if (isSettingKey(control.name)) {
      controls.set(control.name, control);
    }
  }
  return controls;
}

function fillChoices(controls: Map<keyof Settings, SettingControl>): void {
  for (const [key, control] of controls) {
    if (!(control instanceof HTMLSelectElement)) {
      continue;
    }
    control.replaceChildren(
      ...SETTING_CHOICES[key].map(choice => new Option(describeChoice(key, choice), String(choice))),
    );
  }
}

function showSettings(controls: Map<keyof Settings, SettingControl>, settings: Settings): void {
  for (const [key, control] of controls) {
    if (control instanceof HTMLInputElement) {
      control.checked = settings[key] === true;
    } else {
      control.value = String(settings[key]);
    }
    // A nested option is disabled while the option it refines is off.
    const requiredKey = control.dataset.requires;
    control.disabled = requiredKey !== undefined && isSettingKey(requiredKey) && settings[requiredKey] !== true;
  }
}

/** The setting value a control holds, as one of the setting's accepted choices. */
function readControlValue(key: keyof Settings, control: SettingControl): Settings[keyof Settings] | undefined {
  if (control instanceof HTMLInputElement) {
    return control.checked;
  }
  return SETTING_CHOICES[key].find(choice => String(choice) === control.value);
}

async function showShortcut(): Promise<void> {
  const commands = await extensionApi.commands.getAll();
  const shortcut = commands.find(command => command.name === TOGGLE_COMMAND)?.shortcut;
  const shortcutElement = document.getElementById("shortcut");
  if (shortcutElement) {
    shortcutElement.textContent = shortcut || "not set";
  }
}

async function initializeOptions(): Promise<void> {
  const form = document.getElementById("settings");
  if (!(form instanceof HTMLFormElement)) {
    throw new Error("The settings page has no form");
  }
  const versionElement = document.getElementById("version");
  if (versionElement) {
    versionElement.textContent = `v${extensionApi.runtime.getManifest().version}`;
  }
  const controls = findControls(form);
  fillChoices(controls);
  showSettings(controls, await loadSettings());
  void showShortcut();

  form.addEventListener("change", event => {
    const control = event.target;
    if (!(control instanceof HTMLInputElement || control instanceof HTMLSelectElement) || !isSettingKey(control.name)) {
      return;
    }
    const value = readControlValue(control.name, control);
    if (value !== undefined) {
      void updateSettings({ [control.name]: value });
    }
  });
  // Keeps the page current when the popup or the keyboard shortcut changes a setting.
  onStoredSettingsChange(settings => showSettings(controls, settings));

  // Releases leave out blocks with this label.
  personalBuild: {
    const actions = document.querySelector<HTMLElement>(".actions");
    if (actions) {
      void addCatchLineSection(actions);
    }
  }

  const resetNote = document.getElementById("reset-note");
  document.getElementById("reset")?.addEventListener("click", () => {
    void saveSettings({ ...DEFAULT_SETTINGS }).then(() => {
      if (resetNote) {
        resetNote.textContent = "Settings reset.";
      }
    });
  });
}

void initializeOptions();
