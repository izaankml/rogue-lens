// Structural views of the PokeRogue and Phaser objects this extension reads.
// Only the members the extension uses are declared, so a change to any of them
// in the game shows up here as the single place to update.

export interface PhaserGameView {
  canvas: HTMLCanvasElement | null;
  /** The game's configuration, whose `gameVersion` is the version from the game's `package.json`. */
  config?: { gameVersion?: string };
  scene: {
    getScene(key: string): unknown;
  };
}

export interface BattleSceneView {
  gameData?: GameDataView;
  /** `battleType` is a `BattleType` value. */
  currentBattle?: { waveIndex: number; battleType: number } | null;
  arena?: ArenaView;
  gameMode?: { isClassic: boolean };
  phaseManager?: { getCurrentPhase(): { phaseName: string } | null };
  /** The player's held and persistent items. */
  modifiers?: readonly object[];
  ui?: UiView;
  /** The window that slides in beside the field when a wild Pokémon is caught. */
  pokemonInfoContainer?: PokemonInfoContainerView;
  textures: TextureManagerView;
  getEnemyField(active?: boolean): EnemyPokemonView[];
}

export interface ArenaView {
  /**
   * The species that appear in the biome at the current time of day, by `BiomePoolTier`. Private
   * in the game's types.
   */
  pokemonPool?: Record<number, readonly number[] | undefined>;
}

/** The window shown when a wild Pokémon is caught, by `AttemptCapturePhase` and Mystery Encounters. */
export interface PokemonInfoContainerView {
  /** Draws the window for the caught Pokémon and slides it in. */
  show(pokemon: EnemyPokemonView, ...rest: unknown[]): Promise<void>;
  /**
   * The "Nature:" label, which `show` colors blue when the caught species lacks the nature.
   * Private in the game's types.
   */
  pokemonNatureLabelText?: TextView;
  /**
   * The blue "(+)" beside the shiny icon, which `show` makes visible when the caught species lacks
   * the shiny tier, or lacks a non-shiny. Private in the game's types.
   */
  pokemonShinyNewIcon?: TextView;
}

export interface UiView {
  getHandler(): object | undefined;
  /** The game's own tooltip, which items and battle info icons show on hover. */
  getTooltip(): { visible: boolean };
  /** Every UI handler, indexed by `UiMode`. */
  handlers?: readonly (UiHandlerView | undefined)[];
  /** Window behind the game's own tooltips, textured with the current window style and theme. */
  tooltipBg?: { texture?: { key: string } };
}

export interface UiHandlerView {
  /**
   * Set while the handler's screen is shown, and cleared when it closes. The evolution scene
   * never clears it, so its `messageContainer` shows whether it is open.
   */
  active?: boolean;
  /** The evolution scene's message window, shown only while the scene is open. */
  messageContainer?: { visible: boolean };
  /** Every starter species, on the Pokédex page handler. */
  allSpecies?: readonly SpeciesView[];
}

/** The starter select screen's handler. These members are private in the game's types. */
export interface StarterSelectUiHandlerView {
  /** The grid's cells. Those past the end of the filtered starter list are hidden. */
  starterContainers?: readonly StarterContainerView[];
  filterBar?: { openDropDown: boolean };
  starterSelectMessageBoxContainer?: { visible: boolean };
}

/** The party screen's handler. These members are private in the game's types. */
export interface PartyUiHandlerView {
  /** Why the screen is open, as a `PartyUiMode` value. */
  partyUiMode?: number;
  /** One slot per party member, built anew each time the screen opens. */
  partySlots?: readonly PartySlotView[];
  /** The field slot a switch is for, or -1 when the screen is not open for a switch. */
  fieldIndex?: number;
}

/** One party member's slot on the party screen. */
export interface PartySlotView {
  /** Shown in place of the HP bar, as when choosing a TM's target. */
  slotDescriptionLabel: TextView;
  slotHpLabel: GameObjectView;
  slotHpBar: GameObjectView;
  slotHpOverlay: GameObjectView;
  slotHpText: GameObjectView;
  /** The Pokémon's name, which the catch line follower colors. */
  slotName?: ColorableTextView;
  getPokemon(): PlayerPokemonView;
}

/**
 * The reward screen's handler. It stays open beneath the party screen while a reward's target is
 * chosen, with its cursor on that reward.
 */
