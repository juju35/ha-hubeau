"""What the readings say: the river's trend, the tap water's conformity, the groundwater against its usual level."""

from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta
from statistics import fmean, quantiles
from typing import Any

from .api import number
from .const import GROUNDWATER_STATES, TAP_WATER_STATES

TREND_HOURS = 3
# Other years needed to call a level high or low.
MIN_YEARS = 5
SEASON_DAYS = 7
FEBRUARY = 2
# The parameters shown first, by their code in the national dictionary (SANDRE).
PARAMETERS: dict[str, str] = {
    "1340": "nitrates",
    "1398": "chlorine",
    "1345": "hardness",
    "1302": "ph",
    "1449": "e_coli",
    "6276": "pesticides",
    "1295": "turbidity",
    "1303": "conductivity",
}
LIMITS = ("conformite_limites_bact_prelevement", "conformite_limites_pc_prelevement")
REFERENCES = ("conformite_references_bact_prelevement", "conformite_references_pc_prelevement")


@dataclass
class River:
    """The level (m) and flow (m³/s) of a river, and where it goes."""

    level: float | None = None
    at: datetime | None = None
    flow: float | None = None
    # Centimetres per hour, over the last hours; centimetres since the day before.
    trend: float | None = None
    change: float | None = None
    history: list[tuple[datetime, float]] = field(default_factory=list)


@dataclass
class TapWater:
    """The last sample of a network, and the last value of each main parameter."""

    state: str | None = None
    day: str | None = None
    conclusion: str | None = None
    # The last samples of the nitrates and the pesticides, the newest first.
    history: dict[str, list[dict[str, Any]]] = field(default_factory=dict)
    parameters: dict[str, dict[str, Any]] = field(default_factory=dict)


@dataclass
class Groundwater:
    """The depth (m) of the groundwater, against the same time of the years before."""

    depth: float | None = None
    at: datetime | date | None = None
    state: str | None = None
    # Centimetres the water rose (negative: fell) in a month.
    change: float | None = None
    months: list[dict[str, Any]] = field(default_factory=list)


def _at(history: list[tuple[datetime, float]], when: datetime) -> tuple[datetime, float] | None:
    """The reading nearest to a time, at most an hour and a half away."""
    near = min(history, key=lambda point: abs(point[0] - when), default=None)
    return near if near and abs(near[0] - when) <= timedelta(minutes=90) else None


def river(
    hourly: list[tuple[datetime, float]],
    last: list[tuple[datetime, float]],
    flow: list[tuple[datetime, float]],
    oldest: datetime,
) -> River:
    """The river now; a level or a flow read before ``oldest`` is not one."""
    history = sorted(dict([*hourly, *last]).items())
    found = River(history=history)
    if flow and flow[-1][0] >= oldest:
        found.flow = flow[-1][1]
    if not history or history[-1][0] < oldest:
        return found
    found.at, found.level = history[-1]
    if (before := _at(history, found.at - timedelta(hours=TREND_HOURS))) and before[0] < found.at:
        hours = (found.at - before[0]).total_seconds() / 3600
        found.trend = round((found.level - before[1]) * 100 / hours, 1)
    if before := _at(history, found.at - timedelta(hours=24)):
        found.change = round((found.level - before[1]) * 100)
    return found


def _measured(text: str) -> bool:
    """Whether the laboratory published a number, not a bound ("<0,1") or a wording ("Traces")."""
    return (
        not text
        or number(text.replace(",", ".").replace("\u202f", "").replace("\xa0", "").replace(" ", "")) is not None
    )


