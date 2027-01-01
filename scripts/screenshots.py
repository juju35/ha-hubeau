#!/usr/bin/env python3
"""Render the README captures of the Hub'Eau cards (light and dark twins, PNG stills and the river GIF).

The card file is loaded in a bare page with a mock `hass` (neutral, made-up data) and the Home Assistant theme
variables, then captured with Playwright. Animations are frozen for the stills and stepped frame by frame for the
GIF, so a render is byte-identical from one run to the next.

    python scripts/screenshots.py            # Chromium from `playwright install chromium`
    CHROME_PATH=/usr/bin/google-chrome python scripts/screenshots.py
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
CARD = ROOT / "custom_components" / "hubeau" / "frontend" / "hubeau-card.js"
OUT = ROOT / "screenshots"

THEMES = {
    "light": {
        "page": "#f2f2f2",
        "vars": {
            "--card-background-color": "#ffffff",
            "--primary-text-color": "#212121",
            "--secondary-text-color": "#5e5e5e",
            "--secondary-background-color": "#f3f3f3",
            "--divider-color": "rgba(0, 0, 0, 0.12)",
        },
    },
    "dark": {
        "page": "#111111",
        "vars": {
            "--card-background-color": "#1c1c1c",
            "--primary-text-color": "#e1e1e1",
            "--secondary-text-color": "#9b9b9b",
            "--secondary-background-color": "#282828",
            "--divider-color": "rgba(225, 225, 225, 0.12)",
        },
    },
}

NOW = "2026-12-20T14:30:00+00:00"


def level_history(rise: float) -> list[list]:
    """48 hours of river levels, flat then rising by ``rise`` metres."""
    end = datetime.fromisoformat(NOW)
    points = []
    for hour in range(49):
        share = max(0.0, (hour - 18) / 30)
        level = 1.09 + 0.02 * ((hour * 7) % 3 - 1) / 2 + rise * share * share * (3 - 2 * share)
        points.append([(end - timedelta(hours=48 - hour)).isoformat(), round(level, 3)])
    return points


def months() -> list[dict]:
    """A year of groundwater: low at the end of the summer, high at the end of the winter."""
    depths = [13.1, 12.6, 12.1, 11.8, 11.9, 12.3, 12.7, 13.0, 13.2, 13.2, 12.9, 12.5]
    out = []
    for i, depth in enumerate(depths):
        year, month = divmod(2026 * 12 + i, 12)
        out.append({"month": f"{year}-{month + 1:02d}", "depth": depth, "high": round(depth - 0.9 + (i % 3) * 0.1, 2)})
        out[-1]["low"] = round(depth + 0.6 - (i % 2) * 0.1, 2)
    return out


def parameter(value, text, unit, limit):
    return {"value": value, "text": text, "unit": unit, "limit": limit, "date": "2026-12-09"}


PARAMETERS = {
    "nitrates": parameter(18.2, "18,2", "mg/L", "<=50 mg/L"),
    "chlorine": parameter(0.21, "0,21", "mg/L", None),
    "hardness": parameter(14.1, "14,1", "°f", None),
    "ph": parameter(7.8, "7,8", "unité pH", ">=6,5 et <=9 unité pH"),
    "e_coli": parameter(0, "<1", "n/(100mL)", "<=0 n/(100mL)"),
    "pesticides": parameter(0.03, "0,03", "µg/L", "<=0,5 µg/L"),
}


def samples(unit: str, *readings: float | str) -> list[dict]:
    """The past samples of a parameter, the newest first: a number, or the laboratory's text."""
    return [
        {
            "date": f"2026-{12 - i:02d}-09",
            "value": None if isinstance(reading, str) else reading,
            "bound": reading if isinstance(reading, str) else None,
            "unit": unit,
        }
        for i, reading in enumerate(readings)
    ]


SAMPLES = {
    "nitrates": samples("mg/L", 18.2, 17.6, 19.1, 19.1, 16.8, 15.9),
    "pesticides": samples("µg/L", 0.03, "<0,02", 0.05, 0.04),
}
USAGES = [
    {"name": "Watering lawns", "description": "Forbidden."},
    {"name": "Washing the car at home", "description": "Forbidden."},
    {"name": "Filling a private pool", "description": "Forbidden, except the first filling of a new pool."},
    {"name": "Watering a vegetable garden", "description": "Forbidden between 9:00 and 20:00."},
]
FLOODS = [{"name": "Flood of 2016", "level": 1.8}]


