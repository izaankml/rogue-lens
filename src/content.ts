import { watchBiomeNames } from "./biome-names.ts";
import { captureGameOnCreate } from "./capture-game.ts";
import { watchCatchLine } from "./catch-line/follow.ts";
import { watchGame } from "./hover-tracker.ts";
import { LOG_PREFIX } from "./page-protocol.ts";
import { watchSettings } from "./page-settings.ts";
import { reportGameVersion, reportState } from "./page-status.ts";

/** The `package.json` version, which the build substitutes. */
declare const EXTENSION_VERSION: string;
watchSettings();
// Releases leave out blocks with this label.
personalBuild: {
  watchCatchLine();
}
reportState("waiting");
captureGameOnCreate(game => {
  console.info(`${LOG_PREFIX} v${EXTENSION_VERSION} attached to the game`);
  reportState("attached");
  const gameVersion = game.config?.gameVersion;
  if (gameVersion) {
    reportGameVersion(gameVersion);
  }
  watchGame(game);
});
watchBiomeNames();
