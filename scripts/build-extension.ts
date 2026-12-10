import { access, cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { parseGuideLinks } from "../src/extension/guide-links.ts";

export const projectPath = (relativePath: string): string =>
  fileURLToPath(new URL(`../${relativePath}`, import.meta.url));

const readJson = async (relativePath: string): Promise<unknown> =>
  JSON.parse(await readFile(projectPath(relativePath), "utf8"));

/** Guide links for the developer's own builds, kept out of the repository and out of releases. */
const PERSONAL_LINKS_FILE = "personal-links.json";

/** The label of code blocks that only personal builds keep. */
const PERSONAL_BUILD_LABEL = "personalBuild";

/** A locally served copy of the game, which only development builds run on. */
const DEVELOPMENT_MATCHES = ["http://localhost:8000/*"];

/** The browser a build is for. Edge and Brave load the Chrome build. */
export type TargetBrowser = "chrome" | "firefox";

export const TARGET_BROWSERS: readonly TargetBrowser[] = ["chrome", "firefox"];

export interface BuildOptions {
  outputDirectory: string;
  /** The browser whose manifest keys the build keeps. */
  browser: TargetBrowser;
  /**
   * The developer's own build: adds the links in `personal-links.json` to the popup, if that file
   * exists, and the catch line follower. Releases leave both out.
   */
  personalBuild: boolean;
  /** Runs the content scripts on a locally served copy of the game as well. */
  includeDevelopmentMatches: boolean;
  watch: boolean;
}

interface ContentScriptEntry {
  matches: string[];
}

/** `static/manifest.json`, which holds the keys of every target browser. */
type Manifest = Record<string, unknown> & {
  content_scripts: ContentScriptEntry[];
  background: { service_worker: string; scripts: string[] };
};

/** Keeps the manifest keys the browser reads, since each browser warns about the keys only the other reads. */
function manifestFor(manifest: Manifest, browser: TargetBrowser): Record<string, unknown> {
  const browserManifest: Record<string, unknown> = { ...manifest };
  if (browser === "chrome") {
    browserManifest.background = { service_worker: manifest.background.service_worker };
    delete browserManifest.browser_specific_settings;
  } else {
    // Firefox runs background scripts in place of a service worker.
    browserManifest.background = { scripts: manifest.background.scripts };
    delete browserManifest.minimum_chrome_version;
  }
  return browserManifest;
}

/** The extension's version, from `package.json`. */
export async function readVersion(): Promise<string> {
  const { version } = (await readJson("package.json")) as { version: string };
  return version;
}

export async function buildExtension(options: BuildOptions): Promise<void> {
  const { outputDirectory } = options;
  const version = await readVersion();
  // `package.json` holds the version, which the manifest and the page script's console line show.
  const manifest = (await readJson("static/manifest.json")) as Manifest;
  if (options.includeDevelopmentMatches) {
    for (const contentScript of manifest.content_scripts) {
      contentScript.matches = [...contentScript.matches, ...DEVELOPMENT_MATCHES];
    }
  }
  const personalLinks = options.personalBuild ? await readPersonalLinks() : [];

  // Starting from an empty folder keeps files from an earlier build out of this one.
  await rm(outputDirectory, { recursive: true, force: true });
  await mkdir(outputDirectory, { recursive: true });
  const browserManifest = { ...manifestFor(manifest, options.browser), version };
  await writeFile(`${outputDirectory}/manifest.json`, `${JSON.stringify(browserManifest, null, 2)}\n`);
  await cp(projectPath("static"), outputDirectory, {
    recursive: true,
    filter: sourcePath => !sourcePath.endsWith("manifest.json"),
  });

  const buildOptions: esbuild.BuildOptions = {
    entryPoints: {
      // Runs in the page's own JavaScript context.
      content: projectPath("src/content.ts"),
      // Runs in the extension's isolated world on the same pages.
      bridge: projectPath("src/extension/bridge.ts"),
      background: projectPath("src/extension/background.ts"),
      popup: projectPath("src/extension/popup.ts"),
      options: projectPath("src/extension/options.ts"),
    },
    outdir: outputDirectory,
    bundle: true,
    // Content scripts run as classic scripts, not modules.
    format: "iife",
    target: "es2022",
    logLevel: "info",
    define: {
      EXTENSION_VERSION: JSON.stringify(version),
      PERSONAL_GUIDE_LINKS: JSON.stringify(personalLinks),
    },
    // Releases leave out each block labeled `personalBuild:`, and so the modules only those blocks use.
    dropLabels: options.personalBuild ? [] : [PERSONAL_BUILD_LABEL],
  };
  if (options.watch) {
    const buildContext = await esbuild.context(buildOptions);
    await buildContext.watch();
  } else {
    await esbuild.build(buildOptions);
  }
}

/** Text that only the catch line follower's code contains. */
const PERSONAL_CODE_MARKERS = ["catch-line", "catchLine", "CatchLine", "SearchBattle", "battle-search"];

/** Throws if a script in the build holds code that only personal builds should. */
export async function checkNoPersonalCode(outputDirectory: string): Promise<void> {
  for (const fileName of await readdir(outputDirectory)) {
    if (!fileName.endsWith(".js")) {
      continue;
    }
    const contents = await readFile(`${outputDirectory}/${fileName}`, "utf8");
    const marker = PERSONAL_CODE_MARKERS.find(text => contents.includes(text));
    if (marker) {
      throw new Error(`${fileName} holds personal-build code ("${marker}"), which releases must leave out`);
    }
  }
}

async function readPersonalLinks(): Promise<unknown[]> {
  const filePath = projectPath(PERSONAL_LINKS_FILE);
  try {
    await access(filePath);
  } catch {
    return [];
  }
  const links = parseGuideLinks(JSON.parse(await readFile(filePath, "utf8")), PERSONAL_LINKS_FILE);
  console.info(`Adding ${links.length} personal guide links from ${PERSONAL_LINKS_FILE}`);
  return links;
}
