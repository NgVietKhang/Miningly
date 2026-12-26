"""Recalculate the published three-year example from the article's JSON download."""

import json
import sys
from decimal import Decimal, getcontext
from itertools import product
from pathlib import Path

REFERENCE = Path(__file__).resolve().parents[1] / "examples/miningly-study-2.json"
YEARS = (1, 2, 3)
PACKAGE_ORDER = ("L", "WH", "WM", "H", "M")


def check(name, actual, expected):
    if actual != expected:
        raise SystemExit(f"FAIL: {name}: expected {expected}, got {actual}")


def verify(path):
    getcontext().prec = 50
    data = json.loads(path.read_text(), parse_float=Decimal)
    packages = data["packages"]
    check("package IDs", sorted(p["id"] for p in packages), sorted(PACKAGE_ORDER))
    check("discount rate (%)", data["discount_rate_pct"], 10)
    factor = 1 + Decimal(data["discount_rate_pct"]) / 100

    def contribution(p):
        cost = p["tonnes"] * data["mining_cost_usd_per_t_moved"]
        if p["material"] == "waste":
            return -cost
        recovered = Decimal(p["tonnes"]) * p["cu_grade_pct"] * data["cu_recovery_pct"] / 10000
        processing = p["tonnes"] * data["processing_cost_usd_per_t_ore"]
        return recovered * data["cu_price_usd_per_t"] - processing - cost

    # Each position assigns one whole package to a year. Check both capacities
    # before testing access, so the relaxed and full searches value the same work.
    within_limits = {}
    feasible = {}
    blocked = {}
    checked = 0
    for assignment in product(YEARS, repeat=len(packages)):
        checked += 1
        year = {p["id"]: y for p, y in zip(packages, assignment)}
        annual = []
        for y in YEARS:
            group = [p for p in packages if year[p["id"]] == y]
            if sum(p["tonnes"] for p in group) > data["mining_capacity_t_per_year"]:
                break
            ore = sum(p["tonnes"] for p in group if p["material"] == "ore")
            if ore > data["plant_capacity_t_per_year"]:
                break
            annual.append(sum(map(contribution, group)))
        if len(annual) != len(YEARS):
            continue

        check("undiscounted contribution", sum(annual), 27120000)
        key = tuple(year[k] for k in PACKAGE_ORDER)
        pv = sum(value / factor**y for y, value in zip(YEARS, annual))
        within_limits[key] = pv
        blocked[key] = {
            (p["predecessor"], p["id"])
            for p in packages
            if p["predecessor"] and year[p["predecessor"]] >= year[p["id"]]
        }
        if not blocked[key]:
            feasible[key] = pv

    # The published schedules expressed as years in PACKAGE_ORDER.
    wm, wh, upper = (1, 2, 1, 3, 2), (1, 1, 2, 2, 3), (3, 3, 2, 1, 2)
    check("counts", (checked, len(within_limits), len(feasible)), (243, 36, 2))
    check("feasible assignments", set(feasible), {wm, wh})
    best = max(within_limits.values())
    check("unique capacity-only maximum", [k for k, v in within_limits.items() if v == best], [upper])
    check("failed precedence arcs", blocked[upper], {("WH", "H"), ("WM", "M")})
    for label, value, reference in [
        ("WM first", feasible[wm], "21672577.01"),
        ("WH first", feasible[wh], "22134635.61"),
        ("Gain", feasible[wh] - feasible[wm], "462058.60"),
        ("Rejected upper bound", within_limits[upper], "23323365.89"),
        ("Overstatement", within_limits[upper] - feasible[wh], "1188730.28"),
    ]:
        check(label, f"{value:.2f}", reference)
        print(f"{label}: {value:,.2f} USD")
    print("PASS: 2 feasible of 243. All 36 within capacity tie at 0% (27,120,000 USD).")


if __name__ == "__main__":
    verify(Path(sys.argv[1]) if len(sys.argv) > 1 else REFERENCE)
