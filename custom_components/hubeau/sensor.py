"""Sensors: the river, the flood vigilance, the tap water, the groundwater and the drought restrictions."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import UnitOfLength, UnitOfVolumeFlowRate
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.typing import StateType

from .const import (
    CONF_GROUNDWATER_NAME,
    CONF_NETWORK_NAME,
    CONF_RIVER_NAME,
    DROUGHT_LEVELS,
    FLOOD_LEVELS,
    GROUNDWATER_STATES,
    SOURCE_DROUGHT,
    SOURCE_FLOOD,
    SOURCE_GROUNDWATER,
    SOURCE_RIVER,
    SOURCE_TAP_WATER,
    TAP_WATER_STATES,
)
from .coordinator import WaterConfigEntry, WaterCoordinator
from .entity import WaterEntity

Attributes = dict[str, Any]


@dataclass(frozen=True, kw_only=True)
class WaterSensorDescription(SensorEntityDescription):
    """A sensor, the source it comes from and how it is read."""

    source: str
    value: Callable[[WaterCoordinator], StateType]
    attributes: Callable[[WaterCoordinator], Attributes] | None = None


def _river(c: WaterCoordinator) -> Attributes:
    river = c.data.river
    return {
        "station": c.settings.get(CONF_RIVER_NAME),
        "measured_at": river.at.isoformat() if river and river.at else None,
        "change_24h": river.change if river else None,
        "alert_level": c.river_alert,
        "past_floods": c.data.past_floods,
        "history": [[at.isoformat(), round(level, 3)] for at, level in river.history] if river else [],
    }


def _parameter(key: str) -> Callable[[WaterCoordinator], StateType]:
    def read(c: WaterCoordinator) -> StateType:
        water = c.data.tap_water
        return water.parameters.get(key, {}).get("value") if water else None

    return read


def _tap_water(c: WaterCoordinator) -> Attributes:
    water = c.data.tap_water
    return {
        "network": c.settings.get(CONF_NETWORK_NAME),
        "sampled_on": water.day if water else None,
        "conclusion": water.conclusion if water else None,
        "history": water.history if water else {},
        "parameters": water.parameters if water else {},
    }


def _groundwater(c: WaterCoordinator) -> Attributes:
    water = c.data.groundwater
    return {
        "station": c.settings.get(CONF_GROUNDWATER_NAME),
        "measured_at": water.at.isoformat() if water and water.at else None,
        "change_30d": water.change if water else None,
        "months": water.months if water else [],
    }


def _flood(c: WaterCoordinator) -> Attributes:
    section = c.data.flood or {}
    return {"section": section.get("name"), "section_code": section.get("code")}


def _drought(c: WaterCoordinator) -> Attributes:
    order = c.data.drought
    if order is None:
        return {}
    return {"zones": order.zones, "usages": order.usages, "until": order.until, "order_url": order.url}


def _flood_level(c: WaterCoordinator) -> str | None:
    level = (c.data.flood or {}).get("level")
    return FLOOD_LEVELS[level - 1] if level in range(1, len(FLOOD_LEVELS) + 1) else None


def _rounded(value: float | None, digits: int) -> float | None:
    return None if value is None else round(value, digits)


MEASURE = SensorStateClass.MEASUREMENT
ENUM = SensorDeviceClass.ENUM
METRES = UnitOfLength.METERS

SENSORS: tuple[WaterSensorDescription, ...] = (
    WaterSensorDescription(
        key="river_level",
        source=SOURCE_RIVER,
        device_class=SensorDeviceClass.DISTANCE,
        native_unit_of_measurement=METRES,
        state_class=MEASURE,
        suggested_display_precision=2,
        value=lambda c: _rounded(c.data.river.level, 3) if c.data.river else None,
        attributes=_river,
    ),
    WaterSensorDescription(
        key="river_flow",
        source=SOURCE_RIVER,
        device_class=SensorDeviceClass.VOLUME_FLOW_RATE,
        native_unit_of_measurement=UnitOfVolumeFlowRate.CUBIC_METERS_PER_SECOND,
        state_class=MEASURE,
        suggested_display_precision=1,
        value=lambda c: _rounded(c.data.river.flow, 3) if c.data.river else None,
    ),
    WaterSensorDescription(
        key="river_trend",
        source=SOURCE_RIVER,
        native_unit_of_measurement="cm/h",
        state_class=MEASURE,
        suggested_display_precision=1,
        value=lambda c: c.data.river.trend if c.data.river else None,
    ),
    WaterSensorDescription(
        key="flood_vigilance",
        source=SOURCE_FLOOD,
        device_class=ENUM,
        options=list(FLOOD_LEVELS),
        value=_flood_level,
        attributes=_flood,
    ),
    WaterSensorDescription(
        key="tap_water",
        source=SOURCE_TAP_WATER,
        device_class=ENUM,
        options=list(TAP_WATER_STATES),
        value=lambda c: c.data.tap_water.state if c.data.tap_water else None,
        attributes=_tap_water,
    ),
    WaterSensorDescription(
        key="hardness",
        source=SOURCE_TAP_WATER,
        native_unit_of_measurement="°f",
        state_class=MEASURE,
        suggested_display_precision=1,
        value=_parameter("hardness"),
    ),
    WaterSensorDescription(
        key="nitrates",
        source=SOURCE_TAP_WATER,
        native_unit_of_measurement="mg/L",
        state_class=MEASURE,
        suggested_display_precision=1,
        value=_parameter("nitrates"),
    ),
    WaterSensorDescription(
        key="groundwater_depth",
        source=SOURCE_GROUNDWATER,
        device_class=SensorDeviceClass.DISTANCE,
        native_unit_of_measurement=METRES,
        state_class=MEASURE,
        suggested_display_precision=2,
        value=lambda c: _rounded(c.data.groundwater.depth, 3) if c.data.groundwater else None,
        attributes=_groundwater,
    ),
    WaterSensorDescription(
        key="groundwater_level",
        source=SOURCE_GROUNDWATER,
        device_class=ENUM,
        options=list(GROUNDWATER_STATES),
        value=lambda c: c.data.groundwater.state if c.data.groundwater else None,
    ),
    WaterSensorDescription(
        key="drought",
        source=SOURCE_DROUGHT,
        device_class=ENUM,
        options=list(DROUGHT_LEVELS),
        value=lambda c: c.data.drought.level if c.data.drought else None,
        attributes=_drought,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: WaterConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    coordinator = entry.runtime_data
    async_add_entities(
        WaterSensor(coordinator, description) for description in SENSORS if description.source in coordinator.sources
    )


class WaterSensor(WaterEntity, SensorEntity):
    """A reading of the followed place."""

    entity_description: WaterSensorDescription
    # Lists for the card, long and already in the state's history: kept out of the database.
    _unrecorded_attributes = frozenset({"history", "months", "past_floods", "parameters", "usages", "zones"})

    def __init__(self, coordinator: WaterCoordinator, description: WaterSensorDescription) -> None:
        super().__init__(coordinator, description.key, description.source)
        self.entity_description = description

    @property
    def native_value(self) -> StateType:
        return self.entity_description.value(self.coordinator)

    @property
    def extra_state_attributes(self) -> Attributes | None:
        read = self.entity_description.attributes
        return read(self.coordinator) if read else None
