"""Data update coordinator: each source is read when it is due, and keeps its last answer when it fails."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_LATITUDE, CONF_LONGITUDE
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from . import analysis
from .api import ApiError, DroughtOrder, WaterApi
from .const import (
    CONF_GROUNDWATER,
    CONF_NETWORK,
    CONF_RIVER,
    CONF_RIVER_ALERT,
    CONF_RIVER_LATITUDE,
    CONF_RIVER_LONGITUDE,
    DOMAIN,
    FLOOD_NEAR_PLACE,
    FLOOD_NEAR_STATION,
    GROUNDWATER_YEARS,
    INTERVALS,
    RIVER_HISTORY,
    RIVER_STALE,
    SOURCE_DROUGHT,
    SOURCE_FLOOD,
    SOURCE_GROUNDWATER,
    SOURCE_PAST_FLOODS,
    SOURCE_RIVER,
    SOURCE_TAP_WATER,
    TAP_WATER_SINCE,
    UPDATE_INTERVAL,
)
from .geo import nearest_section

_LOGGER = logging.getLogger(__name__)

type WaterConfigEntry = ConfigEntry[WaterCoordinator]

# A source that failed is tried again at the next wake-up; past this many intervals (one hour at least), its last
# answer is too old to be shown.
KEEP_INTERVALS = 4


@dataclass
class WaterData:
    """The last answer of each source, and when it came."""

    river: analysis.River | None = None
    # The section of the flood vigilance: code, name and level (1 to 4); None when no section is near.
    flood: dict[str, Any] | None = None
    past_floods: list[dict[str, Any]] = field(default_factory=list)
    tap_water: analysis.TapWater | None = None
    groundwater: analysis.Groundwater | None = None
    drought: DroughtOrder | None = None
    read: dict[str, datetime] = field(default_factory=dict)
    errors: dict[str, str] = field(default_factory=dict)


class WaterCoordinator(DataUpdateCoordinator[WaterData]):
    """The water around a place."""

    config_entry: WaterConfigEntry

    def __init__(self, hass: HomeAssistant, entry: WaterConfigEntry) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=DOMAIN, update_interval=UPDATE_INTERVAL)
        self.api = WaterApi(async_get_clientsession(hass))
        # The options hold what was changed since the place was added.
        self.settings: dict[str, Any] = {**entry.data, **entry.options}
        readers: dict[str, tuple[bool, Callable[[], Awaitable[Any]]]] = {
            SOURCE_RIVER: (bool(self.settings.get(CONF_RIVER)), self._river),
            SOURCE_FLOOD: (True, self._flood),
            SOURCE_PAST_FLOODS: (bool(self.settings.get(CONF_RIVER)), self._past_floods),
            SOURCE_TAP_WATER: (bool(self.settings.get(CONF_NETWORK)), self._tap_water),
            SOURCE_GROUNDWATER: (bool(self.settings.get(CONF_GROUNDWATER)), self._groundwater),
            SOURCE_DROUGHT: (True, self._drought),
        }
        self.sources = {source: reader for source, (followed, reader) in readers.items() if followed}
        self._result = WaterData()

    @property
    def river_alert(self) -> float | None:
        """The level (m) from which the river is a concern."""
        return self.settings.get(CONF_RIVER_ALERT) or None

    @property
    def place(self) -> tuple[float, float]:
        return self.settings[CONF_LATITUDE], self.settings[CONF_LONGITUDE]

    def fresh(self, source: str) -> bool:
        """Whether a source answered recently enough."""
        read = self._result.read.get(source)
        keep = max(INTERVALS[source] * KEEP_INTERVALS, timedelta(hours=1))
        return read is not None and dt_util.utcnow() - read <= keep

    async def _async_update_data(self) -> WaterData:
        now = dt_util.utcnow()
        read = self._result.read
        # Half a minute of slack: the wake-ups drift a little.
        slack = timedelta(seconds=30)
        due = [
            source for source in self.sources if source not in read or now - read[source] + slack >= INTERVALS[source]
        ]
        answers = await asyncio.gather(*(self.sources[source]() for source in due), return_exceptions=True)
        for source, answer in zip(due, answers, strict=True):
            if isinstance(answer, ApiError):
                if source not in self._result.errors:
                    _LOGGER.warning("%s could not be read, tried again in 15 minutes: %s", source, answer)
                self._result.errors[source] = str(answer)
            elif isinstance(answer, Exception):
                # An answer in a shape never seen: this source alone is lost, the others go on.
                if source not in self._result.errors:
                    _LOGGER.error("%s answered something unexpected", source, exc_info=answer)
                self._result.errors[source] = type(answer).__name__
            elif isinstance(answer, BaseException):
                raise answer
            else:
                setattr(self._result, source, answer)
                read[source] = now
                if self._result.errors.pop(source, None):
                    _LOGGER.info("%s answers again", source)
        if not read:
            raise UpdateFailed("; ".join(self._result.errors.values()))
        return self._result

    async def _river(self) -> analysis.River:
        now = dt_util.utcnow()
        station = self.settings[CONF_RIVER]
        hourly, last, flow = await asyncio.gather(
            self.api.async_observations(station, "H", now - RIVER_HISTORY - timedelta(hours=1)),
            self.api.async_observations(station, "H"),
            self.api.async_observations(station, "Q"),
        )
        return analysis.river(hourly, last, flow, now - RIVER_STALE)

    async def _flood(self) -> dict[str, Any] | None:
        raw = await self.api.async_flood_file()
        latitude, longitude = self.settings.get(CONF_RIVER_LATITUDE), self.settings.get(CONF_RIVER_LONGITUDE)
        limit = FLOOD_NEAR_STATION
        if latitude is None or longitude is None:
            (latitude, longitude), limit = self.place, FLOOD_NEAR_PLACE
        try:
            return await self.hass.async_add_executor_job(nearest_section, raw, latitude, longitude, limit)
        except ValueError as err:
            raise ApiError(f"flood vigilance: {err}") from err

    async def _past_floods(self) -> list[dict[str, Any]]:
        return await self.api.async_past_floods(self.settings[CONF_RIVER])

    async def _tap_water(self) -> analysis.TapWater:
        since = dt_util.now().date() - TAP_WATER_SINCE
        return analysis.tap_water(await self.api.async_samples(self.settings[CONF_NETWORK], since))

    async def _groundwater(self) -> analysis.Groundwater:
        today = dt_util.now().date()
        piezometer = self.settings[CONF_GROUNDWATER]
        since = today.replace(year=today.year - GROUNDWATER_YEARS, month=1, day=1)
        days, live = await asyncio.gather(
            self.api.async_levels(piezometer, since), self.api.async_live_level(piezometer)
        )
        return await self.hass.async_add_executor_job(analysis.groundwater, days, live, today)

    async def _drought(self) -> DroughtOrder:
        return await self.api.async_drought(*self.place)
