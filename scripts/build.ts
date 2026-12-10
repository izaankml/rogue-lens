// Builds the extension into `dist/` for loading unpacked: your own build, with the links in
// `personal-links.json` if that file exists. `--watch` rebuilds on change and also runs the
// extension on a locally served copy of the game. Releases come from `scripts/package.ts` instead.

import { buildExtension, projectPath } from "./build-extension.ts";

const watch = process.argv.includes("--watch");

await buildExtension({
  outputDirectory: projectPath("dist"),
  includePersonalLinks: true,
  includeDevelopmentMatches: watch,
  watch,
});
