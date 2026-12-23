# Store listings

Text and answers for publishing to the Chrome Web Store, Firefox Add-ons and Edge Add-ons. Upload `release/rogue-lens-<version>-chrome.zip` from `pnpm package` to the Chrome Web Store and Edge Add-ons, and `release/rogue-lens-<version>-firefox.zip` to Firefox Add-ons. See the README's Releasing section.

## Listing text

**Name:** Rogue Lens

**Summary** (the manifest description, 122 of the Chrome Web Store's 132 characters):

> Unofficial PokeRogue helper. Hover an enemy for its base stats and what catching it unlocks, or a starter for its natures.

**Description:**

> An unofficial helper for PokeRogue at pokerogue.net. Not affiliated with PokeRogue, Pagefault Games, Nintendo, Game Freak or The Pokémon Company.
>
> Hover an enemy in battle to see:
> • its species' base stats and base stat total
> • a wild Pokémon's rarity in the current biome
> • your starter's progress for its line: passive, egg moves, cost reduction, natures, shiny variants and candy
> • which perfect IVs and natures your starter and its evolutions still lack
>
> The extension also:
> • grays out the Poké Ball beside an enemy's name when catching it would unlock a new nature or IV, as the game does for new forms and shinies, and lists the unlocks when you hover it
> • colors a new nature or shiny after a catch by whether your starter or only its evolution gains it
> • labels your party with what a mint would unlock
> • shows each starter's unlocked natures on the starter select screen
> • highlights the biome choice most likely to lead to a Meltan in classic runs
>
> Settings let you turn each feature off, switch to a color-blind palette, move or resize the tooltip, and show it only while holding a key. The text follows the game's language in ten languages.
>
> Privacy: the extension collects nothing and sends nothing anywhere. It reads your save data from the open game tab only to draw its tooltips, and stores only its settings, in your browser. The source code is public under the AGPL-3.0 license.

**Category:** Chrome Web Store: Lifestyle, Games. Firefox Add-ons: Games & Entertainment. Edge Add-ons: Entertainment.

**Homepage:** https://github.com/izaankml/rogue-lens

**Support:** https://github.com/izaankml/rogue-lens/issues

**Privacy policy URL:** https://github.com/izaankml/rogue-lens/blob/main/PRIVACY.md

## Screenshots

The Chrome Web Store needs at least one 1280×800 or 640×400 screenshot, and accepts up to five. Capture them from the game with the browser window sized to 1280×800:

1. The enemy window over a wild Pokémon, with green, orange and red stat names.
2. The unlock list over a grayed-out Poké Ball.
3. The party screen labeled for a mint.
4. The settings page.
5. The enemy window with the color-blind palette.

The Chrome Web Store also asks for a 440×280 promotional tile. The 128 px icon is in `static/icons/icon-128.png`.

## Chrome Web Store privacy practices

**Single purpose:**

> Shows information from the player's own PokeRogue save next to the game's battle and menu screens: enemy base stats, starter progress, and what a catch or a mint would unlock.

**Permission justifications:**

- **storage:** Keeps the user's settings, such as which features are on and the tooltip size, in local extension storage.
- **Host permission (pokerogue.net, www.pokerogue.net, beta.pokerogue.net):** The content scripts run on the game's pages to read the running game's state and draw tooltips over it. The extension runs on no other site.

**Remote code:** No, I am not using remote code. All code is in the package.

**Data usage:** Select none of the data types. The extension reads the game's state in the open tab to draw tooltips, but collects, stores and transmits none of it. Certify all three statements: the data is not sold to third parties, not used or transferred for purposes unrelated to the single purpose, and not used or transferred to determine creditworthiness or for lending.

## Firefox Add-ons

- **Source code:** Firefox Add-ons asks for the source of bundled code. Upload `release/rogue-lens-<version>-source.zip`, with these build instructions:

  > Requires Node 24 or later and pnpm 10. Run `pnpm install --frozen-lockfile`, then `pnpm package --allow-dirty`. The built extension is in `release/firefox/`, and `release/rogue-lens-<version>-firefox.zip` is the uploaded package. The source zip is a `git archive` of the tagged commit.

- **License:** GNU Affero General Public License v3.0. If the form does not list it, choose a custom license and paste the text of `LICENSE`.
- **Platforms:** Desktop only. The tooltips need a pointer that can hover, so do not mark it compatible with Firefox for Android.
- **Data collection:** The manifest declares `data_collection_permissions: { "required": ["none"] }`, which Firefox Add-ons requires of new extensions.
- **Add-on ID:** `rogue-lens@izaankml`. Firefox Add-ons fixes the ID at the first upload, so it must not change.

## Edge Add-ons

Upload the same zip as for the Chrome Web Store, `release/rogue-lens-<version>-chrome.zip`. The privacy answers match the Chrome Web Store's: no personal data collected, privacy policy at the URL above.

## Notes for reviewers

Reviewers may ask about these, so the submission notes can say:

> The content script `content.js` runs in the page's main world at document_start because the game does not expose itself on `window`. It defines a setter for `domContainer` on `Object.prototype`, a property that only the Phaser game constructor assigns, receives the game instance from it, and removes the setter right away. It then reads game state each animation frame to draw tooltips. A second content script, `bridge.js`, runs in the isolated world, reads the settings from `storage.local`, and passes them to the page script through a `data-rogue-lens-settings` attribute on the root element. The background script only handles the keyboard shortcut and the toolbar badge. The only network request reads the game's own `locales/<language>/biomes.json` from the game's server.
