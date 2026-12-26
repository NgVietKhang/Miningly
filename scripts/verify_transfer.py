"""Reproduce Study 1 and compare independent results with TypeScript and Chromium."""

import argparse
import csv
import json
import subprocess
import sys
from decimal import Decimal as D
from pathlib import Path
from tempfile import TemporaryDirectory

sys.dont_write_bytecode = True
from check_report import CENT, METAL, MONEY, PRECISION, check_csv, compare
from study1 import PRICE, RATE, check_balance, crossover, margins, read_inputs, search, value

ROOT = Path(__file__).resolve().parents[1]
TABLE = ROOT / "docs/study1-reference.csv"


def check_domain(where, expected, actual, key="", *, tiny=False):
    if isinstance(expected, dict):
        if not isinstance(actual, dict):
            raise ValueError(f"{where}: expected an object, got {actual!r}")
        fields = set(actual) - {"name"} if "schedule" in expected else set(actual)
        compare(where + " fields", set(expected), fields)
        for field, item in expected.items():
            check_domain(f"{where}.{field}", item, actual[field], field, tiny=tiny)
    elif isinstance(expected, list):
        compare(where + " count", len(expected), len(actual))
        for i, item in enumerate(expected):
            check_domain(f"{where}[{i}]", item, actual[i], tiny=tiny)
    else:
        tolerance = 0
        if key.endswith("Usd"):
            # Some P07 synthetic NPVs land exactly on a half-cent boundary.
            tolerance = D("1e-11") if tiny else MONEY
        elif key in ("containedCuT", "recoveredCuT"):
            tolerance = METAL
        elif key in ("cu_grade_pct", "strippingRatio", "rate", RATE, "marginUsdPerT"):
            tolerance = PRECISION
        compare(where, expected, actual, tolerance, cents=not tiny and key.endswith("Usd"))


def move(c):
    return c["fromYear"], c["toYear"], c["tonnes"]


def experiment():
    schedule, p = read_inputs(ROOT / "examples")
    base, _ = search(schedule, p)
    endpoints = [move(c) for c in base["ranked"] if c["kind"] == "transfer"]
    fixed = endpoints[:2]
    root = crossover(schedule, p, fixed)
    rates = [D(i) / 2 for i in range(31)]
    prices = [7200, 8000, 9500]
    crossing = [D("6.64"), root, D("6.65"), D("6.6452")]
    settings = [(r, p[PRICE]) for r in rates + crossing]
    settings += [(p[RATE], price) for price in prices if price != p[PRICE]]
    cases, requests, rows = [], [], {}
    for rate, price in settings:
        params = {**p, RATE: rate, PRICE: price}
        result, plans = search(schedule, params)
        transfers = {move(c): c for c in result["ranked"] if c["kind"] == "transfer"}
        rows[rate, price] = dict(rate=rate, price=price, baseline=result["baseline"],
                                 best=result["best"], fixed=[transfers[m] for m in fixed])
        downloads = []
        if rate == p[RATE] and price == p[PRICE]:
            downloads = endpoints + [(4, 1, 400000), (4, 1, 700000), (2, 1, 300000), (2, 1, 300001)]
        elif rate in crossing or rate % 5 == 0:
            downloads = fixed.copy()
            if rate == 0:
                downloads.append((4, 1, 400000))
        manual = [value(schedule, params, *m) for m in downloads]
        for b in manual:
            check_balance(plans["A"], b)
        cases.append(dict(search=result, plans=plans, manual=manual))
        requests.append(dict(rate=float(rate), price=int(price), downloads=[
            dict(fromYear=s, toYear=t, tonnes=x) for s, t, x in downloads]))
    study = dict(ok=True, curve=[rows[r, p[PRICE]] for r in rates],
                 rates=[rows[r, p[PRICE]] for r in rates if r % 5 == 0],
                 crossing=[rows[r, p[PRICE]] for r in crossing],
                 prices=[rows[p[RATE], price] for price in prices])
    return requests, dict(study=study, cases=cases)


def decision(candidate):
    if "fromYear" not in candidate:
        return "A"
    return f'Y{candidate["fromYear"]}-Y{candidate["toYear"]}'


def summary(data):
    study = data["study"]
    print("Rate (%)         USD/t Cu     A NPV (USD)     Y4 - Y5 (USD)    Best      NPV (USD)")
    for row in study["rates"] + study["crossing"] + study["prices"][::2]:
        first, second = row["fixed"]
        gap = (first["deltaNpvUsd"] - second["deltaNpvUsd"]).quantize(CENT) or D(0)
        best = row["best"]
        print(f'{row["rate"]:15.12f}  {row["price"]:7}  {row["baseline"]["npvUsd"]:15,.2f}'
              f'  {gap:16,.2f}  {decision(best):>6}  {best["npvUsd"]:15,.2f}')


