# Rogue Lens

An unofficial browser extension for [pokerogue.net](https://pokerogue.net). It is not affiliated with PokeRogue, Pagefault Games, Nintendo, Game Freak or The Pokémon Company.

The extension reads your save data from the running game and shows it where you need it. It sends nothing anywhere and stores nothing but its own settings: see [PRIVACY.md](PRIVACY.md).

## What it shows

Hovering an enemy Pokémon's sprite in battle shows:

- in the top left corner, a wild Pokémon's rarity in the current biome at the current time of day, from Common to Ultra Rare, or from Boss to Boss Ultra Rare for a boss, as the Pokédex names them; when the biome lists only another stage of its line, the rarity is that stage's, and a Pokémon from a Mystery Encounter or from outside the biome's list shows none
- its species' own base stats and base stat total, without items such as vitamins or Shuckle Juice, challenges such as Flip Stat, or the halving in Spliced Endless; a fusion averages both species
- its starter's progress: passive, egg moves, cost reduction, natures, shiny variants, and candy against the price of a same-species egg

The area to hover is the one the enemy covers at rest, as recorded while the game waits for your command. It stays the same through the turn's animations, so the window does not switch to the other enemy of a double battle under a still pointer.

The game saves IVs and natures for each species of a line separately. Catching a Pokémon saves its nature to its own species and every earlier stage, but its IVs only to the starter; evolving one of your Pokémon saves both to the species it evolves into. Each stat name and the Natures count are colored by how far through the line that progress is complete. The color-blind palette in the settings uses blue, yellow and pink in place of green, orange and red.

- **Green**: the starter and every later stage of its line have a perfect 31 IV in the stat, or every nature.
- **Orange**: the starter has it, but at least one later stage does not.
- **Red**: the starter does not have it.

In the enemy window, the Natures color covers only the stages a catch saves its nature to: the enemy's own and every earlier one. A Wormadam shows green once Burmy and Wormadam have every nature, even if Mothim does not. The count is the starter's, except in orange, where it is that of the enemy's own stage, or of an earlier stage if the enemy's own is complete. Hovering a Charizard whose starter Charmander has every nature can then show 18/25 for Charizard.

Trainer Pokémon, gym leaders' included, cannot be caught, so they show base stats only, with white stat names. Stat names are also white when you have not caught the line's starter.

The game grays out the Poké Ball next to an enemy's name when catching it would unlock a new form, gender, shiny tier or ability. The extension grays it out for a new nature as well, for a perfect 31 IV your starter does not have yet, and, while you hold the IV Scanner, for any IV higher than your starter's.

Hovering a grayed-out Poké Ball lists the kinds of unlock the catch would bring, one line each: Shiny, Gender, Form, Ability or Hidden Ability, Nature and IV. It names the kind only, not the exact nature, form or IV. A shiny keeps its tier, Shiny (Rare) or Shiny (Epic), since the shiny icon beside the name shows it too. The list appears in a window like the game's own tooltips, such as the one that shows an enemy's generation when you hover its name.

- **Green**: the starter gains it.
- **Orange**: the starter already has it, but this later stage of the line does not.

Abilities and IVs are saved to the starter, so they are always green. The list reads "Nothing new" when the game grays out the Poké Ball for a form that a catch cannot unlock. A trainer's Pokémon shows no list.

After a catch, the game shows the caught Pokémon in a window beside the field and colors its Nature label blue when the caught species lacks the nature. It also shows a blue (+) beside the shiny icon when the species lacks that shiny tier. The extension colors both instead by who gains the nature or shiny, which the catch saves to the caught species and every earlier stage of its line:

- **Green**: the starter gains it.
- **Orange**: the starter already has it, but a later stage up to the caught Pokémon does not.

The label keeps the game's color when every stage already has the nature. The (+) also appears, in the same colors, for a non-shiny catch of a species you have only caught shiny.

After you choose a mint as a reward, the party screen labels each slot in place of its HP bar, the way the game labels slots for a TM:

- **New Nature** in green: the mint unlocks the nature for a starter in the Pokémon's line.
- **New Nature** in orange: the starter already has the nature, but a later stage up to this Pokémon does not.
- **Owned**: every stage up to this Pokémon already has the nature.
- **No effect**: the Pokémon already has the mint's nature.

Cancelling the party screen returns you to the rewards with the mint unspent. A slot keeps its HP bar when the game would unlock nothing, because the line's first stage has never been caught. For a fusion, only the first species' line counts.

In a classic run, until the Pokédex counts Meltan as fought, the biome choice that a Map offers colors the biome with the best chance of leading to a fight with one. The color is the one the game gives special Mystery Encounter choices: green in the modern theme, gold in the legacy one. Meltan never appears in the wild; only Scientist trainers carry it, they appear only in the Laboratory, the Desert and the Ancient Ruins, and their Meltan begins to evolve at wave 69.

The ranking comes from a simulation of the game's rules: random trainer waves, the Mysterious Challengers encounter, Scientist parties and evolution, with the best biome taken at every later fork. `src/meltan-route.ts` holds the resulting value of each biome at each ten-wave stage of a run, which `pnpm simulate-meltan-route` prints from `scripts/simulate-meltan-route.ts`. In practice it steers you along Plains → Grassy Field → Tall Grass → Cave → Laboratory for waves 51 to 60, and through Badlands → Desert → Ancient Ruins when the Cave does not offer the Laboratory. It works from any biome, including one a Mystery Encounter teleported you to.

Biomes within 2% of the best are colored as well, unless the settings turn that off. When no offered biome still reaches a Scientist before Meltan evolves, none is colored.

On the starter select screen, hovering a caught starter shows how many of the 25 natures it has unlocked, colored green, orange or red by its whole line. The tooltip stays hidden while a menu, filter dropdown or message covers the grid.

The tooltip uses the game's current window type and UI theme (modern or legacy). It stays hidden while one of the game's own tooltips is shown, such as an item's. The Poké Ball tint, the Nature label and shiny (+) after a catch, the mint labels and the biome choice colors are the only things the extension changes in the game, and it never writes to your save.

The extension's own text follows the game's language in English, German, Spanish, French, Italian, Brazilian Portuguese, Japanese, Korean and both forms of Chinese, using the game's own terms where it has them. Other languages show English.

## Toolbar menu and settings

Clicking the extension's toolbar button opens a menu with:

- whether the extension is working in the current tab, and the game version it found
- a switch that turns the extension on or off, which the keyboard shortcut <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>H</kbd> also does; the toolbar button reads "off" while it is off
- **Settings**, and **Copy diagnostics** for bug reports
- links to community guides

Chrome hides new extensions in its puzzle-piece menu; pin this one there to keep the button in the toolbar.

The settings page can:

- turn each feature on or off: the enemy window and each of its two sections, the extra Poké Ball tint, the unlock list, the nature and shiny colors after a catch, the mint labels, the starter select natures and the Meltan route, with or without biomes within 2% of the best
- switch to the color-blind palette, or keep the extension's text in English
- place the tooltip next to the pointer or in a corner of the game, set its size, add a delay before it shows, or show it only while you hold Ctrl or Alt
- hide the guide links, log details to the console for a bug report, and reset everything

Settings take effect at once in an open game tab. They are kept in the browser's local extension storage, which the browser does not sync.

## Install

Until the store listings are approved, install a release by hand:

1. From the [releases page](https://github.com/izaankml/rogue-lens/releases), download `rogue-lens-<version>-chrome.zip` for Chrome, Edge or Brave, or `rogue-lens-<version>-firefox.zip` for Firefox, and unzip it.
2. **Chrome 121+, Edge, Brave:** open `chrome://extensions`, turn on Developer mode, choose **Load unpacked**, and select the unzipped folder.
3. **Firefox 140+:** open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `manifest.json` in the unzipped folder. Temporary add-ons are removed when Firefox restarts.

Reload the game tab afterwards. The toolbar menu then says the extension is working, and the DevTools console shows `[rogue-lens] v<version> attached to the game`.

## Development

Building needs Node 24 or later and pnpm.

```sh
pnpm install
pnpm typecheck
pnpm build
```

`pnpm build` writes your own build to `dist/` for Chrome, Edge and Brave and to `dist-firefox/` for Firefox, which you load unpacked as above. The two differ only in their manifests: `static/manifest.json` holds the keys of both browsers, and the build keeps those each browser reads, since each warns about the keys only the other reads. Chrome runs `background.service_worker`, and Firefox runs `background.scripts` in its place. `pnpm watch` rebuilds on change and also runs the extension on a copy of the game served at `http://localhost:8000`; reload the extension and the game tab to pick up a new build. The version comes from `package.json`, which the build writes into the manifest and the console line, so the extensions page and the console both show which build is loaded.

### Personal guide links

To list your own guides in the toolbar menu without publishing them, put them in `personal-links.json` at the repository root. The file is ignored by git, read by `pnpm build` and `pnpm watch`, and left out of releases. Links with the same `section` are listed together, before the public guides, and each `url` must start with `https://`:

```json
[
  {
    "section": "Endless",
    "title": "My run plan",
    "description": "Team and roadmap",
    "url": "https://example.com/my-plan"
  }
]
```

The public guides live in `src/extension/guide-links.ts`.

### Catch line follower

Your own build also follows a catch line found by the battle search in [pokerogue-endless-tools](https://github.com/izaankml/pokerogue-endless-tools). Releases leave it out: it needs that project's search, and it hands data from your save to the page script through a page attribute, which the privacy rules below forbid in a release.

In a wild double battle, the toolbar menu lists the steps to start a search: the save slot to export from Manage Data, then a command for each enemy, with a Copy button, to paste into a terminal:

```sh
cd ~/projects/pokerogue-endless-tools && pnpm battle-search --catch 2 --save ~/Downloads --wave 5240
```

It searches from the newest session export in the downloads folder and stops if that export is from another wave. In the Set battle style it adds `--pre-switch none`. The menu also names the game version the PokeRogue checkout must be on. Both folders are set on the settings page under **Catch line**; they stay in the extension's own pages and are never written to the game's page.

Load the `battle-search.line.json` the search writes on the settings page, under **Catch line**. Then refresh the game and choose Continue. On the line's wave, a small panel in the game's tooltip window at the top of the game shows:

- before turn 1, the answer to each switch prompt and who to send in
- on each turn, every command, with the move's name in the game's language, a Terastallization as "Tera +", and the target by name
- after a faint, who to send in
- after the last turn, to throw a Master Ball at the Pokémon to catch

The panel disappears as soon as the battle ends, once no enemy is left on the field.

The game's own menus color what to choose, as the Meltan route colors a biome: green, or gold in the legacy theme. That covers Fight, Pokémon or Ball in the command menu, the move, the target's name in its HP bar, the Pokémon's name on the party screen, and Yes or No at the switch prompts. Each text gets its own color back once it is no longer the choice. The Terastallize button has no text, so its dark border is drawn in the same color instead.

The battle's rolls are fixed by the save, so as each turn's commands are first asked for, the follower compares the HP and boss shields of the Pokémon on the field with those the search recorded. A difference means a command went in differently from the line, and the panel says which Pokémon differs and to refresh and start over. The panel also notes when the line was found on another game version than the one running. The settings page places the panel at the top left, center or right of the game. The panel holds at most three lines and is drawn at about two thirds of the game's UI scale, whatever the tooltip size setting, so it ends above the enemy HP bars.

The code lives in `src/catch-line/`, and each call into it sits in a block labeled `personalBuild:`, which `pnpm package` drops. `pnpm package` also fails if any of the follower's code is left in the release.

### Releasing

The version follows [semantic versioning](https://semver.org): the patch number for fixes, the minor number for new features, and the major number for a change that removes a feature or setting or makes one work differently enough that users must adapt. Between two pushes, the version rises once, by the largest change among them. Browsers accept only dot-separated numbers in an extension's version, so a version has no pre-release suffix such as `-beta.1`.

Bump the version in `package.json`, commit, then run:

```sh
pnpm package
```

It writes to `release/`:

- `rogue-lens-<version>-chrome.zip`, the extension to upload to the Chrome Web Store and Edge Add-ons
- `rogue-lens-<version>-firefox.zip`, the extension to upload to Firefox Add-ons
- `rogue-lens-<version>-source.zip`, the committed source, which Firefox Add-ons asks for because the code is bundled

Attach all three to a GitHub release. A release build leaves out personal links, the catch line follower and the local development server. Each zip is the same byte for byte each time it is built from the same source, so anyone can rebuild a release and compare checksums; the script prints each zip's checksum. It refuses to run with uncommitted changes, since the source zip would not match the build; `pnpm package --allow-dirty` packages them anyway. [STORE.md](STORE.md) has the text and answers for each store's listing.

The icon is pixel art drawn by `scripts/generate-icons.ts`. To change it, edit the drawing there and run `pnpm generate-icons`, which rewrites the PNGs in `static/icons/`.

### Privacy rules for changes

The extension's privacy promise holds only while every change keeps it:

- No network requests except reading the game's own files from the game's own server, as the biome names are read.
- No analytics, error reporting services, remote configuration or remote code.
- Settings stay in `storage.local`, never `storage.sync`.
- No new permissions or host permissions without a reason a user would agree with, recorded in [PRIVACY.md](PRIVACY.md) and [STORE.md](STORE.md).
- Nothing from the save goes into diagnostics, logs a user is asked to share, or the page attributes the extension writes.

## How it works

The game does not expose itself on `window`, so the content script runs in the page's own JavaScript context before any page script (`world: "MAIN"`, `run_at: "document_start"`). It installs a setter on `Object.prototype` for `domContainer`, a property that only the Phaser `Game` constructor assigns. The first assignment hands over the game instance, and the setter removes itself. From there the extension reads the `battle` scene each frame, hit-tests the pointer against the enemy sprites or the starter select grid cells, and draws the tooltip as a DOM element over the canvas. The tooltip's frame is the texture of the game's own tooltip window, whose key carries a `_legacy` suffix in the legacy theme.

Extension APIs are not available in the page's context, so a second content script, the bridge, runs in the extension's isolated world on the same pages. It reads the settings from storage, writes them as JSON to a `data-rogue-lens-settings` attribute on the page's root element, and dispatches a `rogue-lens-settings` event, which the page script listens for. The page script reports its state, the game version, its text language and its last error the same way, in `data-rogue-lens-*` attributes that the bridge reads when the toolbar menu asks. The page can see and change these attributes, so the bridge only ever shows what it reads there as text. `src/page-protocol.ts` lists them.

The reward screen stays open beneath the party screen while you choose a reward's target, with its cursor still on the chosen reward. When that reward is a mint, the extension writes the labels into each party slot's description text, the one the game fills with "Able" or "Not able" for a TM. The game builds new slots each time the party screen opens, so the labels never outlast it.

A menu option carries only its label, in the player's language, so the extension reads the biome name files the game loads (`locales/<language>/biomes.json`) to tell which biome each label names. It wraps the option menu's `show` method, and when the biome choice opens the menu, sets the highlight color on the route's options just before the game draws them.

The game keeps the player's language in `localStorage` under `prLang` and reloads the page when it changes, so the page script reads it once. `src/messages.ts` holds the extension's text in each language.

## When a game update breaks it

The extension depends on property and method names inside the game. Every one it uses is declared in `src/game-types.ts`, and mirrored game enums live in `src/constants.ts`. If the tooltip stops appearing, the toolbar menu shows the last error, and the console shows one `[rogue-lens]` error for each distinct failure; compare the named member against the current game source. The game itself keeps running either way. If the toolbar menu keeps saying it is waiting for the game while the game is open, the hook on `domContainer` no longer fires.

The Meltan route has no error to show when it goes stale. When an update changes biome links, trainer chances, the Scientist's species pool, trainer levels or Meltan's evolution, update the matching rules in `scripts/simulate-meltan-route.ts`, run `pnpm simulate-meltan-route`, and paste its output over `ROUTE_VALUES`.

## License

[GNU Affero General Public License v3.0 only](LICENSE), the same license as PokeRogue.
