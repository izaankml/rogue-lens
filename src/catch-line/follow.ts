// Follows a catch line in the live game, in personal builds only: a panel shows the commands for the
// turn on screen, the game's menus color what to choose, and each turn's field is checked against
// the HP and shields the battle search expected, since a line plays out the same way only when every
// command goes in as the line gives it.

import {
  BattleCommand,
  CHECK_SWITCH_PHASE_NAME,
  COMMAND_PHASE_NAME,
  COMMAND_UI_HANDLER_NAME,
  CONFIRM_UI_HANDLER_NAME,
  FIGHT_UI_HANDLER_NAME,
  FIRST_ENEMY_BATTLER_INDEX,
  GAME_SETTINGS_STORAGE_KEY,
  PARTY_UI_HANDLER_NAME,
  PartyUiMode,
  SET_BATTLE_STYLE,
  TARGET_SELECT_UI_HANDLER_NAME,
  TERA_BUTTON_NAME,
  UI_CANVAS_WIDTH,
  WILD_BATTLE_TYPE,
} from "../constants.ts";
import type {
  BoundedObjectView,
  ColorableTextView,
  CommandUiHandlerView,
  ConfirmUiHandlerView,
  FightUiHandlerView,
  LineBattleSceneView,
  LinePhaseView,
  LinePokemonView,
  PartyUiHandlerView,
  PhaserGameView,
  TargetSelectUiHandlerView,
} from "../game-types.ts";
import { reportError } from "../page-status.ts";
import type { Settings } from "../settings.ts";
import { readWindowStyle } from "../window-style.ts";
import { type CanvasArea, HighlightLayer } from "./highlights.ts";
import {
  type CatchLine,
  type CatchLineRecord,
  EMPTY_CATCH_LINE_RECORD,
  type FieldMember,
  type LineAction,
  type LineTurn,
  parseCatchLineRecord,
} from "./line-file.ts";
import { CatchLinePanel, type PanelContent, type PanelText } from "./panel.ts";
import { CATCH_LINE_DATASET_KEY, CATCH_LINE_EVENT, SEARCH_BATTLE_DATASET_KEY, type SearchBattle } from "./protocol.ts";
import { SPECIAL_OPTION_COLORS, type TextHighlight, TextHighlighter } from "./text-highlights.ts";

const REFRESH_HINT: PanelText = { text: "Refresh and Continue to retry", tone: "text" };

/** What to mark in the game's menus: a text to color, or the Terastallize button, which has no text. */
type Highlight = TextHighlight | { kind: "area"; area: CanvasArea };

/** How far the battle on screen has come along the line. */
interface Progress {
  line: CatchLine;
  waveIndex: number;
  /** The highest turn number seen, to notice a retry that restarts the battle. */
  lastTurn: number;
  /** Whether the first turn's commands have been asked for, after the switch prompts before it. */
  commandsStarted: boolean;
  /** Turns whose field has been compared with the line. */
  checkedTurns: Set<number>;
  offTrack: { turn: number; detail: string } | null;
}

/** What the line asks for at the moment, and where the game shows it. */
interface LineView {
  content: PanelContent;
  highlights: Highlight[];
}

let record: CatchLineRecord = EMPTY_CATCH_LINE_RECORD;
let progress: Progress | null = null;
let publishedSearchBattle: string | null = null;
/** The game's battle style, read once per wave rather than every frame. */
let battleStyleOfWave: { waveIndex: number; battleStyle: number | null } | null = null;
/** Created on first use, so that loading this module has no effects of its own. */
let display: { panel: CatchLinePanel; highlightLayer: HighlightLayer; textHighlighter: TextHighlighter } | null = null;

