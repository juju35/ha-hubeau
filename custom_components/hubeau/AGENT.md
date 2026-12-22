# Hub'Eau Integration — Agent Context

## Purpose
Follows the water around a place in France from public open data, without a key: river level and flow, flood vigilance,
tap water analysis, groundwater, drought restrictions. Ships its own Lovelace cards, served by the integration.

## Architecture

```
custom_components/hubeau/
├── __init__.py        # Setup; removes the entities of a source the options no longer follow
├── api.py             # aiohttp client of every service (WaterApi); ApiError never carries the address of a request
├── geo.py             # Distances, nearest vigilance section
├── analysis.py        # Pure functions: trend, state of the tap water, groundwater against the season
├── coordinator.py     # One coordinator per place; each source has its interval and keeps its last answer for a while
├── entity.py          # Base entity (one device per town)
├── sensor.py          # SENSORS: one description per sensor, with its source
├── binary_sensor.py   # River over your alert level (only with a level set)
├── config_flow.py     # Place, then stations; the same lists in the options
├── diagnostics.py     # What is followed and the last answers, the position left out
├── frontend.py        # Serves the card and registers the dashboard resource
├── const.py           # Constants, VERSION
├── icons.json / strings.json / translations/*.json / brand/
└── frontend/hubeau-card.js   # Vanilla JS cards (hubeau-card, hubeau-mini-card), one classic script, no build
```

## Rules
- The position of the home stays out of the log, the errors and the diagnostics: an error gives the service and the status only.
- A failing or malformed answer costs its own source, never the others.
- A town (INSEE code) is the unique id of an entry.
- The card finds its entities by `translation_key` in the entity registry: a renamed key breaks it.
- The services, their units and their traps are in « Data sources » of the repository's `CLAUDE.md`.

## Release
The version is in `manifest.json`, `const.py` and `HUBEAU_CARD_VERSION`; see `CLAUDE.md`.