def tap_water(rows: list[dict[str, Any]]) -> TapWater:
    """The conformity of the newest sample; rows come the newest first."""
    found = TapWater()
    if not rows:
        return found
    sample = rows[0]
    found.day = str(sample.get("date_prelevement") or "")[:10] or None
    found.conclusion = sample.get("conclusion_conformite_prelevement")
    if any(sample.get(key) == "N" for key in LIMITS):
        found.state = TAP_WATER_STATES[2]
    elif any(sample.get(key) == "N" for key in REFERENCES):
        found.state = TAP_WATER_STATES[1]
    elif any(sample.get(key) == "C" for key in (*LIMITS, *REFERENCES)):
        found.state = TAP_WATER_STATES[0]
    seen = set()
    for row in rows:
        key = PARAMETERS.get(str(row.get("code_parametre")))
        value = number(row.get("resultat_numerique"))
        if key in ("nitrates", "pesticides"):
            stamp = str(row.get("date_prelevement") or "")
            sample_id = (key, row.get("code_prelevement") or stamp)
            text = str(row.get("resultat_alphanumerique") or "").strip()
            # The number sent along a bound or a wording is 0: it was not measured.
            measured = _measured(text)
            history = found.history.setdefault(key, [])
            if stamp and sample_id not in seen and len(history) < 12 and (not measured or value is not None):
                seen.add(sample_id)
                history.append(
                    {
                        "date": stamp[:10],
                        "value": value if measured else None,
                        "bound": None if measured else text,
                        "unit": row.get("libelle_unite"),
                    }
                )
        if key is None or key in found.parameters or value is None:
            continue
        found.parameters[key] = {
            "value": value,
            # "<0,1": below what the laboratory can measure.
            "text": row.get("resultat_alphanumerique"),
            "unit": row.get("libelle_unite"),
            "limit": row.get("limite_qualite_parametre") or row.get("reference_qualite_parametre"),
            "date": str(row.get("date_prelevement") or "")[:10],
        }
    found.parameters = {key: found.parameters[key] for key in PARAMETERS.values() if key in found.parameters}
    return found


def _rank(depth: float, others: list[float]) -> str:
    """Where a depth stands among the ones of other years: the deeper, the lower the water."""
    share = sum(1 for other in others if other > depth) + sum(1 for other in others if other == depth) / 2
    share /= len(others)
    bounds = (0.1, 0.25, 0.75, 0.9)
    return GROUNDWATER_STATES[sum(share > bound for bound in bounds)]


def groundwater(days: list[tuple[date, float]], live: tuple[datetime, float] | None, today: date) -> Groundwater:
    """The groundwater now, its last twelve months and what is usual for each."""
    found = Groundwater()
    if live and (not days or live[0].date() >= days[-1][0]):
        found.at, found.depth = live
    elif days:
        found.at, found.depth = days[-1]
    if found.depth is None or found.at is None:
        return found
    by_month: dict[tuple[int, int], list[float]] = defaultdict(list)
    for day, depth in days:
        by_month[(day.year, day.month)].append(depth)
    means = {month: fmean(depths) for month, depths in by_month.items()}
    for back in range(11, -1, -1):
        index = today.year * 12 + today.month - 1 - back
        year, month = index // 12, index % 12 + 1
        usual = [mean for (y, m), mean in means.items() if m == month and y < year]
        entry: dict[str, Any] = {"month": f"{year}-{month:02d}", "depth": None, "high": None, "low": None}
        if (year, month) in means:
            entry["depth"] = round(means[(year, month)], 2)
        if len(usual) >= MIN_YEARS:
            tenths = quantiles(usual, n=10, method="inclusive")
            entry["high"], entry["low"] = round(tenths[0], 2), round(tenths[-1], 2)
        found.months.append(entry)
    last = found.at.date() if isinstance(found.at, datetime) else found.at
    # Against the same week of the other years, not the month: the level can move a lot within one.
    season: dict[int, list[float]] = defaultdict(list)
    for day, depth in days:
        for year in (day.year - 1, day.year, day.year + 1):
            # A leap day counts as the day before.
            same = last.replace(year=year, day=min(last.day, 28) if last.month == FEBRUARY else last.day)
            if year < last.year and abs((day - same).days) <= SEASON_DAYS:
                season[year].append(depth)
    if len(season) >= MIN_YEARS:
        found.state = _rank(found.depth, [fmean(depths) for depths in season.values()])
    month_ago = last - timedelta(days=30)
    before = min(days, key=lambda item: abs(item[0] - month_ago), default=None)
    if before and abs(before[0] - month_ago) <= timedelta(days=5):
        found.change = round((before[1] - found.depth) * 100)
    return found