/** Reads the line the bridge publishes, now and each time it changes. */
export function watchCatchLine(): void {
  const readPublishedRecord = (): void => {
    const recordJson = document.documentElement?.dataset[CATCH_LINE_DATASET_KEY];
    if (recordJson === undefined) {
      return;
    }
    try {
      record = parseCatchLineRecord(JSON.parse(recordJson));
    } catch {
      record = EMPTY_CATCH_LINE_RECORD;
    }
  };
  readPublishedRecord();
  window.addEventListener(CATCH_LINE_EVENT, readPublishedRecord);
}

/** Runs every frame: updates the panel and the highlights, and describes the battle for the toolbar menu. */
export function updateCatchLine(game: PhaserGameView, battleScene: unknown, settings: Settings): void {
  display ??= { panel: new CatchLinePanel(), highlightLayer: new HighlightLayer(), textHighlighter: new TextHighlighter() };
  const { panel, highlightLayer, textHighlighter } = display;
  const hideAll = (): void => {
    panel.hide();
    highlightLayer.clear();
    textHighlighter.clear();
  };
  try {
    const scene = battleScene as LineBattleSceneView | null;
    const gameVersion = game.config?.gameVersion ?? null;
    publishSearchBattle(settings.enabled && scene ? describeSearchBattle(scene, gameVersion) : null);
    const view = settings.enabled && scene ? followLine(scene, gameVersion) : null;
    const canvas = game.canvas;
    if (!view || !scene || !canvas) {
      hideAll();
      return;
    }
    const gameArea = canvas.getBoundingClientRect();
    const uiPixelSize = gameArea.width / UI_CANVAS_WIDTH;
    const windowStyle = readWindowStyle(scene);
    panel.show(view.content, {
      uiPixelSize: uiPixelSize * settings.tooltipScale,
      windowStyle,
      palette: settings.palette,
      position: record.panelPosition,
      gameArea,
    });
    const colors = SPECIAL_OPTION_COLORS[windowStyle?.isLegacy ? "legacy" : "modern"];
    textHighlighter.show(view.highlights.filter(highlight => highlight.kind !== "area"), colors);
    const areas = view.highlights.flatMap(highlight => (highlight.kind === "area" ? [highlight.area] : []));
    highlightLayer.show(areas, canvas, uiPixelSize, colors);
  } catch (error) {
    hideAll();
    reportError(error);
  }
}

function followLine(scene: LineBattleSceneView, gameVersion: string | null): LineView | null {
  const { line } = record;
  const battle = scene.currentBattle;
  if (!line || !battle || battle.waveIndex !== line.waveIndex || !isLineBattle(scene, line)) {
    progress = null;
    return null;
  }
  const { turn } = battle;
  if (!progress || progress.line !== line || progress.waveIndex !== battle.waveIndex || turn < progress.lastTurn) {
    progress = {
      line,
      waveIndex: battle.waveIndex,
      lastTurn: turn,
      commandsStarted: false,
      checkedTurns: new Set(),
      offTrack: null,
    };
  }
  progress.lastTurn = turn;
  const phase = scene.phaseManager?.getCurrentPhase() ?? null;
  if (phase?.phaseName === COMMAND_PHASE_NAME) {
    progress.commandsStarted = true;
    checkTurn(scene, progress, turn);
  }
  if (progress.offTrack) {
    return {
      content: {
        title: `Off track at turn ${progress.offTrack.turn}`,
        rows: [[{ text: progress.offTrack.detail, tone: "missing" }], [REFRESH_HINT]],
      },
      highlights: [],
    };
  }
  const versionRows: PanelContent["rows"] =
    gameVersion && gameVersion !== line.gameVersion
      ? [[{ text: `Line from game ${line.gameVersion}`, tone: "evolution" }]]
      : [];
  if (turn === 1 && !progress.commandsStarted) {
    return withRows(viewBeforeTurnOne(scene, line, phase), versionRows);
  }
  const partyHandler = currentHandler<PartyUiHandlerView>(scene, PARTY_UI_HANDLER_NAME);
  const finishedTurn = line.turns[turn - 2];
  if (partyHandler?.partyUiMode === PartyUiMode.FAINT_SWITCH && finishedTurn) {
    return withRows(viewReplacement(scene, partyHandler, finishedTurn, turn - 1), versionRows);
  }
  const plannedTurn = line.turns[turn - 1];
  if (!plannedTurn) {
    return viewAfterLine(scene, line);
  }
  return withRows(viewTurn(scene, line, plannedTurn, turn), versionRows);
}

