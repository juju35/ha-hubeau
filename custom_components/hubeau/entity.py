"""Base entity: one service device per followed place."""

from __future__ import annotations

from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import WaterCoordinator


class WaterEntity(CoordinatorEntity[WaterCoordinator]):
    """An entity of a followed place, available while its source answers."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: WaterCoordinator, key: str, source: str) -> None:
        super().__init__(coordinator)
        entry = coordinator.config_entry
        self._source = source
        self._attr_translation_key = key
        self._attr_unique_id = f"{entry.unique_id or entry.entry_id}_{key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.unique_id or entry.entry_id)},
            name=entry.title,
            manufacturer="Hub'Eau, Vigicrues, VigiEau",
            model="Water",
            entry_type=DeviceEntryType.SERVICE,
            configuration_url="https://hubeau.eaufrance.fr/",
        )

    @property
    def available(self) -> bool:
        return super().available and self.coordinator.fresh(self._source)
