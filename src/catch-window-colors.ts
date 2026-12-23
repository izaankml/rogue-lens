import { getNatureUnlockScope, getShininessUnlockScope, type UnlockScope } from "./catch-unlocks.ts";
import type { BattleSceneView, EnemyPokemonView, PokemonInfoContainerView, TextView } from "./game-types.ts";
import { getSettings } from "./page-settings.ts";
import { reportError } from "./page-status.ts";
import { PALETTES, type TextTone } from "./palettes.ts";
import { findStarterSpecies } from "./starter-species.ts";

const TONES_BY_SCOPE: Record<UnlockScope, TextTone> = { starter: "good", evolution: "evolution" };

interface CaughtScopes {
  nature: UnlockScope | null;
  shininess: UnlockScope | null;
}

const wrappedContainers = new WeakSet<PokemonInfoContainerView>();

/**
 * Wraps `show` on the window that slides in after a catch, so its "Nature:" label and the "(+)" of
 * a new shiny show who gains them, in place of the game's blue: green when a starter does, orange
 * when only a later stage of the line does.
 */
export function watchCatchWindow(battleScene: BattleSceneView): void {
  const container = battleScene.pokemonInfoContainer;
  if (!container || wrappedContainers.has(container)) {
    return;
  }
  wrappedContainers.add(container);
  const show = container.show;
  container.show = (pokemon, ...rest) => {
    // The game draws the window before it saves the catch, so the save still lacks the unlocks.
    const scopes = findCaughtScopes(battleScene, pokemon);
    const shown = show.call(container, pokemon, ...rest);
    // `show` sets the texts' colors before it returns, so these replace them.
    colorText(container.pokemonNatureLabelText, scopes?.nature);
    colorText(container.pokemonShinyNewIcon, scopes?.shininess);
    return shown;
  };
}

function findCaughtScopes(battleScene: BattleSceneView, pokemon: EnemyPokemonView): CaughtScopes | null {
  try {
    const { enabled, catchNatureColor } = getSettings();
    const { gameData } = battleScene;
    if (!enabled || !catchNatureColor || !gameData) {
      return null;
    }
    return {
      nature: getNatureUnlockScope(pokemon.species, pokemon.nature, gameData),
      shininess: getShininessUnlockScope(pokemon, {
        gameData,
        findStarterSpecies: speciesId => findStarterSpecies(battleScene, speciesId),
      }),
    };
  } catch (error) {
    reportError(error);
    return null;
  }
}

/**
 * The window draws its colored text in the game's own styles in either theme, as `show` does with
 * `SUMMARY_BLUE`. In the standard palette these are `SUMMARY_GREEN` and `PERFECT_IV`.
 */
function colorText(text: TextView | undefined, scope: UnlockScope | null | undefined): void {
  if (!text || !scope) {
    return;
  }
  try {
    const { fill, shadow } = PALETTES[getSettings().palette].modern[TONES_BY_SCOPE[scope]];
    text.setColor(fill);
    text.setShadowColor(shadow);
  } catch (error) {
    reportError(error);
  }
}
