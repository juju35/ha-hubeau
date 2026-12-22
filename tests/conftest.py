"""Fixtures: answers of the public services, shaped like the real ones."""

from __future__ import annotations

from datetime import date, datetime, timedelta
from math import cos, pi
from pathlib import Path
from typing import Any

import pytest
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.hubeau import api
from custom_components.hubeau.const import DOMAIN

FLOOD_FILE = (Path(__file__).parent / "fixtures" / "flood_vigilance.geojson").read_bytes()
# On the Canche, orange in the recorded file.
STATION = {
    "code_station": "E540031001",
    "libelle_station": "La Canche à Brimeux",
    "longitude_station": 1.8354,
    "latitude_station": 50.4439,
    "en_service": True,
}
HOME = {"latitude": 50.45, "longitude": 1.84}
BSS = "00114X0056/PZ1"


def page(rows: list[dict[str, Any]]) -> dict[str, Any]:
    return {"count": len(rows), "api_version": "1.0", "data": rows}


def iso(at: datetime) -> str:
    return at.strftime("%Y-%m-%dT%H:%M:%SZ")


def observations(now: datetime) -> list[dict[str, Any]]:
    """Two days of heights (mm): flat, then 2 cm/h up over the last ten hours; in no order, as sent."""
    hour = now.replace(minute=0, second=0, microsecond=0)
    rows = [
        {"date_obs": iso(hour - timedelta(hours=h)), "resultat_obs": 1000.0 + 20 * max(0, 10 - h)} for h in range(49)
    ]
    return rows[20:] + rows[:20]


def sample(day: str, code: str, value: float | None, **more: Any) -> dict[str, Any]:
    return {
        "code_prelevement": day,
        "date_prelevement": f"{day}T09:00:00Z",
        "code_parametre": code,
        "libelle_parametre": code,
        "resultat_numerique": value,
        "resultat_alphanumerique": str(value).replace(".", ","),
        "libelle_unite": "mg/L",
        "limite_qualite_parametre": "<=50 mg/L" if code == "1340" else None,
        "reference_qualite_parametre": None,
        "conclusion_conformite_prelevement": "Eau conforme.",
        "conformite_limites_bact_prelevement": "C",
        "conformite_limites_pc_prelevement": "C",
        "conformite_references_bact_prelevement": "C",
        "conformite_references_pc_prelevement": "C",
        **more,
    }


def depth(day: date) -> float:
    """12 m at the middle of the winter, 14 m at the middle of the summer, some centimetres more every year."""
    return round(13 - cos((day.timetuple().tm_yday - 15) / 365 * 2 * pi) + (day.year % 5) * 0.02, 3)


def levels(today: date, years: int = 10) -> list[dict[str, Any]]:
    days = [today - timedelta(days=i) for i in range(1, years * 365)]
    return [{"date_mesure": day.isoformat(), "profondeur_nappe": depth(day)} for day in days]


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Load custom_components/ in every test."""
    yield


@pytest.fixture
def services(aioclient_mock: AiohttpClientMocker) -> AiohttpClientMocker:
    """Every service answering."""
    now = dt_util.utcnow()
    today = dt_util.now().date()
    heights = observations(now)
    last = max(heights, key=lambda row: row["date_obs"])
    aioclient_mock.get(api.TOWN_URL, json=[{"code": "62177", "nom": "Brimeux"}])
    aioclient_mock.get(api.STATIONS_URL, json=page([STATION]))
    aioclient_mock.get(
        api.OBSERVATIONS_URL, params={"grandeur_hydro": "Q"}, json=page([{**last, "resultat_obs": 8050.0}])
    )
    aioclient_mock.get(api.OBSERVATIONS_URL, params={"size": "1"}, json=page([last]))
    aioclient_mock.get(api.OBSERVATIONS_URL, json=page(heights))
    aioclient_mock.get(
        api.NETWORKS_URL,
        json=page(
            [
                {"code_reseau": "062000123", "nom_reseau": "BRIMEUX", "nom_quartier": "-", "annee": "2026"},
                {"code_reseau": "062000123", "nom_reseau": "BRIMEUX", "nom_quartier": "-", "annee": "2025"},
                {"code_reseau": "062000999", "nom_reseau": "OLD", "nom_quartier": "Bourg", "annee": "2025"},
            ]
        ),
    )
    aioclient_mock.get(
        api.SAMPLES_URL, json=page([sample("2026-10-28", "1340", 18.2), sample("2026-03-02", "1345", 19.9)])
    )
    aioclient_mock.get(
        api.PIEZOMETERS_URL,
        json=page(
            [
                {
                    "code_bss": BSS,
                    "libelle_pe": "Forage du Bois",
                    "x": 1.86,
                    "y": 50.46,
                    "date_fin_mesure": today.isoformat(),
                },
                {"code_bss": "CLOSED", "libelle_pe": "Closed", "x": 1.86, "y": 50.46, "date_fin_mesure": "2012-01-01"},
            ]
        ),
    )
    aioclient_mock.get(api.LIVE_LEVELS_URL, json=page([]))
    aioclient_mock.get(api.LEVELS_URL, json=page(levels(today)))
    aioclient_mock.get(api.FLOOD_URL, content=FLOOD_FILE)
    aioclient_mock.get(
        api.FLOOD_STATION_URL,
        json={
            "VigilanceCrues": {
                "CruesHistoriques": [
                    {"LbUsuel": "Crue de mars 2020", "ValHauteur": 1.98},
                    {"LbUsuel": "Crue de novembre 2023", "ValHauteur": "2.09"},
                ]
            }
        },
    )
    aioclient_mock.get(api.DROUGHT_URL, status=404, json={"message": "Aucune zone d'alerte en vigueur"})
    return aioclient_mock


@pytest.fixture
def entry() -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title="Brimeux",
        unique_id="62177",
        data={
            **HOME,
            "commune": "62177",
            "commune_name": "Brimeux",
            "river": STATION["code_station"],
            "river_name": STATION["libelle_station"],
            "river_latitude": STATION["latitude_station"],
            "river_longitude": STATION["longitude_station"],
            "network": "062000123",
            "network_name": "BRIMEUX",
            "groundwater": BSS,
            "groundwater_name": "Forage du Bois",
        },
        options={},
    )
