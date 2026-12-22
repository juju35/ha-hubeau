"""Client of the French open data on water.

- Hub'Eau (https://hubeau.eaufrance.fr): rivers (``hydrometrie``), tap water (``qualite_eau_potable``) and groundwater
  (``niveaux_nappes``);
- Vigicrues (https://www.vigicrues.gouv.fr): flood vigilance of the rivers' sections, past floods of a station;
- VigiEau (https://vigieau.gouv.fr): drought restrictions of a place;
- the API Géo (https://geo.api.gouv.fr): the town of a place.
"""

from __future__ import annotations

import asyncio
import json
from dataclasses import dataclass, field
from datetime import UTC, date, datetime, timedelta
from typing import Any

import aiohttp

from .const import DROUGHT_LEVELS
from .geo import box, distance

HUBEAU = "https://hubeau.eaufrance.fr/api"
STATIONS_URL = f"{HUBEAU}/v2/hydrometrie/referentiel/stations"
OBSERVATIONS_URL = f"{HUBEAU}/v2/hydrometrie/observations_tr"
NETWORKS_URL = f"{HUBEAU}/v1/qualite_eau_potable/communes_udi"
SAMPLES_URL = f"{HUBEAU}/v1/qualite_eau_potable/resultats_dis"
PIEZOMETERS_URL = f"{HUBEAU}/v1/niveaux_nappes/stations"
LEVELS_URL = f"{HUBEAU}/v1/niveaux_nappes/chroniques"
LIVE_LEVELS_URL = f"{HUBEAU}/v1/niveaux_nappes/chroniques_tr"
FLOOD_URL = "https://www.vigicrues.gouv.fr/services/InfoVigiCru.geojson"
FLOOD_STATION_URL = "https://www.vigicrues.gouv.fr/services/station.json"
DROUGHT_URL = "https://api.vigieau.gouv.fr/api/zones"
TOWN_URL = "https://geo.api.gouv.fr/communes"

TIMEOUT = aiohttp.ClientTimeout(total=60)
NOT_FOUND = 404
# An answer above this size (a year of tap water samples is several megabytes) is parsed out of the event loop.
BIG_ANSWER = 200_000
# VigiEau's words -> the states of the drought sensor.
DROUGHT = {
    "vigilance": DROUGHT_LEVELS[1],
    "alerte": DROUGHT_LEVELS[2],
    "alerte_renforcee": DROUGHT_LEVELS[3],
    "crise": DROUGHT_LEVELS[4],
}
# A piezometer without any reading for this long is closed.
PIEZOMETER_CLOSED = timedelta(days=120)


class ApiError(Exception):
    """A service could not be reached or answered something unexpected."""


@dataclass(frozen=True)
class Place:
    """Something to follow, and how far it is (km)."""

    code: str
    name: str
    distance: float = 0.0
    latitude: float | None = None
    longitude: float | None = None


@dataclass
class DroughtOrder:
    """The restrictions in force at a place."""

    level: str = DROUGHT_LEVELS[0]
    zones: list[dict[str, str]] = field(default_factory=list)
    usages: list[dict[str, str]] = field(default_factory=list)
    until: str | None = None
    url: str | None = None


def number(value: Any) -> float | None:
    """A number of an answer, sent as a number or as text."""
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def moment(value: Any) -> datetime | None:
    """A UTC time of an answer."""
    try:
        parsed = datetime.fromisoformat(str(value))
    except ValueError:
        return None
    return parsed if parsed.tzinfo else None


def _reason(err: Exception) -> str:
    """Why a request failed, without its address: it holds the position of the place, and this goes to the log."""
    if isinstance(err, aiohttp.ClientResponseError):
        return f"HTTP {err.status}"
    return type(err).__name__


