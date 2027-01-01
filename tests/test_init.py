"""The entities of a place, and what happens when a service does not answer."""

from __future__ import annotations

from datetime import timedelta

import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.hubeau import api
from custom_components.hubeau.const import DOMAIN
from custom_components.hubeau.diagnostics import async_get_config_entry_diagnostics

from .conftest import page, sample


async def _setup(hass: HomeAssistant, entry) -> None:
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


def _replace(services: AiohttpClientMocker, url: str, **answer) -> None:
    """Another answer for a service from now on."""
    services._mocks = [mock for mock in services._mocks if str(mock._url).split("?")[0] != url]
    services.get(url, **answer)


# The mock groundwater steps a little at each new year: a fixed day keeps its season "normal".
@pytest.mark.freeze_time("2026-12-20 14:00:00")
async def test_entities(hass: HomeAssistant, services, entry) -> None:
    await _setup(hass, entry)
    assert entry.state is ConfigEntryState.LOADED
    states = {state.entity_id.removeprefix("sensor.brimeux_"): state for state in hass.states.async_all("sensor")}
    assert {key: state.state for key, state in states.items() if key != "groundwater_depth"} == {
        "river_level": "1.2",
        "river_flow": "8.05",
        "river_trend": "2.0",
        "flood_vigilance": "orange",
        "tap_water": "compliant",
        "water_hardness": "19.9",
        "nitrates": "18.2",
        "groundwater_for_the_season": "normal",
        "drought": "none",
    }
    river = states["river_level"].attributes
    assert river["change_24h"] == 20
    assert [flood["level"] for flood in river["past_floods"]] == [2.09, 1.98]
    assert len(river["history"]) == 49
    assert states["flood_vigilance"].attributes["section"] == "Canche"
    assert len(states["groundwater_depth"].attributes["months"]) == 12
    assert not hass.states.async_all("binary_sensor")
    await hass.config_entries.async_unload(entry.entry_id)
    assert entry.state is ConfigEntryState.NOT_LOADED


@pytest.mark.parametrize(("alert", "state"), [(1.1, "on"), (1.5, "off")])
async def test_river_alert(hass: HomeAssistant, services, entry, alert, state) -> None:
    entry.add_to_hass(hass)
    hass.config_entries.async_update_entry(entry, options={"river_alert": alert})
    await _setup_again(hass, entry)
    assert hass.states.async_all("binary_sensor")[0].state == state


async def _setup_again(hass: HomeAssistant, entry) -> None:
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


async def test_only_what_is_followed(hass: HomeAssistant, services, entry) -> None:
    """No river, network or piezometer: the drought, and the flood vigilance nearest to the place."""
    entry.add_to_hass(hass)
    nothing = dict.fromkeys(("river", "river_latitude", "river_longitude", "network", "groundwater"))
    hass.config_entries.async_update_entry(entry, options=nothing)
    await _setup_again(hass, entry)
    assert sorted(state.entity_id for state in hass.states.async_all("sensor")) == [
        "sensor.brimeux_drought",
        "sensor.brimeux_flood_vigilance",
    ]
    assert hass.states.get("sensor.brimeux_flood_vigilance").state == "orange"


async def test_drought(hass: HomeAssistant, services, entry) -> None:
    """The worst of the zones, with its order and its usages."""
    order = {"dateFinValidite": "2027-04-30T00:00:00.000Z", "cheminFichier": "https://example.org/order.pdf"}
    usages = [{"nom": "Arrosage des pelouses", "description": "Interdit"}]
    zones = [
        {"nom": "A", "type": "SOU", "niveauGravite": "vigilance", "arrete": {}, "usages": []},
        {"nom": "B", "type": "SUP", "niveauGravite": "alerte_renforcee", "arrete": order, "usages": usages},
        {"nom": "C", "type": "AEP", "niveauGravite": "alerte", "arrete": {}, "usages": []},
        {"nom": "D", "type": "AEP", "niveauGravite": None},
    ]
    _replace(services, api.DROUGHT_URL, json=zones)
    await _setup(hass, entry)
    state = hass.states.get("sensor.brimeux_drought")
    assert state.state == "reinforced_alert"
    assert state.attributes["until"] == "2027-04-30"
    assert state.attributes["order_url"] == order["cheminFichier"]
    assert state.attributes["usages"] == [{"name": "Arrosage des pelouses", "description": "Interdit"}]
    assert len(state.attributes["zones"]) == 3


