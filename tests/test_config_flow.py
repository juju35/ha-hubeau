"""Config flow (the place, then what to follow) and options flow."""

from __future__ import annotations

from homeassistant.config_entries import SOURCE_USER
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.hubeau import api
from custom_components.hubeau.const import DOMAIN

from .conftest import BSS, HOME, page


async def _place(hass: HomeAssistant):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    assert result["step_id"] == "user"
    return await hass.config_entries.flow.async_configure(result["flow_id"], {"location": HOME})


def _defaults(result) -> dict[str, str]:
    return {str(key): key.default() for key in result["data_schema"].schema if callable(key.default)}


async def test_add_a_place(hass: HomeAssistant, services) -> None:
    result = await _place(hass)
    assert result["step_id"] == "sources"
    assert result["description_placeholders"] == {"town": "Brimeux"}
    # The nearest of each, closed piezometers and networks of past years left out.
    assert _defaults(result) == {"river": "E540031001", "network": "062000123", "groundwater": BSS}
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"river": "E540031001", "network": "062000123", "groundwater": "none"}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Brimeux"
    assert result["result"].unique_id == "62177"
    data = result["data"]
    assert (data["river"], data["river_name"], data["river_latitude"]) == ("E540031001", "La Canche à Brimeux", 50.4439)
    assert (data["groundwater"], data["groundwater_name"]) == (None, None)


async def test_nothing_around(hass: HomeAssistant, services) -> None:
    """A list with nothing in it is not asked."""
    services.clear_requests()
    services.get(api.TOWN_URL, json=[{"code": "62177", "nom": "Brimeux"}])
    for url in (api.STATIONS_URL, api.NETWORKS_URL, api.PIEZOMETERS_URL):
        services.get(url, json=page([]))
    result = await _place(hass)
    assert not result["data_schema"].schema
    services.get(api.FLOOD_URL, status=500)
    services.get(api.DROUGHT_URL, json=[])
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"]["river"] is None


async def test_same_town_twice(hass: HomeAssistant, services, entry) -> None:
    entry.add_to_hass(hass)
    result = await _place(hass)
    assert (result["type"], result["reason"]) == (FlowResultType.ABORT, "already_configured")


async def test_errors(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    aioclient_mock.get(api.TOWN_URL, json=[])
    assert (await _place(hass))["errors"] == {"base": "not_in_france"}
    aioclient_mock.clear_requests()
    aioclient_mock.get(api.TOWN_URL, status=500)
    assert (await _place(hass))["errors"] == {"base": "cannot_connect"}


async def test_options(hass: HomeAssistant, services, entry) -> None:
    """The station followed stays chosen even when it has closed; the alert level can be set and removed."""
    entry.add_to_hass(hass)
    services._mocks = [mock for mock in services._mocks if str(mock._url).split("?")[0] != api.STATIONS_URL]
    services.get(api.STATIONS_URL, json=page([]))
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert _defaults(result)["river"] == "E540031001"
    chosen = {"river": "E540031001", "network": "none", "groundwater": BSS}
    result = await hass.config_entries.options.async_configure(result["flow_id"], {**chosen, "river_alert": 1.6})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options["river_alert"] == 1.6
    assert entry.options["network"] is None
    assert (entry.options["river_name"], entry.options["river_latitude"]) == ("La Canche à Brimeux", 50.4439)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(result["flow_id"], chosen)
    assert entry.options["river_alert"] is None


async def test_options_cannot_connect(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, entry) -> None:
    entry.add_to_hass(hass)
    for url in (api.STATIONS_URL, api.NETWORKS_URL, api.PIEZOMETERS_URL):
        aioclient_mock.get(url, status=500)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert (result["type"], result["reason"]) == (FlowResultType.ABORT, "cannot_connect")