class WaterApi:
    """Reads the services; every method raises ``ApiError`` when one does not answer."""

    def __init__(self, session: aiohttp.ClientSession) -> None:
        self._session = session

    async def _get(self, url: str, params: dict[str, Any], missing: Any = None) -> Any:
        """The JSON of an answer; ``missing`` on a 404, when it is a normal answer of the service."""
        try:
            async with self._session.get(url, params=params, timeout=TIMEOUT) as response:
                if response.status == NOT_FOUND and missing is not None:
                    return missing
                response.raise_for_status()
                raw = await response.read()
            if len(raw) > BIG_ANSWER:
                return await asyncio.get_running_loop().run_in_executor(None, json.loads, raw)
            return json.loads(raw)
        except (aiohttp.ClientError, TimeoutError, ValueError) as err:
            raise ApiError(f"{url}: {_reason(err)}") from err

    async def _data(self, url: str, params: dict[str, Any]) -> list[dict[str, Any]]:
        """The records of a Hub'Eau answer."""
        answer = await self._get(url, params)
        rows = answer.get("data") if isinstance(answer, dict) else None
        if not isinstance(rows, list):
            raise ApiError(f"{url}: no data in the answer")
        return [row for row in rows if isinstance(row, dict)]

    async def async_town(self, latitude: float, longitude: float) -> Place | None:
        """The town of a place (None outside France)."""
        towns = await self._get(TOWN_URL, {"lat": latitude, "lon": longitude, "fields": "code,nom"})
        if not isinstance(towns, list):
            raise ApiError(f"{TOWN_URL}: unexpected answer")
        return Place(towns[0]["code"], towns[0]["nom"]) if towns else None

    async def async_rivers(self, latitude: float, longitude: float, radius: float) -> list[Place]:
        """The river stations in service around a place, the nearest first."""
        rows = await self._data(
            STATIONS_URL,
            {
                "latitude": latitude,
                "longitude": longitude,
                "distance": radius,
                "en_service": "true",
                "format": "json",
                "size": 200,
            },
        )
        return self._places(
            rows,
            latitude,
            longitude,
            radius,
            ("code_station", "libelle_station", "latitude_station", "longitude_station"),
        )

    async def async_piezometers(self, latitude: float, longitude: float, radius: float, today: date) -> list[Place]:
        """The piezometers still read around a place, the nearest first."""
        west, south, east, north = box(latitude, longitude, radius)
        rows = await self._data(
            PIEZOMETERS_URL,
            {"bbox": f"{west:.4f},{south:.4f},{east:.4f},{north:.4f}", "format": "json", "size": 500},
        )
        closed = (today - PIEZOMETER_CLOSED).isoformat()
        rows = [
            {**row, "name": row.get("libelle_pe") or row.get("nom_commune") or row.get("code_bss")}
            for row in rows
            if str(row.get("date_fin_mesure") or "") >= closed
        ]
        return self._places(rows, latitude, longitude, radius, ("code_bss", "name", "y", "x"))

    @staticmethod
    def _places(
        rows: list[dict[str, Any]], latitude: float, longitude: float, radius: float, keys: tuple[str, str, str, str]
    ) -> list[Place]:
        code, name, lat, lon = keys
        found = {}
        for row in rows:
            y, x = number(row.get(lat)), number(row.get(lon))
            if not row.get(code) or y is None or x is None:
                continue
            away = distance(latitude, longitude, y, x)
            if away <= radius:
                found[row[code]] = Place(row[code], str(row.get(name) or row[code]).strip(), away, y, x)
        return sorted(found.values(), key=lambda place: place.distance)

    async def async_networks(self, town: str) -> list[Place]:
        """The tap water networks of a town, as of the last year published."""
        rows = await self._data(NETWORKS_URL, {"code_commune": town, "size": 1000})
        year = max((str(row.get("annee") or "") for row in rows), default="")
        networks: dict[str, tuple[str, list[str]]] = {}
        for row in rows:
            if str(row.get("annee") or "") != year or not row.get("code_reseau"):
                continue
            _, areas = networks.setdefault(row["code_reseau"], (row.get("nom_reseau") or row["code_reseau"], []))
            if (area := (row.get("nom_quartier") or "-").strip()) != "-" and area not in areas:
                areas.append(area)
        return [
            Place(code, f"{name} ({', '.join(areas)})" if areas else name) for code, (name, areas) in networks.items()
        ]

    async def async_observations(
        self, station: str, quantity: str, since: datetime | None = None
    ) -> list[tuple[datetime, float]]:
        """Heights (``H``, m) or flows (``Q``, m³/s) of a station, in order: one per hour since a time, or the last."""
        params: dict[str, Any] = {"code_entite": station, "grandeur_hydro": quantity, "fields": "date_obs,resultat_obs"}
        if since is None:
            params["size"] = 1
        else:
            params |= {"date_debut_obs": since.strftime("%Y-%m-%dT%H:%M:%SZ"), "timestep": 60, "size": 1000}
        found = {}
        for row in await self._data(OBSERVATIONS_URL, params):
            at, value = moment(row.get("date_obs")), number(row.get("resultat_obs"))
            if at is not None and value is not None:
                # Sent in millimetres and litres per second.
                found[at] = value / 1000
        return sorted(found.items())

    async def async_samples(self, network: str, since: date) -> list[dict[str, Any]]:
        """The results of the tap water samples of a network since a day, the newest first."""
        fields = (
            "code_prelevement,date_prelevement,code_parametre,libelle_parametre,resultat_numerique,"
            "resultat_alphanumerique,libelle_unite,limite_qualite_parametre,reference_qualite_parametre,"
            "conclusion_conformite_prelevement,conformite_limites_bact_prelevement,conformite_limites_pc_prelevement,"
            "conformite_references_bact_prelevement,conformite_references_pc_prelevement"
        )
        rows = await self._data(
            SAMPLES_URL,
            {"code_reseau": network, "date_min_prelevement": since.isoformat(), "fields": fields, "size": 20000},
        )
        return sorted(rows, key=lambda row: str(row.get("date_prelevement") or ""), reverse=True)

    async def async_levels(self, piezometer: str, since: date) -> list[tuple[date, float]]:
        """The depth of the groundwater (m), one per day since a day, in order."""
        rows = await self._data(
            LEVELS_URL,
            {
                "code_bss": piezometer,
                "date_debut_mesure": since.isoformat(),
                "fields": "date_mesure,profondeur_nappe",
                "size": 20000,
            },
        )
        found = {}
        for row in rows:
            depth = number(row.get("profondeur_nappe"))
            try:
                day = date.fromisoformat(str(row.get("date_mesure"))[:10])
            except ValueError:
                continue
            if depth is not None:
                found[day] = depth
        return sorted(found.items())

    async def async_live_level(self, piezometer: str) -> tuple[datetime, float] | None:
        """The last depth sent by a piezometer read in near real time (None for the others)."""
        rows = await self._data(LIVE_LEVELS_URL, {"code_bss": piezometer, "size": 1, "sort": "desc"})
        depth = number(rows[0].get("profondeur_nappe")) if rows else None
        # Milliseconds, or an ISO time on some stations.
        stamp = rows[0].get("timestamp_mesure") if rows else None
        at = datetime.fromtimestamp(stamp / 1000, tz=UTC) if isinstance(stamp, int | float) else moment(stamp)
        return None if depth is None or at is None else (at, depth)

    async def async_flood_file(self) -> bytes:
        """The flood vigilance of every section of the country (GeoJSON, 2 MB: parsed out of the event loop)."""
        try:
            async with self._session.get(FLOOD_URL, timeout=TIMEOUT) as response:
                response.raise_for_status()
                return await response.read()
        except (aiohttp.ClientError, TimeoutError) as err:
            raise ApiError(f"{FLOOD_URL}: {_reason(err)}") from err

    async def async_past_floods(self, station: str) -> list[dict[str, Any]]:
        """The floods remembered at a station, the highest first (none for a station Vigicrues does not follow)."""
        answer = await self._get(FLOOD_STATION_URL, {"CdStationHydro": station}, missing={})
        vigilance = answer.get("VigilanceCrues") if isinstance(answer, dict) else None
        floods = vigilance.get("CruesHistoriques") if isinstance(vigilance, dict) else None
        found = [
            {"name": str(flood.get("LbUsuel") or "").strip(), "level": level}
            for flood in floods or []
            if isinstance(flood, dict) and (level := number(flood.get("ValHauteur"))) is not None
        ]
        return sorted(found, key=lambda flood: -flood["level"])

    async def async_drought(self, latitude: float, longitude: float) -> DroughtOrder:
        """The restrictions of a place for private persons (a 404 says there are none)."""
        zones = await self._get(DROUGHT_URL, {"lat": latitude, "lon": longitude, "profil": "particulier"}, missing=[])
        if not isinstance(zones, list):
            raise ApiError(f"{DROUGHT_URL}: unexpected answer")
        order = DroughtOrder()
        for zone in zones:
            level = DROUGHT.get(str(zone.get("niveauGravite") or "").lower())
            if level is None:
                continue
            order.zones.append({"type": zone.get("type") or "", "name": zone.get("nom") or "", "level": level})
            if DROUGHT_LEVELS.index(level) <= DROUGHT_LEVELS.index(order.level):
                continue
            act = zone.get("arrete") or {}
            usages = zone.get("usages")
            order.level = level
            order.until = str(act.get("dateFinValidite") or "")[:10] or None
            order.url = act.get("cheminFichier")
            order.usages = [
                {"name": usage.get("nom") or "", "description": usage.get("description") or ""}
                for usage in (usages if isinstance(usages, list) else [])
                if isinstance(usage, dict)
            ]
        return order
