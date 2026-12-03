# Transport & Co.

A Transport Tycoon Deluxe style transport game that runs in the browser as one HTML file. Build roads and railways, run buses, trucks and trains between towns and industries, and grow a company against rival firms.

Play it: open `dist/transport-co.html` in a browser, or the published Claude artifact.

## What's in the game

- Random maps from a seed in four climates, each with its own industries and cargo (22 cargo types). Water, rivers, size up to 320 x 320, and English, Swedish, German, French or silly town names
- Roads, one-way roads, bus and truck stops with several bays, depots, railway track, level crossings, signals, electrification, multi-tile stations, docks, shipyards, small and city airports, bridges, tunnels, raising and lowering land, demolishing houses and trees, undo
- Buses, trucks for every cargo, locomotives with wagons for every cargo, ships (ferries, freighters, bulk carriers, oil tankers) and aircraft (propeller, mail, jets)
- Trains several tiles long that reserve track; block signals and path signals; passing loops; stuck trains are reported
- Industry chains per climate; snow towns need food and desert towns need water to grow; oil rigs at sea
- Fleet window with orders per stop (load what's available, full load, no loading), start, stop, clone, refit, autorenew and autoreplace
- Town councils that rate your company, advertising and tree planting; rival companies that build roads, railways, tanker and air routes; buying shares and taking rivals over
- Finances, loans, inflation, graphs, cargo payment chart, news, objectives, scenarios, retirement with a score and high-score table
- Breakdowns for every vehicle, with emergency landings for planes
- A modern look: lighting and shadows, living water, swaying trees, smoke, day and night, glass panels, an icon dock, light and dark mode
- Save slots, autosave, export and import, cloud saves in your Claude account, online races on a shared map, settings with music, a first-game tutorial, a minimap, follow a vehicle, keyboard shortcuts, and a desktop layout

## Layout

```
src/engine/   TypeScript game rules, no DOM: economy, vehicles, map generation, terrain,
              roads, rail signals, stations, orders, events, saves, AI rivals, sound
src/game/     The playable game in plain JS, joined in the order listed in scripts/build.mjs:
              a-state (state, vehicles, ticks), a2-rail (track reservation, signals),
              a3-content (climates, ships, aircraft, one-way roads), b-render (drawing),
              c-ui (input, tools, windows), c2-fleet (orders, fleet), c3-tools (settings,
              saves, undo), c4-vehicles (start/stop, renew, refit, stations), c5-world
              (towns, rivals, shares, scenarios), c6-polish (tutorial, minimap, keys), c7-online (cloud saves, races), c8-industry (industry growth), c9-towns (towns rebuilt over the years),
              d-main (menus, main loop, demos), e-tests (the test suite)
scripts/      build.mjs makes dist/transport-co.html, test.mjs runs the tests headless
dist/         The built game, ready to open or publish
docs/         roadmap.html: what works and the update list
```

## Build and test

```
npm install
npx playwright install chromium   # first time only
npm run build
npm test
```

The test suite also runs inside the game: Menu, then Test panel, then Run all tests. The test panel also has demo buttons that build a working line for each kind of transport.

`npm run typecheck` checks the engine modules with TypeScript.

## iOS app

The game also builds as an iPhone and iPad app with Capacitor. `npm run ios` prepares the Xcode project in `ios/`. GitHub Actions builds it on a Mac for every push (see `.github/workflows/ios.yml`) and can send it to TestFlight once the App Store Connect secrets are set. Saves in the app are mirrored to files in the app's Documents folder, and buildings, income and crashes give haptic feedback.
