"""Constants for the Hub'Eau integration."""

from __future__ import annotations

from datetime import timedelta
from typing import Final

DOMAIN: Final = "hubeau"
VERSION: Final = "1.0.1"

# The Lovelace card served by the integration.
CARD_URL: Final = f"/{DOMAIN}/hubeau-card.js"
CARD_FILE: Final = "hubeau-card.js"

CONF_COMMUNE: Final = "commune"
CONF_COMMUNE_NAME: Final = "commune_name"
CONF_RIVER: Final = "river"
CONF_RIVER_NAME: Final = "river_name"
CONF_RIVER_LATITUDE: Final = "river_latitude"
CONF_RIVER_LONGITUDE: Final = "river_longitude"
CONF_NETWORK: Final = "network"
CONF_NETWORK_NAME: Final = "network_name"
CONF_GROUNDWATER: Final = "groundwater"
CONF_GROUNDWATER_NAME: Final = "groundwater_name"
CONF_RIVER_ALERT: Final = "river_alert"
# "None of them" in the lists of the config flow.
NONE: Final = "none"

# How far the stations offered are looked for (km).
RIVER_RADIUS: Final = 30
GROUNDWATER_RADIUS: Final = 30

# The coordinator wakes up this often, and reads each source when it is due.
UPDATE_INTERVAL: Final = timedelta(minutes=15)
SOURCE_RIVER: Final = "river"
SOURCE_FLOOD: Final = "flood"
SOURCE_PAST_FLOODS: Final = "past_floods"
SOURCE_TAP_WATER: Final = "tap_water"
SOURCE_GROUNDWATER: Final = "groundwater"
SOURCE_DROUGHT: Final = "drought"
INTERVALS: Final[dict[str, timedelta]] = {
    SOURCE_RIVER: timedelta(minutes=15),
    # One file of 2 MB for the whole country.
    SOURCE_FLOOD: timedelta(minutes=30),
    SOURCE_PAST_FLOODS: timedelta(days=7),
    SOURCE_TAP_WATER: timedelta(hours=12),
    SOURCE_GROUNDWATER: timedelta(hours=6),
    SOURCE_DROUGHT: timedelta(hours=6),
}

# A reading older than this is no longer the river's level now.
RIVER_STALE: Final = timedelta(hours=24)
RIVER_HISTORY: Final = timedelta(hours=48)
# Samples are taken every few weeks, some parameters once a year.
TAP_WATER_SINCE: Final = timedelta(days=400)
# The same time of the years before says whether the groundwater is high or low.
GROUNDWATER_YEARS: Final = 15

# A river's section of the flood vigilance is the nearest one, at most this far (km) from the station, or from the
# place itself when no station is followed.
FLOOD_NEAR_STATION: Final = 2.0
FLOOD_NEAR_PLACE: Final = 10.0

FLOOD_LEVELS: Final = ("green", "yellow", "orange", "red")
DROUGHT_LEVELS: Final = ("none", "vigilance", "alert", "reinforced_alert", "crisis")
TAP_WATER_STATES: Final = ("compliant", "attention", "non_compliant")
GROUNDWATER_STATES: Final = ("very_low", "low", "normal", "high", "very_high")
