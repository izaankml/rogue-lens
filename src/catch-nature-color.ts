import { getNatureUnlockScope, type UnlockScope } from "./catch-unlocks.ts";
import type { BattleSceneView, EnemyPokemonView, PokemonInfoContainerView, TextView } from "./game-types.ts";
import { getSettings } from "./page-settings.ts";
import { reportError } from "./page-status.ts";
import { PALETTES, type TextTone } from "./palettes.ts";

const TONES_BY_SCOPE: Record<UnlockScope, TextTone> = { starter: "good", evolution: "evolution" };

const wrappedContainers = new WeakSet<PokemonInfoContainerView>();

/**
 * Wraps `show` on the window that slides in after a catch, so its "Nature:" label shows who gains
 * the nature, in place of the game's blue: green when a starter does, orange when only a later
 * stage of the line does.
 */
export function watchCaughtNatureLabel(battleScene: BattleSceneView): void {
  const container = battleScene.pokemonInfoContainer;
  if (!container || wrappedContainers.has(container)) {
    return;
  }
  wrappedContainers.add(container);
  const show = container.show;
  container.show = (pokemon, ...rest) => {
    // The game draws the window before it saves the catch, so the save still lacks the nature.
    const scope = findCaughtNatureScope(battleScene, pokemon);
    const shown = show.call(container, pokemon, ...rest);
    // `show` sets the label's colors before it returns, so these replace them.
    const label = container.pokemonNatureLabelText;
    if (scope && label) {
      colorLabel(label, scope);
    }
    return shown;
  };
}

function findCaughtNatureScope(battleScene: BattleSceneView, pokemon: EnemyPokemonView): UnlockScope | null {
  try {
    const { enabled, catchNatureColor } = getSettings();
    const { gameData } = battleScene;
    return enabled && catchNatureColor && gameData
      ? getNatureUnlockScope(pokemon.species, pokemon.nature, gameData)
      : null;
  } catch (error) {
    reportError(error);
    return null;
  }
}

/**
 * The window draws its colored text in the game's own styles in either theme, as `show` does with
 * `SUMMARY_BLUE`. In the standard palette these are `SUMMARY_GREEN` and `PERFECT_IV`.
 */
function colorLabel(label: TextView, scope: UnlockScope): void {
  try {
    const { fill, shadow } = PALETTES[getSettings().palette].modern[TONES_BY_SCOPE[scope]];
    label.setColor(fill);
    label.setShadowColor(shadow);
  } catch (error) {
    reportError(error);
  }
}
