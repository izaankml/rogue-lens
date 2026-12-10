// The terminal command the toolbar menu gives to search for a catch line in the battle on screen.

import type { SearchBattle, SearchEnemy } from "./protocol.ts";

/**
 * Where the battle search lives and where the browser saves session exports. They stay in the
 * extension's own pages and are never published to the game's page.
 */
export interface SearchFolders {
  toolsFolder: string;
  exportsFolder: string;
}

export const SEARCH_FOLDERS_STORAGE_KEY = "catchLineSearchFolders";

export const DEFAULT_SEARCH_FOLDERS: Readonly<SearchFolders> = {
  toolsFolder: "~/projects/pokerogue-endless-tools",
  exportsFolder: "~/Downloads",
};

/** Reads stored folders, with the default in place of any that is missing or blank. */
export function parseSearchFolders(value: unknown): SearchFolders {
  const stored = typeof value === "object" && value !== null ? (value as Partial<Record<string, unknown>>) : {};
  const folderOf = (key: keyof SearchFolders): string => {
    const folder = stored[key];
    return typeof folder === "string" && folder.trim() !== "" ? folder.trim() : DEFAULT_SEARCH_FOLDERS[key];
  };
  return { toolsFolder: folderOf("toolsFolder"), exportsFolder: folderOf("exportsFolder") };
}

/** A folder as a shell argument. A leading `~` stays unquoted so that the shell expands it. */
function shellFolder(folder: string): string {
  const homePrefix = folder === "~" ? "~" : folder.startsWith("~/") ? "~/" : "";
  const rest = folder.slice(homePrefix.length);
  if (/^[\w@%+=:,./-]*$/.test(rest)) {
    return folder;
  }
  return `${homePrefix}'${rest.replaceAll("'", "'\\''")}'`;
}

/**
 * Searches from the newest export in the exports folder, which the search rejects when it was
 * made at another wave.
 */
export function buildSearchCommand(battle: SearchBattle, enemy: SearchEnemy, folders: SearchFolders): string {
  const search = [
    "pnpm battle-search",
    `--catch ${enemy.slot}`,
    `--save ${shellFolder(folders.exportsFolder)}`,
    `--wave ${battle.waveIndex}`,
    ...(battle.switchStyle ? [] : ["--pre-switch none"]),
  ];
  return `cd ${shellFolder(folders.toolsFolder)} && ${search.join(" ")}`;
}