/** Whether the battle on screen has the line's enemies. */
function isLineBattle(scene: LineBattleSceneView, line: CatchLine): boolean {
  const enemies = scene.getEnemyParty();
  return enemies.length === line.enemies.length
    && enemies.every((enemy, index) => enemy.species.speciesId === line.enemies[index]);
}

/** Compares the field with the one the line expects, once as each turn's commands are first asked for. */
function checkTurn(scene: LineBattleSceneView, current: Progress, turn: number): void {
  if (current.checkedTurns.has(turn) || current.offTrack) {
    return;
  }
  current.checkedTurns.add(turn);
  const expected = current.line.turns[turn - 1]?.fieldBefore;
  let detail: string | null;
  if (expected) {
    detail = describeFieldDifference(scene, expected);
  } else {
    // Past the last turn, the foe should have fainted.
    const foe = scene.getEnemyParty()[1 - current.line.catchSlot];
    detail = foe?.isActive(true) ? `${foe.getNameToRender()} is still standing` : null;
  }
  if (detail) {
    current.offTrack = { turn, detail };
  }
}

/** The first way the field differs from the expected one, or `null` when it matches. */
function describeFieldDifference(scene: LineBattleSceneView, expected: readonly FieldMember[]): string | null {
  const field = [...scene.getPlayerField().filter(pokemon => pokemon.isActive(true)), ...scene.getEnemyParty()];
  const sameSpecies = field.length === expected.length
    && field.every((pokemon, index) => pokemon.species.speciesId === expected[index]?.species);
  if (!sameSpecies) {
    const expectedPlayers = expected.slice(0, expected.length - scene.getEnemyParty().length);
    const names = expectedPlayers.map(member => nameOfSpecies(scene, member.species));
    return `Expected ${names.join(" and ")} on your side`;
  }
  for (const [index, pokemon] of field.entries()) {
    const member = expected[index];
    const shields = pokemon.isBoss() ? (pokemon.bossSegmentIndex ?? 0) : 0;
    if (member && shields !== member.shields) {
      return `${pokemon.getNameToRender()}: ${shields} shields, expected ${member.shields}`;
    }
    if (member && pokemon.hp !== member.hp) {
      return `${pokemon.getNameToRender()}: ${pokemon.hp} HP, expected ${member.hp}`;
    }
  }
  return null;
}

function withRows(view: LineView, rows: PanelContent["rows"]): LineView {
  return { ...view, content: { ...view.content, rows: [...view.content.rows, ...rows] } };
}

/** The answers to the switch prompts as the battle loads, before turn 1. */
function viewBeforeTurnOne(scene: LineBattleSceneView, line: CatchLine, phase: LinePhaseView | null): LineView {
  const preSwitches = line.turns[0]?.preSwitches ?? [null, null];
  const describeSlot = (species: number | null): PanelText =>
    species === null
      ? { text: "No", tone: "text" }
      : { text: `Yes, ${nameOfSpecies(scene, species)}`, tone: "good" };
  const highlights: Highlight[] = [];
  const confirmHandler = currentHandler<ConfirmUiHandlerView>(scene, CONFIRM_UI_HANDLER_NAME);
  if (confirmHandler && phase?.phaseName === CHECK_SWITCH_PHASE_NAME && phase.fieldIndex !== undefined) {
    const switches = preSwitches[phase.fieldIndex] !== null && preSwitches[phase.fieldIndex] !== undefined;
    pushHighlight(highlights, optionLine(confirmHandler, switches ? 0 : 1));
  }
  const partyHandler = currentHandler<PartyUiHandlerView>(scene, PARTY_UI_HANDLER_NAME);
  if (partyHandler?.partyUiMode === PartyUiMode.POST_BATTLE_SWITCH) {
    const fieldIndex = partyHandler.fieldIndex ?? phase?.fieldIndex ?? -1;
    const species = preSwitches[fieldIndex];
    if (species !== null && species !== undefined) {
      pushHighlight(highlights, partySlotName(partyHandler, species));
    }
  }
  return {
    content: {
      title: "Before turn 1",
      rows: [
        [{ text: "Switch left", tone: "text" }, describeSlot(preSwitches[0])],
        [{ text: "Switch right", tone: "text" }, describeSlot(preSwitches[1])],
      ],
    },
    highlights,
  };
}