def hass_state(scene: str, dark: bool) -> dict:
    """A mock `hass` with the sensors of a place on one device."""
    rise = {"rising": 0.37, "flood": 0.62}.get(scene, 0.0)
    history = level_history(rise)
    level = history[-1][1]
    dry = scene == "drought"
    flood = {"flood": "orange", "rising": "yellow"}.get(scene, "green")
    sensors = {
        "river_level": (
            level,
            {
                "station": "Mill River at the Old Bridge",
                "change_24h": round((level - history[-25][1]) * 100),
                "alert_level": 1.6,
                "past_floods": FLOODS,
                "history": history,
            },
        ),
        "river_flow": (48.2 if rise else 7.4, {}),
        "river_trend": ({"rising": 1.4, "flood": 2.6}.get(scene, 0.0), {}),
        "flood_vigilance": (flood, {"section": "Mill River"}),
        "tap_water": (
            "compliant",
            {
                "network": "North valley",
                "sampled_on": "2026-12-09",
                "conclusion": "The water distributed meets every limit and reference of quality.",
                "history": SAMPLES,
                "parameters": PARAMETERS,
            },
        ),
        "groundwater_depth": (
            12.4,
            {"station": "Piezometer of the Lime Kiln", "change_30d": 18, "months": months()},
        ),
        "groundwater_level": ("normal", {}),
        "drought": (
            "reinforced_alert" if dry else "none",
            {"usages": USAGES if dry else [], "until": "2026-12-31" if dry else None, "order_url": None},
        ),
    }
    return {
        "language": "en",
        "locale": {"language": "en"},
        "config": {"time_zone": "UTC"},
        "themes": {"darkMode": dark},
        "devices": {"dev1": {"id": "dev1", "name": "Millbrook"}},
        "entities": {
            f"sensor.{key}": {
                "entity_id": f"sensor.{key}",
                "platform": "hubeau",
                "translation_key": key,
                "device_id": "dev1",
            }
            for key in sensors
        },
        "states": {
            f"sensor.{key}": {"entity_id": f"sensor.{key}", "state": str(state), "attributes": attributes}
            for key, (state, attributes) in sensors.items()
        },
    }


# name -> (card type, scene, width, actions)
SCENES = {
    "card": ("hubeau-card", "rising", 440, []),
    "tap-water": ("hubeau-card", "calm", 440, [".lb.b", "[data-k=h-nitrates] summary"]),
    "groundwater": ("hubeau-card", "calm", 440, [".lb.c"]),
    "drought": ("hubeau-card", "drought", 440, [".lb.d"]),
    "flood": ("hubeau-card", "flood", 440, []),
    "narrow": ("hubeau-card", "calm", 300, []),
    "mini": ("hubeau-mini-card", "calm", 440, []),
    "mini-flood": ("hubeau-mini-card", "flood", 440, []),
    "mini-zoom": ("hubeau-mini-card", "calm", 440, [".zoom"]),
}
GIFS = {"river": ("hubeau-mini-card", "calm", 440, [])}

FREEZE = """(t) => {
  const roots = [document];
  const walk = (node) => {
    if (!node.shadowRoot) return;
    roots.push(node.shadowRoot);
    node.shadowRoot.querySelectorAll('*').forEach(walk);
  };
  document.querySelectorAll('*').forEach(walk);
  for (const root of roots) for (const a of root.getAnimations()) { a.pause(); a.currentTime = t; }
}"""


def ha_elements() -> str:
    """Stand-ins for <ha-card> and <ha-icon>, with the icons the card names."""
    icons = json.loads((ROOT / "scripts" / "icons.json").read_text(encoding="utf-8"))
    return (
        f"const ICONS = {json.dumps(icons)};"
        """
customElements.define('ha-card', class extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML =
      '<style>:host{display:block;background:var(--card-background-color);border-radius:12px;' +
      'border:1px solid var(--divider-color);color:var(--primary-text-color);overflow:hidden}</style><slot></slot>';
  }
});
customElements.define('ha-icon', class extends HTMLElement {
  static get observedAttributes() { return ["icon"]; }
  attributeChangedCallback() { if (this.isConnected) this.connectedCallback(); }
  connectedCallback() {
    const path = ICONS[this.getAttribute('icon').slice(4)] || '';
    // Drawn again when the card changes the icon in place.
    (this.shadowRoot || this.attachShadow({ mode: 'open' })).innerHTML =
      '<style>:host{display:inline-flex}</style><svg viewBox="0 0 24 24" style="width:var(--mdc-icon-size,24px);' +
      'height:var(--mdc-icon-size,24px);fill:currentColor"><path d="' + path + '"/></svg>';
  }
});"""
    )


