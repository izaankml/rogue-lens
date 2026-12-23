import { BOSS_POOL_TIERS, REGULAR_POOL_TIERS, WILD_BATTLE_TYPE } from "./constants.ts";
import type { BattleSceneView, EnemyPokemonView, SpeciesView } from "./game-types.ts";

const BOSS_WAVE_INTERVAL = 10;

/**
 * The `BiomePoolTier` a wild enemy has in the current biome at the current time of day, or `null`
 * for one that does not come from the biome's pools, such as a trainer's or a Mystery Encounter's.
 */
export function findEnemyRarity(battleScene: BattleSceneView, enemy: EnemyPokemonView): number | null {
  const { arena, currentBattle } = battleScene;
  const pokemonPool = arena?.pokemonPool;
  if (!pokemonPool || !currentBattle || currentBattle.battleType !== WILD_BATTLE_TYPE || enemy.hasTrainer()) {
    return null;
  }
  // The regular pools also cover boss waves in biomes that have no boss pool.
  const tierGroups = isFromBossPool(currentBattle.waveIndex, enemy)
    ? [BOSS_POOL_TIERS, REGULAR_POOL_TIERS]
    : [REGULAR_POOL_TIERS];
  const lineSpeciesIds = listLineSpeciesIds(enemy.species);
  for (const tiers of tierGroups) {
    for (const speciesId of lineSpeciesIds) {
      // A species in several tiers takes the most common one, which it most likely came from.
      const rarity = tiers.find(tier => pokemonPool[tier]?.includes(speciesId));
      if (rarity !== undefined) {
        return rarity;
      }
    }
  }
  return null;
}

/** Legendary species are bosses on every wave, so their boss status does not show which pool they came from. */
function isFromBossPool(waveIndex: number, enemy: EnemyPokemonView): boolean {
  const { subLegendary, legendary, mythical } = enemy.species;
  return waveIndex % BOSS_WAVE_INTERVAL === 0 || (enemy.isBoss() && !subLegendary && !legendary && !mythical);
}

/**
 * The species, then its earlier stages and its later ones. The game picks a species from the pool
 * and then evolves or devolves it to suit its level, so the pool may list another stage.
 */
function listLineSpeciesIds(species: SpeciesView): number[] {
  return [
    species.speciesId,
    ...species.getPrevolutionLevels().map(([speciesId]) => speciesId),
    ...species.getEvolutionLevels().map(([speciesId]) => speciesId),
  ];
}