/** Who to send in after one of yours faints in `turn`. */
function viewReplacement(
  scene: LineBattleSceneView,
  partyHandler: PartyUiHandlerView,
  finishedTurn: LineTurn,
  turn: number,
): LineView {
  const onField = new Set(scene.getPlayerField().filter(pokemon => pokemon.isActive(true)).map(speciesOf));
  const next = finishedTurn.replacements.find(species => !onField.has(species));
  const names = finishedTurn.replacements.map(species => nameOfSpecies(scene, species));
  const highlights: Highlight[] = [];
  if (next !== undefined) {
    pushHighlight(highlights, partySlotName(partyHandler, next));
  }
  return {
    content: {
      title: `After turn ${turn}`,
      rows: [[{ text: "Send in", tone: "text" }, { text: names.join(", then ") || "anyone", tone: "good" }]],
    },
    highlights,
  };
}

function viewTurn(scene: LineBattleSceneView, line: CatchLine, plannedTurn: LineTurn, turn: number): LineView {
  const field = scene.getPlayerField().filter(pokemon => pokemon.isActive(true));
  const rows: PanelContent["rows"] = [];
  for (const pokemon of field) {
    const action = plannedTurn.commands[String(speciesOf(pokemon))];
    if (action) {
      rows.push([
        { text: pokemon.getNameToRender(), tone: "text" },
        { text: describeAction(scene, pokemon, action), tone: "good" },
      ]);
    }
  }
  if (plannedTurn.replacements.length > 0) {
    const names = plannedTurn.replacements.map(species => nameOfSpecies(scene, species));
    rows.push([{ text: `If one faints: ${names.join(", then ")}`, tone: "text" }]);
  }
  return {
    content: { title: `Turn ${turn} of ${line.turns.length}`, rows },
    highlights: findCommandHighlights(scene, plannedTurn),
  };
}

/** After the last turn: the foe has fainted, and the Pokémon to catch is left. */
function viewAfterLine(scene: LineBattleSceneView, line: CatchLine): LineView {
  const target = scene.getEnemyParty()[line.catchSlot];
  const targetName = target?.getNameToRender() ?? "the Pokémon to catch";
  const highlights: Highlight[] = [];
  const commandHandler = currentHandler<CommandUiHandlerView>(scene, COMMAND_UI_HANDLER_NAME);
  if (commandHandler) {
    pushHighlight(highlights, commandText(commandHandler, BattleCommand.BALL));
  }
  return {
    content: {
      title: "Catch",
      rows: [[{ text: `Master Ball on ${targetName}`, tone: "good" }]],
    },
    highlights,
  };
}

