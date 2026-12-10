// A catch line found by the battle search in pokerogue-endless-tools, as its `battle-search.line.json`
// holds it, and the stored record that the settings page writes and the page script reads. Only
// personal builds include the catch line follower.

/** A command for one of your Pokémon on the field. `target` is a `BattlerIndex`: 2 for the left enemy, 3 for the right. */
export type LineAction =
  | { kind: "move"; move: number; target?: number; tera?: boolean }
  | { kind: "switch"; species: number };

/** A Pokémon on the field before a turn, as the live game shows it while that turn's commands are chosen. */
export interface FieldMember {
  species: number;
  hp: number;
  /** Boss shields left; 0 for a Pokémon that is not a boss. */
  shields: number;
}

export interface LineTurn {
  /** Commands by the species ID of the Pokémon on the field. */
  commands: Partial<Record<string, LineAction>>;
  /** Who to send in when yours faint during the turn, in the order the game asks. */
  replacements: number[];
  /** Who to send in at the left and right switch prompts before turn 1, or `null` to keep. */
  preSwitches?: [left: number | null, right: number | null];
  /** Your Pokémon on the field and then the enemies, before the turn. */
  fieldBefore: FieldMember[];
}

export interface CatchLine {
  /** The game version of the checkout that played the line. */
  gameVersion: string;
  waveIndex: number;
  /** The enemy party's species IDs, left first. */
  enemies: number[];
  /** Enemy party index of the Pokémon to catch. */
  catchSlot: number;
  turns: LineTurn[];
}

export type PanelPosition = "topLeft" | "topCenter" | "topRight";
export const PANEL_POSITIONS: readonly PanelPosition[] = ["topLeft", "topCenter", "topRight"];

/** What the extension keeps in `storage.local` for the follower. */
export interface CatchLineRecord {
  line: CatchLine | null;
  /** The name of the file the line was loaded from. */
  fileName: string | null;
  panelPosition: PanelPosition;
}

export const CATCH_LINE_STORAGE_KEY = "catchLine";

export const EMPTY_CATCH_LINE_RECORD: Readonly<CatchLineRecord> = {
  line: null,
  fileName: null,
  panelPosition: "topCenter",
};

type JsonObject = Partial<Record<string, unknown>>;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isWholeNumber = (value: unknown): value is number => Number.isInteger(value);

function parseAction(value: unknown): LineAction | null {
  if (!isObject(value)) {
    return null;
  }
  if (value.kind === "switch" && isWholeNumber(value.species)) {
    return { kind: "switch", species: value.species };
  }
  if (value.kind !== "move" || !isWholeNumber(value.move)) {
    return null;
  }
  const action: LineAction = { kind: "move", move: value.move };
  if (isWholeNumber(value.target)) {
    action.target = value.target;
  }
  if (value.tera === true) {
    action.tera = true;
  }
  return action;
}

function parseFieldMember(value: unknown): FieldMember | null {
  if (!isObject(value) || !isWholeNumber(value.species) || !isWholeNumber(value.hp) || !isWholeNumber(value.shields)) {
    return null;
  }
  return { species: value.species, hp: value.hp, shields: value.shields };
}

function parseTurn(value: unknown): LineTurn | null {
  if (!isObject(value) || !isObject(value.commands) || !Array.isArray(value.replacements)) {
    return null;
  }
  const commands: LineTurn["commands"] = {};
  for (const [species, actionValue] of Object.entries(value.commands)) {
    const action = parseAction(actionValue);
    if (!isWholeNumber(Number(species)) || !action) {
      return null;
    }
    commands[species] = action;
  }
  const replacements = value.replacements.filter(isWholeNumber);
  const fieldBefore = Array.isArray(value.fieldBefore) ? value.fieldBefore.map(parseFieldMember) : [];
  if (replacements.length !== value.replacements.length || fieldBefore.length === 0 || fieldBefore.includes(null)) {
    return null;
  }
  const turn: LineTurn = { commands, replacements, fieldBefore: fieldBefore as FieldMember[] };
  const { preSwitches } = value;
  if (preSwitches !== undefined) {
    const isSlotChoice = (choice: unknown) => choice === null || isWholeNumber(choice);
    if (!Array.isArray(preSwitches) || preSwitches.length !== 2 || !preSwitches.every(isSlotChoice)) {
      return null;
    }
    turn.preSwitches = preSwitches as [number | null, number | null];
  }
  return turn;
}

/** Reads a line file's contents, or returns why it cannot be followed. */
export function parseCatchLine(value: unknown): CatchLine | string {
  if (Array.isArray(value)) {
    return "This line is from an older search, without the battle or the HP expected before each turn. "
      + "Rewrite it with `pnpm battle-search --replay <file>`, or search again.";
  }
  if (
    !isObject(value)
    || typeof value.gameVersion !== "string"
    || !isWholeNumber(value.waveIndex)
    || !Array.isArray(value.enemies)
    || !value.enemies.every(isWholeNumber)
    || !isWholeNumber(value.catchSlot)
    || !Array.isArray(value.turns)
  ) {
    return "This is not a line written by the battle search.";
  }
  const turns = value.turns.map(parseTurn);
  if (turns.length === 0 || turns.includes(null)) {
    return "One of the line's turns could not be read.";
  }
  return {
    gameVersion: value.gameVersion,
    waveIndex: value.waveIndex,
    enemies: value.enemies as number[],
    catchSlot: value.catchSlot,
    turns: turns as LineTurn[],
  };
}

/** Reads the stored record, keeping only what is valid. */
export function parseCatchLineRecord(value: unknown): CatchLineRecord {
  if (!isObject(value)) {
    return { ...EMPTY_CATCH_LINE_RECORD };
  }
  const line = value.line === null || value.line === undefined ? null : parseCatchLine(value.line);
  const validLine = typeof line === "string" ? null : line;
  return {
    line: validLine,
    fileName: validLine && typeof value.fileName === "string" ? value.fileName : null,
    panelPosition: PANEL_POSITIONS.find(position => position === value.panelPosition)
      ?? EMPTY_CATCH_LINE_RECORD.panelPosition,
  };
}
