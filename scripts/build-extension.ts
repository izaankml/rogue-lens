import { access, cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { parseGuideLinks } from "../src/extension/guide-links.ts";

export const projectPath = (relativePath: string): string =>
  fileURLToPath(new URL(`../${relativePath}`, import.meta.url));

const readJson = async (relativePath: string): Promise<unknown> =>
  JSON.parse(await readFile(projectPath(relativePath), "utf8"));

/** Guide links for the developer's own builds, kept out of the repository and out of releases. */
const PERSONAL_LINKS_FILE = "personal-links.json";

/** A locally served copy of the game, which only development builds run on. */
const DEVELOPMENT_MATCHES = ["http://localhost:8000/*"];

export interface BuildOptions {
  outputDirectory: string;
  /** Adds the links in `personal-links.json` to the popup, if that file exists. */
  includePersonalLinks: boolean;
  /** Runs the content scripts on a locally served copy of the game as well. */
  includeDevelopmentMatches: boolean;
  watch: boolean;
}

interface ContentScriptEntry {
  matches: string[];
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
  const manifest = (await readJson("static/manifest.json")) as Record<string, unknown> & {
    content_scripts: ContentScriptEntry[];
  };
  if (options.includeDevelopmentMatches) {
    for (const contentScript of manifest.content_scripts) {
      contentScript.matches = [...contentScript.matches, ...DEVELOPMENT_MATCHES];
    }
  }
  const personalLinks = options.includePersonalLinks ? await readPersonalLinks() : [];

  // Starting from an empty folder keeps files from an earlier build out of this one.
  await rm(outputDirectory, { recursive: true, force: true });
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(`${outputDirectory}/manifest.json`, `${JSON.stringify({ ...manifest, version }, null, 2)}\n`);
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
  };
  if (options.watch) {
    const buildContext = await esbuild.context(buildOptions);
    await buildContext.watch();
  } else {
    await esbuild.build(buildOptions);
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