/** The command, move, target or Pokémon the line chooses in the menu on screen. */
function findCommandHighlights(scene: LineBattleSceneView, plannedTurn: LineTurn): Highlight[] {
  const highlights: Highlight[] = [];
  const actionAt = (fieldIndex: number | undefined) => {
    const pokemon = fieldIndex === undefined ? undefined : scene.getPlayerField()[fieldIndex];
    const action = pokemon ? plannedTurn.commands[String(speciesOf(pokemon))] : undefined;
    return pokemon && action ? { pokemon, action } : null;
  };

  const commandHandler = currentHandler<CommandUiHandlerView>(scene, COMMAND_UI_HANDLER_NAME);
  const fightHandler = currentHandler<FightUiHandlerView>(scene, FIGHT_UI_HANDLER_NAME);
  const targetHandler = currentHandler<TargetSelectUiHandlerView>(scene, TARGET_SELECT_UI_HANDLER_NAME);
  const partyHandler = currentHandler<PartyUiHandlerView>(scene, PARTY_UI_HANDLER_NAME);
  if (commandHandler) {
    const planned = actionAt(commandHandler.fieldIndex);
    if (planned?.action.kind === "switch") {
      pushHighlight(highlights, commandText(commandHandler, BattleCommand.POKEMON));
    } else if (planned?.action.tera) {
      pushHighlight(highlights, teraButtonArea(commandHandler));
    } else if (planned) {
      pushHighlight(highlights, commandText(commandHandler, BattleCommand.FIGHT));
    }
  } else if (fightHandler) {
    const planned = actionAt(fightHandler.fieldIndex);
    const action = planned?.action;
    const container = fightHandler.movesContainer;
    if (planned && action?.kind === "move" && container?.visible) {
      const moveIndex = planned.pokemon.getMoveset().findIndex(move => move.moveId === action.move);
      pushHighlight(highlights, visibleText(container.list[moveIndex]));
    }
  } else if (targetHandler) {
    // The target's name in its HP bar, since the target menu itself has no text.
    const planned = actionAt(targetHandler.fieldIndex);
    if (planned?.action.kind === "move" && planned.action.target !== undefined) {
      pushHighlight(highlights, visibleText(findBattler(scene, planned.action.target)?.battleInfo?.nameText));
    }
  } else if (partyHandler?.partyUiMode === PartyUiMode.SWITCH) {
    const planned = actionAt(partyHandler.fieldIndex);
    if (planned?.action.kind === "switch") {
      pushHighlight(highlights, partySlotName(partyHandler, planned.action.species));
    }
  }
  return highlights;
}

function describeAction(scene: LineBattleSceneView, pokemon: LinePokemonView, action: LineAction): string {
  if (action.kind === "switch") {
    return `Switch to ${nameOfSpecies(scene, action.species)}`;
  }
  const moveName = pokemon.getMoveset().find(move => move.moveId === action.move)?.getName() ?? `move ${action.move}`;
  const target = action.target === undefined ? undefined : findBattler(scene, action.target);
  const targetText = target ? ` on ${target.getNameToRender()}` : "";
  return `${action.tera ? "Tera + " : ""}${moveName}${targetText}`;
}

/** The Pokémon at a `BattlerIndex`: yours at 0 and 1, the enemies from 2. */
function findBattler(scene: LineBattleSceneView, battlerIndex: number): LinePokemonView | undefined {
  return battlerIndex >= FIRST_ENEMY_BATTLER_INDEX
    ? scene.getEnemyParty()[battlerIndex - FIRST_ENEMY_BATTLER_INDEX]
    : scene.getPlayerField()[battlerIndex];
}

function speciesOf(pokemon: LinePokemonView): number {
  return pokemon.species.speciesId;
}

/** The name the game shows for a party member, by species. */
function nameOfSpecies(scene: LineBattleSceneView, species: number): string {
  return scene.getPlayerParty().find(pokemon => speciesOf(pokemon) === species)?.getNameToRender() ?? `#${species}`;
}

/** The current UI handler, if it is the named one. */
function currentHandler<HandlerView>(scene: LineBattleSceneView, handlerName: string): HandlerView | null {
  const handler = scene.ui?.getHandler();
  return handler?.constructor.name === handlerName ? (handler as HandlerView) : null;
}

