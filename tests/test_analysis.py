"""What the readings say, without Home Assistant."""

from __future__ import annotations

from datetime import UTC, date, datetime, timedelta

import pytest

from custom_components.hubeau import analysis
from custom_components.hubeau.geo import box, distance, nearest_section

from .conftest import FLOOD_FILE, STATION, depth, sample

NOW = datetime(2026, 12, 20, 14, 0, tzinfo=UTC)


def _hourly(level) -> list[tuple[datetime, float]]:
    return [(NOW - timedelta(hours=h), level(h)) for h in range(48, -1, -1)]


def test_river_trend_and_change() -> None:
    river = analysis.river(_hourly(lambda h: 1 + 0.02 * max(0, 10 - h)), [], [(NOW, 8.05)], NOW - timedelta(hours=24))
    assert (river.level, river.flow) == (1.2, 8.05)
    assert river.trend == 2.0
    assert river.change == 20


def test_river_newest_reading_between_two_hours() -> None:
    at = NOW + timedelta(minutes=25)
    river = analysis.river(_hourly(lambda h: 1.0), [(at, 1.05)], [], NOW - timedelta(hours=24))
    assert (river.at, river.level, river.flow) == (at, 1.05, None)


def test_river_stale_or_silent() -> None:
    """An old reading stays in the history but is no longer the level now."""
    river = analysis.river(_hourly(lambda h: 1.0), [], [(NOW, 3.0)], NOW + timedelta(hours=1))
    assert (river.level, river.flow, river.trend) == (None, None, None)
    assert len(river.history) == 49
    assert analysis.river([], [], [], NOW).level is None


def test_river_single_reading_has_no_trend() -> None:
    river = analysis.river([], [(NOW, 1.0)], [], NOW - timedelta(hours=24))
    assert (river.level, river.trend, river.change) == (1.0, None, None)


@pytest.mark.parametrize(
    ("more", "state"),
    [
        ({}, "compliant"),
        ({"conformite_references_pc_prelevement": "N"}, "attention"),
        ({"conformite_limites_bact_prelevement": "N", "conformite_references_pc_prelevement": "N"}, "non_compliant"),
        (dict.fromkeys((*analysis.LIMITS, *analysis.REFERENCES)), None),
    ],
)
def test_tap_water_state(more, state) -> None:
    """The newest sample decides, whatever the older ones said."""
    old = sample("2026-10-21", "1340", 20.0, conformite_limites_pc_prelevement="N")
    water = analysis.tap_water([sample("2026-10-28", "1340", 18.2, **more), old])
    assert water.state == state
    assert water.day == "2026-10-28"
    assert water.parameters["nitrates"]["value"] == 18.2


def test_tap_water_parameters() -> None:
    """The last value of each main parameter, in the order shown; the others are left out."""
    rows = [
        sample("2026-10-28", "9999", 1.0),
        sample("2026-10-28", "1345", None),
        sample("2026-10-01", "1345", 19.9),
        sample("2026-09-01", "1345", 25.0),
        sample("2026-09-01", "1340", 12.0),
    ]
    water = analysis.tap_water(rows)
    assert list(water.parameters) == ["nitrates", "hardness"]
    assert water.parameters["hardness"]["value"] == 19.9
    assert water.parameters["hardness"]["date"] == "2026-10-01"
    assert analysis.tap_water([]).state is None


TODAY = date(2026, 12, 20)


def _days(years: int = 10) -> list[tuple[date, float]]:
    return [(day, depth(day)) for i in range(years * 365, 0, -1) if (day := TODAY - timedelta(days=i))]


def test_groundwater_against_the_same_season() -> None:
    days = _days()
    water = analysis.groundwater(days, None, TODAY)
    assert water.state == "normal"
    assert water.at == TODAY - timedelta(days=1)
    assert water.change > 0, "the water rises in December"
    assert [m["month"] for m in water.months][::11] == ["2026-01", "2026-12"]
    assert all(m["high"] <= m["low"] for m in water.months)
    assert analysis.groundwater(days, (NOW, 20.0), TODAY).state == "very_low"
    assert analysis.groundwater(days, (NOW, 5.0), TODAY).state == "very_high"


def test_groundwater_season_goes_over_new_year() -> None:
    """At the end of December, the first days of January of the same winter count too."""
    today = date(2026, 12, 31)
    days = [(date(year, 1, 5), 10.0) for year in range(2015, 2027)] + [(today, 9.0)]
    assert analysis.groundwater(days, None, today).state is not None


def test_groundwater_short_history() -> None:
    water = analysis.groundwater(_days(2), None, TODAY)
    assert water.depth is not None
    assert water.state is None
    assert water.months[0]["low"] is None
    assert analysis.groundwater([], None, TODAY).depth is None
    old = analysis.groundwater(_days(), (NOW - timedelta(days=300), 5.0), TODAY)
    assert old.depth != 5.0, "an older live reading does not replace the daily one"


def test_nearest_section() -> None:
    place = (STATION["latitude_station"], STATION["longitude_station"])
    found = nearest_section(FLOOD_FILE, *place, 5)
    assert found == {"code": "AP16", "name": "Canche", "level": 3}
    assert nearest_section(FLOOD_FILE, 48.11, -1.68, 10) is None
    for wrong in (b"<html>", b"[]", b"{}"):
        with pytest.raises(ValueError):
            nearest_section(wrong, *place, 5)


def test_distances() -> None:
    assert distance(48.11, -1.68, 48.8566, 2.3522) == pytest.approx(308, abs=3)
    west, south, east, north = box(48.0, 2.0, 10)
    assert distance(48.0, west, 48.0, east) == pytest.approx(20, abs=0.1)
    assert distance(south, 2.0, north, 2.0) == pytest.approx(20, abs=0.1)


def test_sample_history() -> None:
    rows = [
        {"date_prelevement": f"2026-12-{n:02}", "code_parametre": "1340", "resultat_numerique": n}
        for n in range(20, 0, -1)
    ]
    rows.insert(0, {**rows[0], "code_parametre": "6276", "resultat_alphanumerique": "<0,1"})
    water = analysis.tap_water([rows[0], *rows])
    assert len(water.history["nitrates"]) == 12
    assert water.history["nitrates"][-1]["value"] == 9
    assert len(water.history["pesticides"]) == 1
    assert water.history["pesticides"][0]["value"] is None


def test_sample_history_same_day() -> None:
    """Two samples of a day are both kept; the same one sent twice counts once."""
    morning = sample("2026-12-09", "1340", 18.0, code_prelevement="a")
    evening = sample("2026-12-09", "1340", 17.0, code_prelevement="b")
    history = analysis.tap_water([evening, morning, morning]).history["nitrates"]
    assert [point["value"] for point in history] == [17.0, 18.0]


@pytest.mark.parametrize(
    ("text", "value", "bound"),
    [
        ("0,03", 0.03, None),
        ("1 200", 1200.0, None),
        ("", 0.03, None),
        ("<0,1", None, "<0,1"),
        ("N.D.", None, "N.D."),
        ("Traces", None, "Traces"),
    ],
)
def test_sample_history_wording(text, value, bound) -> None:
    """A bound or a wording is shown as published, never as the 0 sent along."""
    row = sample("2026-12-09", "6276", value or 0, resultat_alphanumerique=text)
    (point,) = analysis.tap_water([row]).history["pesticides"]
    assert (point["value"], point["bound"]) == (value, bound)
