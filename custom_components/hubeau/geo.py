"""Distances on the ground, precise enough at the scale of a town."""

from __future__ import annotations

import itertools
import json
from collections.abc import Iterator
from math import cos, hypot, radians
from typing import Any

KM_PER_DEGREE = 111.2


def distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Kilometres between two points."""
    return hypot((lon2 - lon1) * cos(radians((lat1 + lat2) / 2)), lat2 - lat1) * KM_PER_DEGREE


def box(latitude: float, longitude: float, radius: float) -> tuple[float, float, float, float]:
    """West, south, east and north of the square around a circle."""
    up = radius / KM_PER_DEGREE
    side = up / max(0.1, cos(radians(latitude)))
    return longitude - side, latitude - up, longitude + side, latitude + up


def _lines(geometry: Any) -> Iterator[list[list[float]]]:
    if not isinstance(geometry, dict):
        return
    shapes = geometry.get("coordinates") or []
    if geometry.get("type") == "LineString":
        yield shapes
    elif geometry.get("type") == "MultiLineString":
        yield from shapes


def _to_line(latitude: float, longitude: float, line: list[list[float]]) -> float:
    """Kilometres from a point to a broken line."""
    scale = cos(radians(latitude))
    points = [((lon - longitude) * scale * KM_PER_DEGREE, (lat - latitude) * KM_PER_DEGREE) for lon, lat, *_ in line]
    best = min((hypot(x, y) for x, y in points), default=float("inf"))
    for (ax, ay), (bx, by) in itertools.pairwise(points):
        dx, dy = bx - ax, by - ay
        if length := dx * dx + dy * dy:
            t = max(0.0, min(1.0, -(ax * dx + ay * dy) / length))
            best = min(best, hypot(ax + t * dx, ay + t * dy))
    return best


def nearest_section(raw: bytes, latitude: float, longitude: float, limit: float) -> dict[str, Any] | None:
    """The section of the flood vigilance file nearest to a point, at most ``limit`` km away: code, name and level.

    Raises ``ValueError`` when the file is not the one expected.
    """
    collection = json.loads(raw)
    sections = collection.get("features") if isinstance(collection, dict) else None
    if not isinstance(sections, list):
        raise ValueError("no sections in the flood vigilance file")
    best, found = limit, None
    for section in sections:
        properties = section.get("properties") or {}
        level = properties.get("NivInfViCr")
        if not isinstance(level, int):
            continue
        away = min((_to_line(latitude, longitude, line) for line in _lines(section.get("geometry"))), default=best + 1)
        if away <= best:
            best, found = away, {"code": properties.get("CdEntCru"), "name": properties.get("lbentcru"), "level": level}
    return found