export interface ModifierSelectUiHandlerView extends UiHandlerView {
  /** Private in the game's types. */
  rowCursor?: number;
  /** Position within the row. Protected in the game's types. */
  cursor?: number;
  /** The rewards on offer. */
  options?: readonly { modifierTypeOption: { type?: ModifierTypeView } }[];
}

export interface ModifierTypeView {
  /** The nature a mint sets. Protected in the game's types. */
  nature?: number;
}

export interface GameObjectView {
  setVisible(visible: boolean): unknown;
}

export interface TextView extends GameObjectView {
  setText(text: string): unknown;
  setColor(color: string): unknown;
  setShadowColor(color: string): unknown;
}

/** The option menu's handler, which reads each option's color when the menu opens. */
export interface OptionSelectUiHandlerView {
  /** Opens the menu. The first argument is its configuration. */
  show(args: unknown[]): boolean;
}

export interface OptionSelectConfigView {
  options?: OptionSelectItemView[];
}

/** One menu option. */
export interface OptionSelectItemView {
  /** Localized text, which for a biome is the biome's name. */
  label: string;
  /** A `TextStyle` value for the option's text. */
  color?: number;
}

/** One cell of the starter select grid. */
export interface StarterContainerView {
  visible: boolean;
  species: SpeciesView;
  getWorldTransformMatrix(): TransformMatrixView;
}

export interface TextureManagerView {
  exists(key: string): boolean;
  get(key: string): { getSourceImage(): unknown };
  getPixelAlpha(x: number, y: number, key: string, frame: string | number): number | null;
}

export interface GameDataView {
  dexData: Record<number, DexEntryView | undefined>;
  starterData: Record<number, StarterDataEntryView | undefined>;
  getSpeciesStarterValue(speciesId: number, valueReduction?: number): number;
}

export interface DexEntryView {
  /** Battles the species has appeared in, which the Pokédex shows as "Fought" once it is above zero. */
  seenCount: number;
  caughtAttr: bigint;
  natureAttr: number;
  ivs: number[];
}

export interface StarterDataEntryView {
  abilityAttr: number;
  passiveAttr: number;
  eggMoves: number;
  valueReduction: number;
  candyCount: number;
}

export interface SpeciesView {
  speciesId: number;
  /** Localized species name. */
  name: string;
  ability2: number;
  subLegendary: boolean;
  legendary: boolean;
  mythical: boolean;
  getRootSpeciesId(forStarter?: boolean): number;
  /** Every earlier stage of the species' line, each with the level it evolves at. */
  getPrevolutionLevels(): readonly (readonly [speciesId: number, level: number])[];
  /** Every later stage of the species' line, once per way of evolving into it. */
  getEvolutionLevels(): readonly (readonly [speciesId: number, level: number])[];
  getFullUnlocksData(): bigint;
}

/** A species, or one of its forms. */
export interface SpeciesFormView {
  /** HP, Attack, Defense, Sp. Atk, Sp. Def and Speed. */
  baseStats: readonly number[];
}

export interface EnemyPokemonView {
  id: number;
  name: string;
  level: number;
  visible: boolean;
  species: SpeciesView;
  abilityIndex: number;
  nature: number;
  ivs: readonly number[];
  /** The enemy's name panel, which carries the owned icon. */
  battleInfo?: { visible: boolean; ownedIcon?: OwnedIconView };
  /** The current form of the species. With `ignoreOverride`, the form before any Transform. */
  getSpeciesForm(ignoreOverride?: boolean): SpeciesFormView;
  /** The current form of the fusion species. Only valid for a fusion. */
  getFusionSpeciesForm(ignoreOverride?: boolean): SpeciesFormView;
  isFusion(): boolean;
  isBoss(): boolean;
  getDexAttr(): bigint;
  getSprite(): SpriteView | undefined;
  hasTrainer(): boolean;
  isOnField(): boolean;
}

export interface PlayerPokemonView {
  species: SpeciesView;
  /** The current nature, including one a mint has set. */
  getNature(): number;
}

/** The Poké Ball next to an enemy's name, shown once its species has been caught. */
export interface OwnedIconView {
  visible: boolean;
  tintTopLeft: number;
  setTint(color: number): unknown;
  clearTint(): unknown;
  getBounds(): { contains(x: number, y: number): boolean };
}

export interface SpriteView {
  visible: boolean;
  width: number;
  height: number;
  displayOriginX: number;
  displayOriginY: number;
  texture: { key: string };
  frame: { name: string | number };
  getBounds(): { x: number; y: number; width: number; height: number; contains(x: number, y: number): boolean };
  getWorldTransformMatrix(): TransformMatrixView;
}