def corrupt_copy(path):
    # Change only the B NPV in a second copy of the downloaded point report.
    lines = path.read_bytes().split(b"\r\n")
    fields = lines[44].split(b",")
    fields[9] = str(D(fields[9].decode()) + CENT).encode()
    lines[44] = b",".join(fields)
    copy = path.with_name("tampered-point.csv")
    copy.write_bytes(b"\r\n".join(lines))
    return copy


def reconciliation(folder, requests, expected, actual, tamper):
    yield ["Rate (%)", "Price (USD/t Cu)", "Best", "Tie", "Trial", "Ore transferred (t)",
           "Y1 mine left (t)", "Y1 plant left (t)", "Status", "Expected A NPV (USD)",
           "Expected B NPV (USD)", "Expected gain (USD)", "Domain gain (USD)",
           "Point gain (USD)", "Comma gain (USD)", "Max abs error (cents)", "Tolerance (cents)"]
    largest = D(0)
    for i, trial in enumerate(requests):
        case = expected["cases"][i]
        observed = actual["cases"][i]
        a = case["plans"]["A"]
        best = case["search"]["best"]
        for j, request in enumerate(trial["downloads"]):
            b = case["manual"][j]
            y1 = margins(b)[0]
            expected_usd = [a["npvUsd"], b["npvUsd"], b["npvUsd"] - a["npvUsd"]]
            domain_a = observed["plans"]["A"]["npvUsd"]
            domain_b = observed["manual"][j]["npvUsd"]
            results = [[domain_a, domain_b, domain_b - domain_a]]
            for fmt in ("point", "comma"):
                path = folder / f"{i}-{j}-{fmt}.csv"
                if tamper and trial["rate"] == 10 and request["tonnes"] == 400000 and fmt == "point":
                    path = corrupt_copy(path)
                results.append(check_csv(path, a, b))
            errors = []
            for amounts in results:
                for x, y in zip(expected_usd, amounts, strict=True):
                    compare(f"Trial {i}-{j} NPV reconciliation (USD)", x, y, MONEY, cents=True)
                    largest = max(largest, abs(x - y))
                    errors.append(abs(x.quantize(CENT) - y.quantize(CENT)) / CENT)
            status = "Within limits"
            if b["capacityViolations"]:
                v = b["capacityViolations"][0]
                status = f'Reject Y{v["year"]} {v["type"]} excess {v["excessT"]} t'
            yield [f'{trial["rate"]:.12f}'.rstrip("0").rstrip("."), trial["price"], decision(best),
                   best["tied"], decision(request), request["tonnes"], y1["miningT"], y1["plantT"],
                   status, *(f"{x:.2f}" for x in expected_usd), *(f"{r[2]:.2f}" for r in results),
                   max(errors), 0]
    print(f"Maximum absolute error across report trials (A, B and gain): {largest:.3E} USD")


def check_tiny(trials):
    """Use only the test inputs from P07. Vitest separately enumerates every tonne."""
    compare("P07 case count", 96, len(trials))
    for i, trial in enumerate(trials):
        project = trial["project"]
        expected, _ = search(project["schedule"], project["assumptions"])
        check_domain(f"P07[{i}]", expected, trial["search"], tiny=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--python-only", action="store_true", help="Compute independent values only")
    modes.add_argument("--tamper", action="store_true", help="Add USD 0.01 to a temporary J45 copy")
    args = parser.parse_args()
    requests, expected = experiment()
    summary(expected)
    if args.python_only:
        print("Python only. No application or CSV comparisons performed.")
        return
    print("Checking P07 exhaustive search, TypeScript and browser downloads…", flush=True)
    subprocess.run(["npm", "test", "--", "src/domain/bestTransfer.exhaustive.test.ts"],
                   cwd=ROOT, check=True)
    with TemporaryDirectory(dir=ROOT, prefix=".study1-") as temp:
        folder = Path(temp)
        subprocess.run(["node", "scripts/collect_transfer.mjs", temp], cwd=ROOT,
                       input=json.dumps(requests), text=True, check=True)
        actual = json.loads((folder / "domain.json").read_text(), parse_float=D, parse_int=D)
        check_tiny(actual.pop("tiny"))
        check_domain("domain", expected, actual)
        rows = list(reconciliation(folder, requests, expected, actual, args.tamper))
        if args.tamper:
            raise RuntimeError("Tampered report escaped detection")
        with TABLE.open(encoding="utf-8", newline="") as stream:
            reference = list(csv.reader(stream))
        compare("Reference row count", len(reference), len(rows))
        for i, (saved, fresh) in enumerate(zip(reference, rows, strict=True), 1):
            compare(f"{TABLE.name} row {i}", saved, list(map(str, fresh)))
        print(f"PASS: {len(requests)} searches × 20 pairs plus A, {2 * (len(rows)-1)} downloads, "
              "reference table and 96 P07 cases with exhaustive tests.")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, csv.Error, subprocess.CalledProcessError) as error:
        sys.exit(f"FAIL: {error}")
