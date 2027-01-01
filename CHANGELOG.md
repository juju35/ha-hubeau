# Changelog

## 1.1.0 - 2026-12-31

### Features
- Compare dated nitrate and pesticide results from the selected drinking water network

### Fixes
- The usages of a drought order stay unfolded when a value changes, and the dashboard no longer jumps back up then.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.
- The card shows faster the first time after an update, away from home above all: Home Assistant now sends the files of the integration compressed, 30 KB instead of 100 KB

## 1.0.4 - 2026-12-27

### Fixes
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.3 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.
- The keyboard focus stays on its button when the card is drawn again.

## 1.0.2 - 2026-12-22

### Performance
- The card looks at the entities of its place only, not at the whole home for each of its changes.
- The tap water analyses, several megabytes for some networks, are read without holding Home Assistant back.

## 1.0.1 - 2026-12-22

### Fixes
- The integration has its logo beside its icon in Home Assistant, and the README shows the logos of what it works with.

## 1.0.0 - 2026-12-22

### Features
- **The water around a place** in France, set up from the interface with the nearest stations found by themselves: level, flow and trend of the river, flood vigilance, tap water analysis, groundwater, drought restrictions.
- **Your alert level**: a sensor turns on when the river reaches it.
- **Groundwater for the season**: very low to very high, against the same weeks of the past years.
- **Hub'Eau Card** (`custom:hubeau-card`): a cross-section of the ground where the river and the groundwater stand at their real level; a tap on a label opens its detail.
- **Hub'Eau Mini Card** (`custom:hubeau-mini-card`): the water on two lines, with a zoom to the full card.
- Illustrated header with a river under its bridge, night with a dark theme, 22 languages.
