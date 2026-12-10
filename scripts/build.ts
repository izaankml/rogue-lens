// Builds the extension for loading unpacked, into `dist/` for Chrome, Edge and Brave and into
// `dist-firefox/` for Firefox: your own build, with the links in `personal-links.json` if that file
// exists, and the catch line follower. `--watch` rebuilds on change and also runs the extension on a
// locally served copy of the game. Releases come from `scripts/package.ts` instead.

import { buildExtension, projectPath, TARGET_BROWSERS, type TargetBrowser } from "./build-extension.ts";

const watch = process.argv.includes("--watch");

// The Chrome build keeps the `dist/` path, since an unpacked extension's ID, and the storage
// that goes with it, follow its folder.
const OUTPUT_DIRECTORIES: Record<TargetBrowser, string> = {
  chrome: "dist",
  firefox: "dist-firefox",
};

for (const browser of TARGET_BROWSERS) {
  await buildExtension({
    outputDirectory: projectPath(OUTPUT_DIRECTORIES[browser]),
    browser,
    personalBuild: true,
    includeDevelopmentMatches: watch,
    watch,
  });
}
