"""Diagnostics: what is followed and the last answer of each source; where the home is stays out."""

from __future__ import annotations

from dataclasses import asdict
from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.const import CONF_LATITUDE, CONF_LONGITUDE
from homeassistant.core import HomeAssistant

from .coordinator import WaterConfigEntry

TO_REDACT = {CONF_LATITUDE, CONF_LONGITUDE}


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: WaterConfigEntry) -> dict[str, Any]:
    """Return diagnostics for a config entry."""
    coordinator = entry.runtime_data
    return {
        "settings": async_redact_data(coordinator.settings, TO_REDACT),
        "sources": list(coordinator.sources),
        "last_update_success": coordinator.last_update_success,
        "data": asdict(coordinator.data),
    }