def page_html(theme: dict, width: int) -> str:
    scripts = f"<script>{ha_elements()}</script><script>{CARD.read_text(encoding='utf-8')}</script>"
    variables = "".join(f"{k}:{v};" for k, v in theme["vars"].items())
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
html,body{{margin:0;background:{theme["page"]};font-family:Roboto,sans-serif}}
#frame{{display:inline-block;padding:16px;background:{theme["page"]};{variables}}}
#frame>*{{display:block;width:{width}px}}
</style></head><body><div id="frame"></div>{scripts}</body></html>"""


def mount(page: Page, kind: str, scene: str, width: int, dark: bool) -> None:
    theme = THEMES["dark" if dark else "light"]
    # A new document each time: the card's script declares names that cannot be declared twice.
    page.goto("about:blank")
    page.set_content(page_html(theme, width))
    page.evaluate(
        """([kind, hass]) => {
          const card = document.createElement(kind);
          card.setConfig({});
          document.getElementById('frame').appendChild(card);
          card.hass = hass;
        }""",
        [kind, hass_state(scene, dark)],
    )
    page.wait_for_timeout(50)


def act(page: Page, selectors: list[str]) -> None:
    for selector in selectors:
        page.locator(f"#frame > * >> {selector}").click()
        page.wait_for_timeout(50)


def stills(page: Page) -> list[str]:
    written = []
    for name, (kind, scene, width, actions) in SCENES.items():
        for dark in (False, True):
            mount(page, kind, scene, width, dark)
            act(page, actions)
            page.evaluate(FREEZE, 0)
            file = OUT / f"{name}{'-dark' if dark else ''}.png"
            page.locator("#frame").screenshot(path=str(file), animations="disabled")
            written.append(file.name)
    return written


def gifs(page: Page) -> list[str]:
    written = []
    frames, period = 40, 4000  # one loop of the river animation, in ms
    for name, (kind, scene, width, actions) in GIFS.items():
        for dark in (False, True):
            mount(page, kind, scene, width, dark)
            act(page, actions)
            with tempfile.TemporaryDirectory() as tmp:
                for i in range(frames):
                    page.evaluate(FREEZE, i * period / frames)
                    page.locator("#frame").screenshot(path=f"{tmp}/f{i:03d}.png")
                file = OUT / f"{name}{'-dark' if dark else ''}.gif"
                fps = frames * 1000 / period
                palette = f"{tmp}/palette.png"
                subprocess.run(
                    [
                        "ffmpeg",
                        "-loglevel",
                        "error",
                        "-y",
                        "-framerate",
                        str(fps),
                        "-i",
                        f"{tmp}/f%03d.png",
                        "-vf",
                        "palettegen=stats_mode=diff",
                        palette,
                    ],
                    check=True,
                )
                subprocess.run(
                    [
                        "ffmpeg",
                        "-loglevel",
                        "error",
                        "-y",
                        "-framerate",
                        str(fps),
                        "-i",
                        f"{tmp}/f%03d.png",
                        "-i",
                        palette,
                        "-lavfi",
                        "paletteuse=dither=none",
                        "-loop",
                        "0",
                        "-fflags",
                        "+bitexact",
                        str(file),
                    ],
                    check=True,
                )
            written.append(file.name)
    return written


def main() -> int:
    if not shutil.which("ffmpeg"):
        print("ffmpeg is required for the GIF captures", file=sys.stderr)
        return 1
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get("CHROME_PATH") or None,
            args=["--disable-partial-raster", "--font-render-hinting=none", "--disable-lcd-text"],
        )
        page = browser.new_page(device_scale_factor=2, timezone_id="Europe/Paris", locale="en-US")
        written = stills(page) + gifs(page)
        browser.close()
    expected = set(written)
    for stale in OUT.iterdir():
        if stale.name not in expected:
            stale.unlink()
    print(json.dumps(sorted(written)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
