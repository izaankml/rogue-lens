import { CHECK_SWITCH_PHASE_NAME, COMMAND_PHASE_NAME } from "./constants.ts";
import type { BattleSceneView, EnemyPokemonView, SpriteView, TransformMatrixView } from "./game-types.ts";
import { type GameRectangle, isInside } from "./geometry.ts";

/** Phases that wait for the player's choice, during which every enemy stands at rest. */
const RESTING_PHASE_NAMES: ReadonlySet<string> = new Set([COMMAND_PHASE_NAME, CHECK_SWITCH_PHASE_NAME]);

/** Where a sprite stood, and the frame it showed, at one moment. */
interface SpriteSnapshot {
  area: GameRectangle;
  matrix: TransformMatrixView;
  textureKey: string;
  frameName: string | number;
  displayOriginX: number;
  displayOriginY: number;
}

/**
 * Finds the enemy under the pointer. Each enemy's hover area is the one its sprite covers at rest,
 * so animations do not move the area or hand the pointer to another enemy.
 */
export class EnemyHitTester {
  private readonly restingSprites = new WeakMap<EnemyPokemonView, SpriteSnapshot>();

  /** Records where the enemies stand, while they are at rest. To be called every frame of a battle. */
  recordRestingSprites(battleScene: BattleSceneView): void {
    const phaseName = battleScene.phaseManager?.getCurrentPhase()?.phaseName;
    if (phaseName === undefined || !RESTING_PHASE_NAMES.has(phaseName)) {
      return;
    }
    for (const enemy of battleScene.getEnemyField(true)) {
      const snapshot = snapshotVisibleSprite(enemy);
      const recorded = this.restingSprites.get(enemy);
      // The idle animation changes only the frame, which leaves the recorded area as it is.
      if (snapshot && !(recorded && hasSamePlacement(recorded, snapshot))) {
        this.restingSprites.set(enemy, snapshot);
      }
    }
  }

  find(battleScene: BattleSceneView, gameX: number, gameY: number): EnemyPokemonView | null {
    const enemies = battleScene.getEnemyField(true).filter(enemy => enemy.isOnField());
    const settled: [EnemyPokemonView, SpriteSnapshot][] = [];
    const arriving: [EnemyPokemonView, SpriteSnapshot][] = [];
    for (const enemy of enemies) {
      const restingSprite = this.restingSprites.get(enemy);
      const currentSprite = restingSprite ? null : snapshotVisibleSprite(enemy);
      if (restingSprite) {
        settled.push([enemy, restingSprite]);
      } else if (currentSprite) {
        arriving.push([enemy, currentSprite]);
      }
    }
    // An enemy that is still arriving does not take the pointer from one with a fixed area.
    return findSpriteAt(battleScene, settled, gameX, gameY) ?? findSpriteAt(battleScene, arriving, gameX, gameY);
  }
}

function findSpriteAt(
  battleScene: BattleSceneView,
  candidates: readonly [EnemyPokemonView, SpriteSnapshot][],
  gameX: number,
  gameY: number,
): EnemyPokemonView | null {
  const underPointer = candidates.filter(([, snapshot]) => isInside(snapshot.area, gameX, gameY));
  // Where sprites overlap, prefer the one with an opaque pixel under the pointer.
  const opaque =
    underPointer.length > 1
      ? underPointer.find(([, snapshot]) => isOpaqueAt(battleScene, snapshot, gameX, gameY))
      : undefined;
  return (opaque ?? underPointer[0])?.[0] ?? null;
}

function snapshotVisibleSprite(enemy: EnemyPokemonView): SpriteSnapshot | null {
  const sprite: SpriteView | undefined = enemy.getSprite();
  if (!enemy.visible || !sprite?.visible) {
    return null;
  }
  const { x, y, width, height } = sprite.getBounds();
  return {
    area: { x, y, width, height },
    matrix: sprite.getWorldTransformMatrix(),
    textureKey: sprite.texture.key,
    frameName: sprite.frame.name,
    displayOriginX: sprite.displayOriginX,
    displayOriginY: sprite.displayOriginY,
  };
}

/** Whether two snapshots show the same species or form, standing in the same place at the same size. */
function hasSamePlacement(first: SpriteSnapshot, second: SpriteSnapshot): boolean {
  return (
    first.textureKey === second.textureKey
    && first.matrix.tx === second.matrix.tx
    && first.matrix.ty === second.matrix.ty
    && first.matrix.a === second.matrix.a
    && first.matrix.d === second.matrix.d
  );
}

function isOpaqueAt(battleScene: BattleSceneView, snapshot: SpriteSnapshot, gameX: number, gameY: number): boolean {
  const localPoint = snapshot.matrix.applyInverse(gameX, gameY);
  const alpha = battleScene.textures.getPixelAlpha(
    localPoint.x + snapshot.displayOriginX,
    localPoint.y + snapshot.displayOriginY,
    snapshot.textureKey,
    snapshot.frameName,
  );
  return (alpha ?? 0) > 0;
}
