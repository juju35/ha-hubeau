"""The water around a place in France: rivers and floods, tap water, groundwater and drought restrictions.

The readings come from the public services Hub'Eau, Vigicrues and VigiEau, without any account.
"""

from __future__ import annotations

from homeassistant.const import Platform
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.typing import ConfigType

from .const import DOMAIN, SOURCE_RIVER
from .coordinator import WaterConfigEntry, WaterCoordinator
from .frontend import async_register_resource, async_remove_resource, async_setup_frontend
from .sensor import SENSORS

PLATFORMS: list[Platform] = [Platform.BINARY_SENSOR, Platform.SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the card and load it on every dashboard."""
    await async_setup_frontend(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: WaterConfigEntry) -> bool:
    """Set up a followed place."""
    if hass.state is CoreState.running:
        # async_setup runs once per start: when the last place was removed (which drops the card resource) and one is
        # added again, the resource has to come back without a restart.
        await async_register_resource(hass)
    coordinator = WaterCoordinator(hass, entry)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    entry.async_on_unload(entry.add_update_listener(_options_updated))
    _remove_left_out(hass, entry)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


def _remove_left_out(hass: HomeAssistant, entry: WaterConfigEntry) -> None:
    """Remove the entities of a source, or of an alert level, that the options no longer follow."""
    coordinator = entry.runtime_data
    followed = {sensor.key for sensor in SENSORS if sensor.source in coordinator.sources}
    if SOURCE_RIVER in coordinator.sources and coordinator.river_alert:
        followed.add("river_alert")
    registry = er.async_get(hass)
    for entity in er.async_entries_for_config_entry(registry, entry.entry_id):
        if entity.translation_key not in followed:
            registry.async_remove(entity.entity_id)


async def _options_updated(hass: HomeAssistant, entry: WaterConfigEntry) -> None:
    """Other stations have other entities and readings: start again."""
    hass.config_entries.async_schedule_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: WaterConfigEntry) -> bool:
    """Unload a followed place."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_entry(hass: HomeAssistant, entry: WaterConfigEntry) -> None:
    """Drop the card resource once the last followed place is removed."""
    if not [other for other in hass.config_entries.async_entries(DOMAIN) if other.entry_id != entry.entry_id]:
        await async_remove_resource(hass)