function pushHighlight(highlights: Highlight[], highlight: Highlight | null): void {
  if (highlight) {
    highlights.push(highlight);
  }
}

/** A shown text to color. Other display objects, such as images, give `null`. */
function visibleText(object: BoundedObjectView | ColorableTextView | undefined): Highlight | null {
  if (!object?.visible || !("setColor" in object) || typeof object.setColor !== "function") {
    return null;
  }
  return { kind: "text", text: object };
}

/** The command menu's Fight, Ball or Pokémon text. */
function commandText(handler: CommandUiHandlerView, command: number): Highlight | null {
  const container = handler.commandsContainer;
  if (!container?.visible) {
    return null;
  }
  const commandTexts = container.list.filter(child => child.name !== TERA_BUTTON_NAME);
  return visibleText(commandTexts[command]);
}

function teraButtonArea(handler: CommandUiHandlerView): Highlight | null {
  const button = handler.commandsContainer?.visible
    ? handler.commandsContainer.list.find(child => child.name === TERA_BUTTON_NAME)
    : undefined;
  if (!button?.visible) {
    return null;
  }
  const { x, y, width, height } = button.getBounds();
  return width > 0 && height > 0 ? { kind: "area", area: { x, y, width, height } } : null;
}

/** One line of the yes/no prompt, whose options share one text a line each. */
function optionLine(handler: ConfirmUiHandlerView, line: number): Highlight | null {
  const text = handler.optionSelectText;
  return handler.optionSelectContainer?.visible && text?.visible ? { kind: "line", text, line } : null;
}

function partySlotName(handler: PartyUiHandlerView, species: number): Highlight | null {
  const slot = handler.partySlots?.find(partySlot => partySlot.getPokemon().species.speciesId === species);
  return visibleText(slot?.slotName);
}

/** The battle on screen, if the battle search could look for a catch line in it. */
function describeSearchBattle(scene: LineBattleSceneView, gameVersion: string | null): SearchBattle | null {
  const battle = scene.currentBattle;
  if (!battle || battle.battleType !== WILD_BATTLE_TYPE || !battle.double) {
    return null;
  }
  const enemies = scene.getEnemyParty();
  if (enemies.length !== 2) {
    return null;
  }
  if (battleStyleOfWave?.waveIndex !== battle.waveIndex) {
    battleStyleOfWave = { waveIndex: battle.waveIndex, battleStyle: readBattleStyle() };
  }
  const { line } = record;
  return {
    waveIndex: battle.waveIndex,
    saveSlot: (scene.sessionSlotId ?? 0) + 1,
    switchStyle: battleStyleOfWave.battleStyle !== SET_BATTLE_STYLE,
    gameVersion,
    enemies: enemies.map((enemy, index) => ({
      slot: index + 1,
      name: enemy.getNameToRender(),
      shiny: enemy.isShiny(),
    })),
    lineLoaded: line !== null && line.waveIndex === battle.waveIndex && isLineBattle(scene, line),
  };
}

/** The game's battle style setting, which the game keeps in `localStorage`. */
function readBattleStyle(): number | null {
  try {
    const gameSettings: unknown = JSON.parse(localStorage.getItem(GAME_SETTINGS_STORAGE_KEY) ?? "null");
    const battleStyle = (gameSettings as { general?: { battleStyle?: unknown } } | null)?.general?.battleStyle;
    return typeof battleStyle === "number" ? battleStyle : null;
  } catch {
    return null;
  }
}

function publishSearchBattle(battle: SearchBattle | null): void {
  const battleJson = battle ? JSON.stringify(battle) : null;
  if (battleJson === publishedSearchBattle) {
    return;
  }
  publishedSearchBattle = battleJson;
  const { dataset } = document.documentElement;
  if (battleJson === null) {
    delete dataset[SEARCH_BATTLE_DATASET_KEY];
  } else {
    dataset[SEARCH_BATTLE_DATASET_KEY] = battleJson;
  }
}
