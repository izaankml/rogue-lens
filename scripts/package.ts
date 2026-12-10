// Builds a release for the browser stores into `release/`: an extension zip for Chrome, Edge and
// Brave, one for Firefox, and a source zip of the committed tree, which Firefox Add-ons asks for
// because the code is bundled.
// Releases leave out personal links, the catch line follower and the local development server.
// `--allow-dirty` packages uncommitted changes, whose source the source zip then does not match.
// Outside a git checkout, such as an unpacked source zip, only the extension zip is built.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { realpathSync } from "node:fs";
import { mkdir, readFile, rm } from "node:fs/promises";
import { buildExtension, checkNoPersonalCode, projectPath, readVersion, TARGET_BROWSERS } from "./build-extension.ts";
import { writeZip } from "./zip.ts";

const runGit = (...gitArguments: string[]): string =>
  execFileSync("git", gitArguments, { cwd: projectPath("."), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

/** Whether the project folder is the top of a git checkout, rather than inside some other repository. */
function isGitCheckout(): boolean {
  try {
    return realpathSync(runGit("rev-parse", "--show-toplevel").trim()) === realpathSync(projectPath("."));
  } catch {
    return false;
  }
}

const allowDirty = process.argv.includes("--allow-dirty");
const inGitCheckout = isGitCheckout();
const uncommittedChanges = inGitCheckout ? runGit("status", "--porcelain", "--untracked-files=no").trim() : "";
if (uncommittedChanges && !allowDirty) {
  console.error("Commit these changes first, so the source zip matches the build:");
  console.error(uncommittedChanges);
  process.exit(1);
}

const version = await readVersion();
const releaseDirectory = projectPath("release");
const sourceZip = `${releaseDirectory}/rogue-lens-${version}-source.zip`;

await mkdir(releaseDirectory, { recursive: true });
await rm(sourceZip, { force: true });
const builtZips: string[] = [];
for (const browser of TARGET_BROWSERS) {
  const buildDirectory = `${releaseDirectory}/${browser}`;
  const extensionZip = `${releaseDirectory}/rogue-lens-${version}-${browser}.zip`;
  await rm(extensionZip, { force: true });
  await buildExtension({
    outputDirectory: buildDirectory,
    browser,
    personalBuild: false,
    includeDevelopmentMatches: false,
    watch: false,
  });
  const releaseManifest = await readFile(`${buildDirectory}/manifest.json`, "utf8");
  if (releaseManifest.includes("localhost")) {
    throw new Error("The release manifest must not match a local server");
  }
  await checkNoPersonalCode(buildDirectory);
  await writeZip(buildDirectory, extensionZip);
  builtZips.push(extensionZip);
}
if (inGitCheckout) {
  runGit("archive", "--format=zip", `--prefix=rogue-lens-${version}/`, "-o", sourceZip, "HEAD");
  builtZips.push(sourceZip);
}

for (const zipPath of builtZips) {
  const digest = createHash("sha256").update(await readFile(zipPath)).digest("hex");
  console.info(`${zipPath.slice(releaseDirectory.length + 1)}  sha256 ${digest}`);
}
