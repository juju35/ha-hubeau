"""Binary sensor: the river over the level set in the options."""

from __future__ import annotations

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import SOURCE_RIVER
from .coordinator import WaterConfigEntry, WaterCoordinator
from .entity import WaterEntity


async def async_setup_entry(
    hass: HomeAssistant, entry: WaterConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    coordinator = entry.runtime_data
    if SOURCE_RIVER in coordinator.sources and coordinator.river_alert:
        async_add_entities([RiverAlert(coordinator)])


class RiverAlert(WaterEntity, BinarySensorEntity):
    """On while the river is at or over your alert level."""

    _attr_device_class = BinarySensorDeviceClass.PROBLEM

    def __init__(self, coordinator: WaterCoordinator) -> None:
        super().__init__(coordinator, "river_alert", SOURCE_RIVER)

    @property
    def is_on(self) -> bool | None:
        river, alert = self.coordinator.data.river, self.coordinator.river_alert
        return None if river is None or river.level is None or alert is None else river.level >= alert
