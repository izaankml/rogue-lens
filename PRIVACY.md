# Privacy policy

Rogue Lens is an unofficial browser extension for [pokerogue.net](https://pokerogue.net). This policy covers every version published from [this repository](https://github.com/izaankml/rogue-lens).

Last updated: 10 December 2026.

## Summary

The extension collects no data. It sends nothing to its developer or to anyone else, has no accounts, analytics, advertising or error reporting, and stores nothing but its own settings in your browser.

## What it reads

While a PokeRogue tab is open, the extension reads the following from the running game, in that tab only:

- your Pokédex and starter data: caught forms, genders and shinies, unlocked natures, IVs, abilities, passives, egg moves, cost reductions and candy
- the current battle: the enemy Pokémon, their species, levels, natures, abilities and IVs
- your items, to know whether you hold the IV Scanner
- the party screen and the reward you chose, to label slots for a mint
- the biome choice a Map offers
- the game's version and language setting

It uses this only to draw its tooltips and labels in that tab. It keeps none of it after the tab closes, writes none of it to storage, and sends none of it anywhere.

## What it changes in the game

It tints the Poké Ball next to an enemy's name, recolors the Nature label and the shiny (+) in the window shown after a catch, labels party slots when you choose a mint's target, and colors biome choices on the route to a Meltan. It never writes to your save data and never contacts the game's server on your behalf.

## What it stores

Its settings, such as which features are on and the tooltip size, in the browser's local extension storage (`storage.local`). The browser does not sync this storage to your account. Removing the extension removes the settings.

## Network requests

The extension reads the game's biome name files (`locales/<language>/biomes.json`) from the game's own server, the same files the game itself has just loaded, so that it can match biome names in your language. It makes no other network requests.

The toolbar menu links to community guides hosted on Google Docs. Your browser opens them only when you click one, and those sites' own privacy policies apply. The links carry no referrer.

## What the game's website can see

To read the game, part of the extension runs inside the page itself. The pokerogue.net page can therefore tell that the extension is installed: it can see the tooltip element and the `data-rogue-lens-*` attributes on the page's root element. Those attributes hold the extension's settings, its status, the game version and the last error message, and no personal data.

## Diagnostics

**Copy diagnostics** in the toolbar menu builds a short text and shows it to you before you share it: the extension version, your browser's name and major version, your operating system's name, the game version and language, the settings you changed from their defaults, and the last error message. It is copied only to your clipboard. Nothing is sent unless you paste it somewhere yourself.

## Permissions

- **storage**: to keep the settings.
- **Access to pokerogue.net, www.pokerogue.net and beta.pokerogue.net**: to run on the game's pages. The extension runs on no other site.

It does not request access to your tabs, history, cookies, downloads or any other site. On Firefox, the extension declares that it collects no data, and Firefox shows this when you install it.

## Changes

Changes to this policy are made in this repository, where its full history is public.

## Contact

Open an issue on the [GitHub repository](https://github.com/izaankml/rogue-lens/issues).
