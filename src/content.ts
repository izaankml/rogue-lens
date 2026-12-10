import { watchBiomeNames } from "./biome-names.ts";
import { captureGameOnCreate } from "./capture-game.ts";
import { watchGame } from "./hover-tracker.ts";
import { LOG_PREFIX } from "./page-protocol.ts";
import { watchSettings } from "./page-settings.ts";
import { reportGameVersion, reportState } from "./page-status.ts";

/** The `package.json` version, which the build substitutes. */
declare const EXTENSION_VERSION: string;

watchSettings();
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
