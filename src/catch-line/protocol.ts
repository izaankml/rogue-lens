// How the catch line follower's parts exchange data, in personal builds only. The bridge hands the
// stored line to the page script through an attribute on the root element, and the page script
// describes the battle on screen the same way for the toolbar menu's search steps. The page can
// read and change both attributes, so each side checks what it reads.

/** `dataset` key on `<html>` that holds the stored catch line record as JSON, written by the bridge. */
export const CATCH_LINE_DATASET_KEY = "rogueLensCatchLine";

/** Event the bridge dispatches on `window` after it updates the catch line attribute. */
export const CATCH_LINE_EVENT = "rogue-lens-catch-line";

/** `dataset` key on `<html>` that holds the battle on screen as JSON, written by the page script. */
export const SEARCH_BATTLE_DATASET_KEY = "rogueLensSearchBattle";

/** Type of the message the toolbar menu sends to the bridge for the battle on screen. */
export const SEARCH_BATTLE_REQUEST = "rogue-lens-search-battle-request";

export interface SearchEnemy {
  /** 1 for the left enemy and 2 for the right, as `--catch` takes them. */
  slot: number;
  name: string;
  shiny: boolean;
}

/** A wild double battle that the battle search could find a catch line for. */
export interface SearchBattle {
  waveIndex: number;
  /** The session's save slot, numbered from 1 as the Export Session menu shows it. */
  saveSlot: number;
  /** Whether the game asks to switch before turn 1, which it does in the Switch battle style. */
  switchStyle: boolean;
  gameVersion: string | null;
  enemies: SearchEnemy[];
  /** Whether the loaded line is for this battle. */
  lineLoaded: boolean;
}

/** Reads the battle the page script describes, keeping only well-formed values. */
export function parseSearchBattle(json: unknown): SearchBattle | null {
  if (typeof json !== "string") {
    return null;
  }
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null) {
    return null;
  }
  const battle = value as Partial<Record<keyof SearchBattle, unknown>>;
  const enemies = Array.isArray(battle.enemies) ? battle.enemies.flatMap(parseEnemy) : [];
  if (!Number.isInteger(battle.waveIndex) || !Number.isInteger(battle.saveSlot) || enemies.length !== 2) {
    return null;
  }
  return {
    waveIndex: battle.waveIndex as number,
    saveSlot: battle.saveSlot as number,
    switchStyle: battle.switchStyle === true,
    gameVersion: typeof battle.gameVersion === "string" ? battle.gameVersion : null,
    enemies,
    lineLoaded: battle.lineLoaded === true,
  };
}

function parseEnemy(value: unknown): SearchEnemy[] {
  if (typeof value !== "object" || value === null) {
    return [];
  }
  const enemy = value as Partial<Record<keyof SearchEnemy, unknown>>;
  if ((enemy.slot !== 1 && enemy.slot !== 2) || typeof enemy.name !== "string") {
    return [];
  }
  return [{ slot: enemy.slot, name: enemy.name, shiny: enemy.shiny === true }];
}
