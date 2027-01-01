# ha-hubeau

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-hubeau/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-hubeau/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-hubeau/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-hubeau/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-hubeau/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-hubeau/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-hubeau)](https://github.com/juju35/ha-hubeau/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-hubeau/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/custom_components/hubeau/brand/icon.png" alt="Hub'Eau" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-hubeau">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://hubeau.eaufrance.fr"><img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/images/hubeau.png" alt="Hub'Eau" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.vigicrues.gouv.fr"><img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/images/vigicrues.png" alt="Vigicrues" height="48"></a>&nbsp;&nbsp;
  <a href="https://vigieau.gouv.fr"><img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/images/vigieau.png" alt="VigiEau" height="48"></a>
</p>

Home Assistant integration that follows **the water around your home** in France: the level and flow of the river with its
flood vigilance, the analysis of the tap water, the depth of the groundwater and the drought restrictions, from public
open data and without any account. With a **Lovelace card** that shows them all in one cross-section of the ground.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-hubeau&category=integration)

| Card | Type | What it shows |
|---|---|---|
| [Hub'Eau](#screenshots) | `custom:hubeau-card` | A cross-section where the river and the groundwater stand at their real level; a tap on a label opens its detail: the river over 48 h, the tap water analysis, the groundwater over 12 months, the restrictions. |
| [Hub'Eau mini](#mini-card) | `custom:hubeau-mini-card` | The water on two lines, with a zoom to the full card. |

| Card | Mini card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/card.png" alt="The river rising" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/mini.png" alt="Mini card" width="400"> |

## Features

- **River**: level, flow and trend of the nearest station, every 15 minutes, with **your own alert level** and the past floods as marks
- **Flood vigilance**: green, yellow, orange or red, for the section of the river your station is on
- **Tap water**: compliant or not at the last sample, with nitrates, chlorine, hardness, pH, *E. coli*, pesticides and their limits. Expand nitrates or pesticides for up to 12 samples per parameter over 400 days on this network. Signed differences compare consecutive measurements in the same unit. Laboratory bounds and wordings are shown as published and excluded from differences.
- **Groundwater**: its depth, and whether it is low or high **for the season**, against the same weeks of the past years
- **Drought**: the level of restriction of your address, the usages concerned and the link to the order
- **The card**: one cross-section with the river, the well, your house and its trees; the water moves with the readings; the header's river too, and night comes with a dark theme
- **Mini card**: two lines, a zoom button opens the full card in place
- Nearby stations found by themselves, everything set up from the interface, 22 languages, no account and no key

## Prerequisites

- Home Assistant 2025.8 or later
- A place in France
- Internet access to `hubeau.eaufrance.fr`, `www.vigicrues.gouv.fr`, `api.vigieau.gouv.fr` and `geo.api.gouv.fr`

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-hubeau&category=integration)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-hubeau` — Type: **Integration**
3. Open **Hub'Eau** and click **Install**
4. Restart Home Assistant

### Manual

1. Download `hubeau.zip` from the [latest release](https://github.com/juju35/ha-hubeau/releases/latest)
2. Extract it to `/config/custom_components/hubeau/`
3. Restart Home Assistant and add the **Hub'Eau** integration
<!-- ha-marketplace:exclude-end -->

## Configuration

[![Add integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=hubeau)

**Settings → Devices & services → Add integration → Hub'Eau**, then:

1. the **place**: your home by default, or any point of the map in France;
2. **what to follow** around it: the river station, the tap water network and the groundwater station, the nearest first. Choose — to leave one out.

The flood vigilance and the drought restrictions need no choice. Add the integration again for another town.

### Options

| Option | Description |
|---|---|
| River station, tap water network, groundwater station | The same lists as above, to change what is followed |
| Your alert level | The river's level, in metres, from which the **River over your alert level** sensor turns on; empty: no such sensor |

Levels are measured from the zero of each station: look at the past floods of yours, in the attributes of **River level**, to choose one.

### Entities

One device per town, named after it. A source left out has no entity.

| Entity | State | Attributes |
|---|---|---|
| River level | metres | `station`, `measured_at`, `change_24h` (cm), `alert_level`, `past_floods`, `history` (48 h, hourly) |
| River flow | m³/s | |
| River trend | cm/h over the last three hours | |
| River over your alert level | on / off (`problem`) | |
| Flood vigilance | `green`, `yellow`, `orange`, `red` | `section`, `section_code` |
| Tap water | `compliant`, `attention` (a quality reference is missed), `non_compliant` (a limit is) | `network`, `sampled_on`, `conclusion`, `parameters` |
| Water hardness | °f | |
| Nitrates | mg/L | |
| Groundwater depth | metres under the ground | `station`, `measured_at`, `change_30d` (cm, positive when the water rises), `months` |
| Groundwater for the season | `very_low`, `low`, `normal`, `high`, `very_high` | |
| Drought | `none`, `vigilance`, `alert`, `reinforced_alert`, `crisis` | `zones`, `usages`, `until`, `order_url` |

The long lists (`history`, `months`, `parameters`, `usages`…) are for the card and are not recorded in the database.

### Automation

A notification when the vigilance leaves green:

```yaml
triggers:
  - trigger: state
    entity_id: sensor.my_town_flood_vigilance
    to: [yellow, orange, red]
actions:
  - action: notify.notify
    data:
      message: >-
        Flood vigilance {{ states('sensor.my_town_flood_vigilance') }},
        river at {{ states('sensor.my_town_river_level') }} m
```

### Card

The integration serves the card and adds it to **Settings → Dashboards → Resources** (`/hubeau/hubeau-card.js`); with dashboard resources in YAML mode it is loaded on every page instead. There is nothing to copy to `/local/community/`.

#### Card types

| Card | Type |
|---|---|
| Hub'Eau | `custom:hubeau-card` |
| Hub'Eau mini | `custom:hubeau-mini-card` |

#### Visual editor

Edit a dashboard, click **Add card** and search for **Hub'Eau**. Choose the town when you follow several, a title, the sky of the illustration and the animations: every option is there, for both cards.

#### Minimal

```yaml
type: custom:hubeau-card
```

```yaml
type: custom:hubeau-mini-card
```

#### Full options

```yaml
type: custom:hubeau-card        # or custom:hubeau-mini-card, with the same options
device: 0123456789abcdef0123456789abcdef
title: The river
illustration_theme: auto
animations: true
```

#### Options reference

| Option | Card | Type | Default | Description |
|---|---|---|---|---|
| `device` | both | string | the first town | The town shown, when several are followed (a device id; the visual editor lists them) |
| `title` | both | string | the town | Title of the header |
| `illustration_theme` | both | string | `auto` | `auto` (night with a dark theme), `day` or `night` |
| `animations` | both | boolean | `true` | The water drifting |

"Both": the mini card uses the option in its opened view, and its visual editor offers it too.

### Diagnostics

To report a problem, download the diagnostics from **Settings → Devices & services → Hub'Eau → ⋮ → Download diagnostics** and attach them to the issue (the position of the place is left out).

## Screenshots

### The river

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/card.png" alt="The river rising" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/card-dark.png" alt="The river rising, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/flood.png" alt="Orange flood vigilance" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/flood-dark.png" alt="Orange flood vigilance, dark" width="400"> |

### Tap water, groundwater and drought

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/tap-water.png" alt="Tap water analysis" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/tap-water-dark.png" alt="Tap water analysis, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/groundwater.png" alt="Groundwater over 12 months" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/groundwater-dark.png" alt="Groundwater over 12 months, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/drought.png" alt="Drought restrictions" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/drought-dark.png" alt="Drought restrictions, dark" width="400"> |

### On a narrow column

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/narrow.png" alt="Narrow card" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/narrow-dark.png" alt="Narrow card, dark" width="280"> |

### Mini card

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/mini.png" alt="Mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/mini-dark.png" alt="Mini card, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/mini-flood.png" alt="Mini card, flood vigilance" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/mini-flood-dark.png" alt="Mini card, flood vigilance, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/mini-zoom.png" alt="Mini card opened" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/mini-zoom-dark.png" alt="Mini card opened, dark" width="400"> |

### Animations

The water drifts gently in the header and in the cross-section (still with `animations: false`, or when the system asks for reduced motion).

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/river.gif" alt="River animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/screenshots/river-dark.gif" alt="River animation, dark" width="400"> |

## How it works

| | Source | What is read | How often |
|:---:|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/images/hubeau.png" alt="Hub'Eau" width="32"> | [Hub'Eau, hydrométrie](https://hubeau.eaufrance.fr/page/api-hydrometrie) | the river's level and flow | 15 minutes |
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/images/vigicrues.png" alt="Vigicrues" width="16"> | [Vigicrues](https://www.vigicrues.gouv.fr) | the flood vigilance of the nearest section (within 2 km of the station, or 10 km of the place when no station is followed) and the past floods | 30 minutes; a week |
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/images/hubeau.png" alt="Hub'Eau" width="32"> | [Hub'Eau, qualité de l'eau potable](https://hubeau.eaufrance.fr/page/api-qualite-eau-potable) | the samples of your network over 400 days | 12 hours |
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/images/hubeau.png" alt="Hub'Eau" width="32"> | [Hub'Eau, piézométrie](https://hubeau.eaufrance.fr/page/api-piezometrie) | the groundwater, live when the station sends it, and 15 years of history | 6 hours |
| <img src="https://raw.githubusercontent.com/juju35/ha-hubeau/main/images/vigieau.png" alt="VigiEau" width="16"> | [VigiEau](https://vigieau.gouv.fr) | the restrictions for private persons at your address | 6 hours |

- The position of the place is sent to these services to find the town, the stations and the restrictions; nothing else is
- Readings are raw: they can be corrected later, and some stations send them once an hour. A river level older than a day is no longer shown
- **Low or high for the season** compares today with the same two weeks of the other years; it needs five of them
- Results of the tap water samples are published some weeks after they are taken
- When a service does not answer, its last values stay for a while, then its entities become unavailable; the others go on
- **This is not a warning system**: in case of danger, follow [Vigicrues](https://www.vigicrues.gouv.fr) and the authorities

To debug:

```yaml
logger:
  logs:
    custom_components.hubeau: debug
```

## Development

```bash
pip install -r requirements_test.txt && pytest
node --test test/*.test.mjs
python scripts/screenshots.py   # README captures (Playwright + ffmpeg)
```

The card is one classic script, `custom_components/hubeau/frontend/hubeau-card.js`, without a build. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump the version in `custom_components/hubeau/manifest.json`, `const.py` and `HUBEAU_CARD_VERSION` in the card
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-hubeau/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it creates the tag and the GitHub release with the changelog sections as notes

## Translations

The integration and the card follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português | `pt` |
| Português (Brasil) | `pt-BR` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

Names of stations, conclusions of the samples and restrictions are published in French.

## Credits

Data: [Hub'Eau](https://hubeau.eaufrance.fr), [Vigicrues](https://www.vigicrues.gouv.fr), [VigiEau](https://vigieau.gouv.fr) and the [API Géo](https://geo.api.gouv.fr), under the French Open Licence (Etalab). Their names and logos belong to them; this project is not affiliated with any of these services.

## License

[MIT](https://github.com/juju35/ha-hubeau/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