async def test_one_service_down(hass: HomeAssistant, services, entry, caplog) -> None:
    """The others keep working; the one down is tried again 15 minutes later, and warned about once."""
    _replace(services, api.FLOOD_URL, status=503)
    await _setup(hass, entry)
    assert entry.state is ConfigEntryState.LOADED
    assert hass.states.get("sensor.brimeux_flood_vigilance").state == "unavailable"
    assert hass.states.get("sensor.brimeux_river_level").state == "1.2"
    calls = sum(1 for call in services.mock_calls if str(call[1]).startswith(api.SAMPLES_URL))
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(minutes=16))
    await hass.async_block_till_done(wait_background_tasks=True)
    assert caplog.text.count("flood could not be read") == 1
    assert sum(1 for call in services.mock_calls if str(call[1]).startswith(api.SAMPLES_URL)) == calls, "not due yet"


async def test_every_service_down(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, entry) -> None:
    for url in (
        api.OBSERVATIONS_URL,
        api.SAMPLES_URL,
        api.LEVELS_URL,
        api.LIVE_LEVELS_URL,
        api.FLOOD_URL,
        api.FLOOD_STATION_URL,
        api.DROUGHT_URL,
    ):
        aioclient_mock.get(url, status=500)
    await _setup(hass, entry)
    assert entry.state is ConfigEntryState.SETUP_RETRY


async def test_unexpected_answers(hass: HomeAssistant, services, entry) -> None:
    """A maintenance page instead of the data is a service down, not a crash."""
    _replace(services, api.FLOOD_URL, content=b"<html>maintenance</html>")
    _replace(services, api.SAMPLES_URL, text="<html>maintenance</html>")
    _replace(services, api.FLOOD_STATION_URL, json=[])
    await _setup(hass, entry)
    assert hass.states.get("sensor.brimeux_flood_vigilance").state == "unavailable"
    assert hass.states.get("sensor.brimeux_tap_water").state == "unavailable"
    assert hass.states.get("sensor.brimeux_river_level").attributes["past_floods"] == []


async def test_old_values_are_not_shown_for_ever(hass: HomeAssistant, services, entry, freezer) -> None:
    await _setup(hass, entry)
    _replace(services, api.OBSERVATIONS_URL, status=500)
    for minutes, state in ((16, "1.2"), (90, "unavailable")):
        freezer.tick(timedelta(minutes=minutes))
        async_fire_time_changed(hass)
        await hass.async_block_till_done(wait_background_tasks=True)
        assert hass.states.get("sensor.brimeux_river_level").state == state


async def test_diagnostics(hass: HomeAssistant, services, entry) -> None:
    """Where the home is stays out."""
    _replace(services, api.SAMPLES_URL, json=page([sample("2026-10-28", "1340", 18.2)]))
    await _setup(hass, entry)
    found = await async_get_config_entry_diagnostics(hass, entry)
    assert found["settings"]["latitude"] == "**REDACTED**"
    assert found["data"]["flood"]["code"] == "AP16"
    assert set(found["sources"]) == {"river", "flood", "past_floods", "tap_water", "groundwater", "drought"}
    assert entry.domain == DOMAIN


async def test_errors_do_not_say_where_the_home_is(hass: HomeAssistant, services, entry, caplog) -> None:
    """The address of a request holds the position: neither the log nor the diagnostics carry it."""
    _replace(services, api.DROUGHT_URL, status=500)
    await _setup(hass, entry)
    assert "HTTP 500" in caplog.text
    diagnostics = await async_get_config_entry_diagnostics(hass, entry)
    assert diagnostics["data"]["errors"] == {"drought": f"{api.DROUGHT_URL}: HTTP 500"}
    assert "lat=" not in caplog.text


async def test_answer_in_an_unknown_shape_costs_one_source(hass: HomeAssistant, services, entry) -> None:
    _replace(services, api.DROUGHT_URL, json=["not a zone"])
    await _setup(hass, entry)
    assert hass.states.get("sensor.brimeux_drought").state == "unavailable"
    assert hass.states.get("sensor.brimeux_river_level").state == "1.2"


async def test_source_left_out_later_takes_its_entities_away(hass: HomeAssistant, services, entry) -> None:
    await _setup(hass, entry)
    hass.config_entries.async_update_entry(entry, options={"river": None})
    await hass.async_block_till_done()
    left = {e.translation_key for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)}
    assert "river_level" not in left
    assert {"flood_vigilance", "tap_water", "drought"} <= left


async def test_big_answer_is_parsed_out_of_the_event_loop(hass: HomeAssistant, services, entry, monkeypatch) -> None:
    monkeypatch.setattr(api, "BIG_ANSWER", 10)
    await _setup(hass, entry)
    assert hass.states.get("sensor.brimeux_tap_water").state == "compliant"
