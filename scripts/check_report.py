"""Compare English Planner downloads to independently valued schedules."""

import csv
import io
from decimal import Decimal as D, InvalidOperation

MONEY = D("0.000001")
METAL = D("1e-9")
PRECISION = D("1e-12")
CENT = D("0.01")

ASSUMPTIONS = [
    ("mining_capacity_t_per_year", "Mine capacity", "t/year"),
    ("plant_capacity_t_per_year", "Plant capacity", "t/year"),
    ("cu_recovery_pct", "Recovery", "%"),
    ("cu_price_usd_per_t", "Copper price", "USD/t Cu"),
    ("mining_cost_usd_per_t_moved", "Mining cost", "USD/t moved"),
    ("processing_cost_usd_per_t_ore", "Processing cost", "USD/t ore"),
    ("fixed_cost_usd_per_year", "Fixed cost", "USD/year"),
    ("initial_capex_usd", "Initial capital expenditure (Year 0)", "USD"),
    ("closure_cost_usd", "Closure cost (end of Year 5)", "USD"),
    ("discount_rate_pct", "Real discount rate", "%/year"),
]
METRICS = [
    ("ore_t", "Ore mined", "t"),
    ("waste_t", "Waste stripped", "t"),
    ("cu_grade_pct", "Copper grade", "% Cu"),
    ("movedT", "Total material moved", "t"),
    ("strippingRatio", "Stripping ratio", "t/t"),
    ("containedCuT", "Contained copper", "t Cu"),
    ("recoveredCuT", "Recovered copper", "t Cu"),
    ("revenueUsd", "Revenue", "USD"),
    ("miningCostUsd", "Mining cost", "USD"),
    ("processingCostUsd", "Processing cost", "USD"),
    ("fixedCostUsd", "Fixed cost", "USD"),
    ("operatingCostUsd", "Operating cost", "USD"),
    ("capital", "Initial capital expenditure", "USD"),
    ("closureCostUsd", "Closure cost", "USD"),
    ("cashFlowUsd", "Pre-tax cash flow (CF)", "USD"),
    ("presentValueUsd", "Present value (PV) · Total = pre-tax NPV", "USD"),
    ("mining", "Mine capacity excess", "t"),
    ("plant", "Plant capacity excess", "t"),
]
DELTA = {"ore_t", "waste_t", "containedCuT", "cashFlowUsd", "presentValueUsd"}


def compare(where, expected, actual, tolerance=0, *, cents=False):
    if isinstance(expected, (int, D)) and not isinstance(expected, bool):
        if type(actual) in (int, D) and D(actual).is_finite():
            error = abs(expected - actual)
            if error > tolerance:
                raise ValueError(f"{where}: expected {expected:.18g}, actual {actual:.18g}, "
                                 f"absolute error {error:.6g}, tolerance {tolerance}")
            if cents and D(expected).quantize(CENT) != D(actual).quantize(CENT):
                raise ValueError(f"{where}: expected {expected:.2f}, actual {actual:.2f} to cents")
            return
    elif type(expected) is type(actual) and expected == actual:
        return
    raise ValueError(f"{where}: expected {expected!r}, actual {actual!r}")


def values(plan, key):
    if key == "capital":
        amount = plan["assumptions"]["initial_capex_usd"]
        return [amount, *([None] * 5), amount]
    if key in ("mining", "plant"):
        excess = {v["year"]: v["excessT"] for v in plan["capacityViolations"] if v["type"] == key}
        years = [excess.get(y, 0) for y in range(1, 6)]
    else:
        years = [row[key] for row in plan["schedule"]]
    initial = plan["yearZero"].get(key)
    total = None if key in ("cu_grade_pct", "strippingRatio") else sum(years, initial or 0)
    return [initial, *years, total]


def report(a, b):
    yield ["Scenario", "Metric", "Unit", *(f"Year {i}" for i in range(6)),
           "Total / Value", "Schedule source", "Capacity status"]
    for key, name, unit in ASSUMPTIONS:
        yield ["Shared assumptions", name, unit, *([None] * 6), a["assumptions"][key], "", ""]
    for label, plan in (("A", a), ("B", b), ("B − A", b)):
        status = ("Capacity exceeded · For reference only" if plan["capacityViolations"]
                  else "Within annual capacity limits")
        for key, name, unit in METRICS:
            source = "An Son Copper Mine · Synthetic data"
            if label == "B − A":
                if key not in DELTA:
                    continue
                source = ""
                cells = [y - x if x is not None else None
                         for x, y in zip(values(a, key), values(b, key), strict=True)]
            else:
                cells = values(plan, key)
            yield [label, name, unit, *cells, source, status]


def check_csv(path, a, b):
    raw = path.read_bytes()
    if not raw.startswith(b"\xef\xbb\xbf") or not raw.endswith(b"\r\n"):
        raise ValueError(f"{path.name}: expected UTF-8 BOM and final CRLF")
    if b"\n" in raw.replace(b"\r\n", b"") or b"\r" in raw.replace(b"\r\n", b""):
        raise ValueError(f"{path.name}: expected CRLF throughout")
    comma = path.name.endswith("-comma.csv")
    rows = list(csv.reader(io.StringIO(raw.decode("utf-8-sig")), delimiter=";" if comma else ",",
                           strict=True))
    compare(f"{path.name} rows", 52, len(rows))
    tolerances = {"USD": MONEY, "t Cu": METAL, "% Cu": PRECISION, "t/t": PRECISION, "%/year": PRECISION}
    for n, (expected, row) in enumerate(zip(report(a, b), rows, strict=True), 1):
        compare(f"{path.name} row {n} columns", 12, len(row))
        for col, x, y in zip("ABCDEFGHIJKL", expected, row, strict=True):
            where = f"{path.name} {col}{n} ({expected[0]} {expected[1]}, {expected[2]})"
            if x is None or isinstance(x, str):
                compare(where, x or "", y)
                continue
            try:
                if ("." if comma else ",") in y:
                    raise InvalidOperation
                number = D(y.replace(",", "."))
            except InvalidOperation:
                raise ValueError(f"{where}: invalid number {y!r}") from None
            compare(where, x, number, tolerances.get(expected[2], 0), cents=expected[2] == "USD")
    return [D(rows[i - 1][9].replace(",", ".")) for i in (27, 45, 52)]
