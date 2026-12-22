"""Config flow: a place, then what to follow around it; options: the same choices, and the river's alert level."""

from __future__ import annotations

import asyncio
from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.const import CONF_LATITUDE, CONF_LOCATION, CONF_LONGITUDE
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    LocationSelector,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
)
from homeassistant.util import dt as dt_util

from .api import ApiError, Place, WaterApi
from .const import (
    CONF_COMMUNE,
    CONF_COMMUNE_NAME,
    CONF_GROUNDWATER,
    CONF_GROUNDWATER_NAME,
    CONF_NETWORK,
    CONF_NETWORK_NAME,
    CONF_RIVER,
    CONF_RIVER_ALERT,
    CONF_RIVER_LATITUDE,
    CONF_RIVER_LONGITUDE,
    CONF_RIVER_NAME,
    DOMAIN,
    GROUNDWATER_RADIUS,
    NONE,
    RIVER_RADIUS,
)

# The setting of each list, and where the chosen name goes.
LISTS = {CONF_RIVER: CONF_RIVER_NAME, CONF_NETWORK: CONF_NETWORK_NAME, CONF_GROUNDWATER: CONF_GROUNDWATER_NAME}
type Choices = dict[str, list[Place]]


async def _choices(hass: HomeAssistant, latitude: float, longitude: float, town: str) -> Choices:
    """What can be followed around a place."""
    api = WaterApi(async_get_clientsession(hass))
    rivers, networks, piezometers = await asyncio.gather(
        api.async_rivers(latitude, longitude, RIVER_RADIUS),
        api.async_networks(town),
        api.async_piezometers(latitude, longitude, GROUNDWATER_RADIUS, dt_util.now().date()),
    )
    return {CONF_RIVER: rivers, CONF_NETWORK: networks, CONF_GROUNDWATER: piezometers}


def _schema(choices: Choices, current: dict[str, Any] | None = None) -> dict[Any, Any]:
    """One list per source, the nearest chosen by default; a list with nothing in it is left out."""
    schema: dict[Any, Any] = {}
    for key, name_key in LISTS.items():
        places = list(choices[key])
        chosen = current.get(key) if current is not None else (places[0].code if places else None)
        if chosen and chosen not in {place.code for place in places}:
            # Closed since: kept in the list, so that saving the form does not drop it.
            places.insert(0, Place(chosen, (current or {}).get(name_key) or chosen))
        if not places:
            continue
        options = [
            SelectOptionDict(
                value=place.code, label=f"{place.name} · {place.distance:.0f} km" if place.latitude else place.name
            )
            for place in places
        ]
        options.append(SelectOptionDict(value=NONE, label="—"))
        schema[vol.Required(key, default=chosen or NONE)] = SelectSelector(
            SelectSelectorConfig(options=options, mode=SelectSelectorMode.DROPDOWN)
        )
    return schema


def _settings(choices: Choices, user_input: dict[str, Any], current: dict[str, Any] | None = None) -> dict[str, Any]:
    """The settings of a filled form: the codes chosen, their names and the river station's position."""
    settings: dict[str, Any] = {}
    for key, name_key in LISTS.items():
        code = user_input.get(key, NONE)
        place = next((place for place in choices[key] if place.code == code), None)
        settings[key] = None if code == NONE else code
        kept = current or {}
        settings[name_key] = place.name if place else (kept.get(name_key) if settings[key] else None)
        if key == CONF_RIVER:
            settings[CONF_RIVER_LATITUDE] = place.latitude if place else None
            settings[CONF_RIVER_LONGITUDE] = place.longitude if place else None
            if settings[key] and place is None:
                settings |= {where: kept.get(where) for where in (CONF_RIVER_LATITUDE, CONF_RIVER_LONGITUDE)}
    return settings


class HubeauConfigFlow(ConfigFlow, domain=DOMAIN):
    """One entry per town."""

    VERSION = 1

    def __init__(self) -> None:
        self._place: dict[str, Any] = {}
        self._found: Choices = {}

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """The place, the home by default."""
        errors: dict[str, str] = {}
        home = {CONF_LATITUDE: self.hass.config.latitude, CONF_LONGITUDE: self.hass.config.longitude}
        if user_input is not None:
            home = user_input[CONF_LOCATION]
            latitude, longitude = home[CONF_LATITUDE], home[CONF_LONGITUDE]
            try:
                town = await WaterApi(async_get_clientsession(self.hass)).async_town(latitude, longitude)
                if town is None:
                    errors["base"] = "not_in_france"
                else:
                    await self.async_set_unique_id(town.code)
                    self._abort_if_unique_id_configured()
                    self._found = await _choices(self.hass, latitude, longitude, town.code)
            except ApiError:
                errors["base"] = "cannot_connect"
            else:
                if town is not None:
                    self._place = {
                        CONF_LATITUDE: latitude,
                        CONF_LONGITUDE: longitude,
                        CONF_COMMUNE: town.code,
                        CONF_COMMUNE_NAME: town.name,
                    }
                    return await self.async_step_sources()
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema({vol.Required(CONF_LOCATION, default=home): LocationSelector()}),
            errors=errors,
        )

    async def async_step_sources(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """The river station, the tap water network and the piezometer."""
        if user_input is not None:
            return self.async_create_entry(
                title=self._place[CONF_COMMUNE_NAME], data={**self._place, **_settings(self._found, user_input)}
            )
        return self.async_show_form(
            step_id="sources",
            data_schema=vol.Schema(_schema(self._found)),
            description_placeholders={"town": self._place[CONF_COMMUNE_NAME]},
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return HubeauOptionsFlow()


class HubeauOptionsFlow(OptionsFlow):
    """Other stations, and the river's alert level."""

    def __init__(self) -> None:
        self._found: Choices = {}

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        current = {**self.config_entry.data, **self.config_entry.options}
        if user_input is not None:
            alert = user_input.get(CONF_RIVER_ALERT) or None
            return self.async_create_entry(
                data={**_settings(self._found, user_input, current), CONF_RIVER_ALERT: alert}
            )
        try:
            self._found = await _choices(
                self.hass, current[CONF_LATITUDE], current[CONF_LONGITUDE], current[CONF_COMMUNE]
            )
        except ApiError:
            return self.async_abort(reason="cannot_connect")
        level = NumberSelector(
            NumberSelectorConfig(min=0, max=30, step=0.01, unit_of_measurement="m", mode=NumberSelectorMode.BOX)
        )
        schema = _schema(self._found, current)
        schema[vol.Optional(CONF_RIVER_ALERT, description={"suggested_value": current.get(CONF_RIVER_ALERT)})] = level
        return self.async_show_form(step_id="init", data_schema=vol.Schema(schema))