export interface TransformMatrixView {
  /** Horizontal and vertical scale, for an object that is not rotated. */
  a: number;
  d: number;
  /** Position on the canvas. */
  tx: number;
  ty: number;
  applyInverse(x: number, y: number): { x: number; y: number };
}

// Read by the catch line follower, which only personal builds include.

/** A display object whose area on the canvas the follower outlines. */
export interface BoundedObjectView {
  visible: boolean;
  name?: string;
  /** The area it covers, in game canvas pixels. */
  getBounds(): { x: number; y: number; width: number; height: number };
}

export interface ContainerView extends BoundedObjectView {
  /** The children, in the order they were added. Texts among them are also `ColorableTextView`s. */
  list: readonly BoundedObjectView[];
}

/** A sprite drawn from one frame of a texture, as the Terastallize button is. */
export interface FramedSpriteView extends BoundedObjectView {
  frame?: TextureFrameView;
}

/** Phaser's `Frame`: where a frame's pixels lie in its texture's image. */
export interface TextureFrameView {
  name: string;
  texture: { key: string };
  source: { image: CanvasImageSource | null };
  cutX: number;
  cutY: number;
  cutWidth: number;
  cutHeight: number;
  /** Where a trimmed frame's pixels sit within its full size. */
  x: number;
  y: number;
  realWidth: number;
  realHeight: number;
}

/** A text whose colors the follower changes in place. */
export interface ColorableTextView {
  visible: boolean;
  /** Unset once the game destroys the text. */
  scene?: unknown;
  style: { color: string; shadowColor: string };
  setColor(color: string): unknown;
  setShadowColor(color: string): unknown;
}

/** A text colored by BBCode tags, as the game's option menus draw their options. */
export interface BbCodeTextView {
  visible: boolean;
  /** Unset once the game destroys the text. */
  scene?: unknown;
  /** The text with its tags. */
  text: string;
  setText(text: string): unknown;
}

/** The battle scene with the members the catch line follower reads. */
export interface LineBattleSceneView extends BattleSceneView {
  currentBattle?: LineBattleView | null;
  phaseManager?: { getCurrentPhase(): LinePhaseView | null };
  /** The save slot of the running session, counted from 0. */
  sessionSlotId?: number;
  getPlayerField(): LinePokemonView[];
  getPlayerParty(): LinePokemonView[];
  getEnemyParty(): LinePokemonView[];
}

export interface LineBattleView {
  waveIndex: number;
  /** 1 as the battle starts, and one more at the end of each turn. */
  turn: number;
  /** A `BattleType` value. */
  battleType: number;
  double: boolean;
}

export interface LinePhaseView {
  phaseName: string;
  /** The field slot of a `CheckSwitchPhase` or `SwitchPhase`. Protected in the game's types. */
  fieldIndex?: number;
}

export interface LinePokemonView {
  species: { speciesId: number };
  hp: number;
  /** Boss shields left, on an enemy boss. */
  bossSegmentIndex?: number;
  isBoss(): boolean;
  isShiny(): boolean;
  /** With `onField`, whether it is on the field and not fainted. */
  isActive(onField?: boolean): boolean;
  /** Its nickname, or its name as the game shows it. */
  getNameToRender(): string;
  getMoveset(): readonly { moveId: number; getName(): string }[];
  /** The bar with its name and HP. Protected in the game's types. */
  battleInfo?: { nameText?: ColorableTextView };
}

/** The command menu's handler. These members are protected or private in the game's types. */
export interface CommandUiHandlerView {
  fieldIndex?: number;
  /** The Terastallize button, then Fight, Ball, Pokémon and Run. */
  commandsContainer?: ContainerView;
}

/** The move menu's handler. These members are protected or private in the game's types. */
export interface FightUiHandlerView {
  fieldIndex?: number;
  /** One text per move slot, in moveset order. */
  movesContainer?: ContainerView;
}

/** The target menu's handler. Private in the game's types. */
export interface TargetSelectUiHandlerView {
  fieldIndex?: number;
}

/** The yes/no prompt's handler. These members are protected in the game's types. */
export interface ConfirmUiHandlerView {
  optionSelectContainer?: ContainerView;
  /** One text holding every option's label, a line each. */
  optionSelectText?: BbCodeTextView;
}
