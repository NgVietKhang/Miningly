"""An Son Copper Mine · Synthetic data. Independent whole-parcel valuation."""

import csv
import json
from decimal import Decimal as D, getcontext
from itertools import permutations

getcontext().prec = 50
TIE = D("0.005")
RATE = "discount_rate_pct"
PRICE = "cu_price_usd_per_t"


def read_inputs(folder):
    with (folder / "miningly-cu-5y.csv").open(encoding="utf-8", newline="") as stream:
        schedule = [{k: D(v) for k, v in row.items()} for row in csv.DictReader(stream)]
    if [row["year"] for row in schedule] != [1, 2, 3, 4, 5]:
        raise ValueError("Expected the Study 1 schedule in year order (1–5)")
    assumptions = json.loads((folder / "miningly-cu-assumptions.json").read_text(),
                             parse_int=D, parse_float=D)
    return schedule, assumptions


def value(schedule, p, source=0, target=0, tonnes=0):
    """Move ore and metal directly. Reprice all six cash flows, including capital."""
    parcel_grade = schedule[source - 1]["cu_grade_pct"] if source else 0
    capital = -p["initial_capex_usd"]
    rows, violations = [], []
    for row in schedule:
        year = int(row["year"])
        change = tonnes if year == target else -tonnes if year == source else 0
        ore = row["ore_t"] + change
        waste = row["waste_t"]
        if ore < 0:
            raise ValueError(f"Y{year} has negative ore")
        metal = (row["ore_t"] * row["cu_grade_pct"] + change * parcel_grade) / 100
        recovered = metal * p["cu_recovery_pct"] / 100
        revenue = recovered * p[PRICE]
        mining = (ore + waste) * p["mining_cost_usd_per_t_moved"]
        processing = ore * p["processing_cost_usd_per_t_ore"]
        fixed = p["fixed_cost_usd_per_year"]
        closure = p["closure_cost_usd"] if year == 5 else 0
        cash = revenue - mining - processing - fixed - closure
        rows.append(dict(
            year=year, ore_t=ore, waste_t=waste, movedT=ore + waste,
            cu_grade_pct=100 * metal / ore if ore else row["cu_grade_pct"],
            strippingRatio=waste / ore if ore else None,
            containedCuT=metal, recoveredCuT=recovered, revenueUsd=revenue,
            miningCostUsd=mining, processingCostUsd=processing, fixedCostUsd=fixed,
            operatingCostUsd=mining + processing + fixed, closureCostUsd=closure,
            cashFlowUsd=cash, presentValueUsd=cash / (1 + p[RATE] / 100) ** year,
        ))
        for kind, load in (("mining", ore + waste), ("plant", ore)):
            excess = load - p[f"{kind}_capacity_t_per_year"]
            if excess > 0:
                violations.append(dict(year=year, type=kind, excessT=excess))
    return dict(
        assumptions=p, schedule=rows, capacityViolations=violations,
        yearZero=dict(year=0, cashFlowUsd=capital, presentValueUsd=capital),
        totalCashFlowUsd=capital + sum(row["cashFlowUsd"] for row in rows),
        npvUsd=capital + sum(row["presentValueUsd"] for row in rows),
    )


def margins(plan):
    p = plan["assumptions"]
    return [dict(year=row["year"], miningT=p["mining_capacity_t_per_year"] - row["movedT"],
                 plantT=p["plant_capacity_t_per_year"] - row["ore_t"])
            for row in plan["schedule"]]


def check_balance(a, b):
    for key in ("ore_t", "containedCuT", "recoveredCuT"):
        if sum(r[key] for r in a["schedule"]) != sum(r[key] for r in b["schedule"]):
            raise ValueError(f"Transfer changed total {key}")
    if a["totalCashFlowUsd"] != b["totalCashFlowUsd"]:
        raise ValueError("Transfer changed undiscounted cash flow")


def search(schedule, p):
    a = value(schedule, p)
    if a["capacityViolations"]:
        raise ValueError(f'Invalid A: {a["capacityViolations"]}')
    baseline = dict(kind="unchanged", tonnes=0, npvUsd=a["npvUsd"], deltaNpvUsd=0,
                    margins=margins(a), tied=False)
    ranked, blocked = [baseline], []
    plans = {"A": a}
    for s, t in permutations(range(1, 6), 2):
        room = baseline["margins"][t - 1]
        bounds = dict(source=schedule[s - 1]["ore_t"], mining=room["miningT"], plant=room["plantT"])
        tonnes = int(min(bounds.values()))
        route = dict(fromYear=s, toYear=t, limiting=[k for k, v in bounds.items() if v < tonnes + 1])
        if not tonnes:
            blocked.append(route)
            continue
        b = value(schedule, p, s, t, tonnes)
        check_balance(a, b)
        if b["capacityViolations"]:
            raise ValueError(f"Endpoint exceeds capacity: {route}")
        plans[f"{s}-{t}"] = b
        # Derive the margin from the target year's cash receipt, independently of discounting.
        received = b["schedule"][t - 1]["cashFlowUsd"] - a["schedule"][t - 1]["cashFlowUsd"]
        ranked.append(dict(**route, kind="transfer", tonnes=tonnes, npvUsd=b["npvUsd"],
                           deltaNpvUsd=b["npvUsd"] - a["npvUsd"], marginUsdPerT=received / tonnes,
                           margins=margins(b), tied=False))

    ranked.sort(key=lambda c: c["deltaNpvUsd"], reverse=True)
    leaders = [c for c in ranked if ranked[0]["deltaNpvUsd"] - c["deltaNpvUsd"] <= TIE]
    if len(leaders) > 1:
        for c in leaders:
            c["tied"] = True
        ranked[:len(leaders)] = sorted(leaders, key=lambda c: (
            c["tonnes"], c.get("fromYear"), c.get("toYear")))
    return dict(ok=True, baseline=baseline, ranked=ranked, blocked=blocked, best=ranked[0]), plans


def crossover(schedule, p, fixed):
    """Bisect the difference of two full project NPVs, excluding the zero-rate tie."""
    def gap(rate):
        a, b = [value(schedule, {**p, RATE: rate}, *move) for move in fixed]
        return a["npvUsd"] - b["npvUsd"]

    low, high = D(5), D(10)
    if not gap(low) < 0 < gap(high):
        raise ValueError("Expected a positive crossover between 5% and 10%")
    for _ in range(120):
        mid = (low + high) / 2
        if gap(mid) < 0:
            low = mid
        else:
            high = mid
    return (low + high) / 2
