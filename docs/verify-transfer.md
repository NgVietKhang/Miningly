# Reproduce the single-transfer study

**An Son Copper Mine · Synthetic data · Educational model**

At 10% and USD 8,000/t Cu, moving 600,000 t of Year 4 ore to Year 1 improves pre-tax net present value (NPV) by **USD 4,313,557.82**. The mine reaches its limit. The plant still has room for 200,000 t. At 5%, Year 5 wins instead.

[Reference table](study1-reference.csv) · [Schedule](../examples/miningly-cu-5y.csv) · [Assumptions](../examples/miningly-cu-assumptions.json) · [Search and sensitivity](roadmap/EXPERIMENT.md#checking-the-single-transfer-search)

## Run from a clean checkout

Use Python 3.10 or later, Node.js 24, npm and Chromium. Python uses only its standard library. The browser check uses the locked development dependencies. It uses `CHROMIUM_PATH` if set, then `/usr/bin/chromium`, then Playwright's browser. If neither system option is available, run `npx playwright install chromium` after `npm ci`.

```sh
git clone https://github.com/NgVietKhang/Miningly.git
cd Miningly
git rev-parse HEAD
npm ci
python3 scripts/verify_transfer.py
```

Record the printed Git revision with your results. To repeat this edition after later changes, check out the [commit that introduced the table](https://github.com/NgVietKhang/Miningly/commits/main/docs/study1-reference.csv) before installing dependencies. The application and sample inputs for this edition match [9f8bda8](https://github.com/NgVietKhang/Miningly/commit/9f8bda8a797d83c594e6713439ec1152b05698cd). The verification run used Debian 13 x86-64, Python 3.12.14, Node 24.22.3, npm 11.19.1 and Chromium 156.0.8078.79.

Repeat the last command to compare fresh results against the same table. Expect exit 0 and `PASS` for 37 searches, 62 downloads and 96 small cases. A failed comparison, missing browser or failed test stops the run. For just the independent calculation, run `python3 scripts/verify_transfer.py --python-only`. That preview needs neither npm nor a browser and skips the comparisons.

## Follow one parcel

The five annual rows give ore and waste in metric tonnes and copper grade in mass percent. The JSON gives limits of 5,000,000 t moved and 2,000,000 t processed per year. Mining costs USD 3/t moved and processing costs USD 12/t ore. Recovery is 90%. All amounts are constant USD, before tax.

The [Python calculation](../scripts/study1.py) moves ore and contained metal directly. For each year, let `x` be the signed change in ore tonnes, negative at the source and positive at the target. Other years have zero change. Use the original source grade for the parcel. Waste stays fixed and all ore goes straight to the plant.

```text
new ore       = original ore + x
contained Cu  = (original ore × original grade % + x × source grade %) / 100
blended grade = 100 × contained Cu / new ore                 (when new ore > 0)
recovered Cu  = contained Cu × recovery % / 100
revenue       = recovered Cu × price per tonne of recovered Cu
operating cost = (new ore + waste) × 3 + new ore × 12 + 4,000,000
CF(0) = −120,000,000
CF(y) = revenue − operating cost − closure                  (y = 1…5)
PV(y) = CF(y) / (1 + real rate % / 100)^y
NPV   = sum of PV from Year 0 through Year 5
gain  = NPV(B) − NPV(A) under the same assumptions
```

Closure costs USD 8,000,000 in Year 5 only. At the sample price, each pure transfer preserves 8,000,000 t ore, 50,900 t contained Cu, 45,810 t recovered Cu and USD 59,480,000 total cash flow including capital. The historical Vietnamese zero-rate file also removes waste. It is excluded from the pure-transfer comparison.

For each of 20 directed year pairs, take the whole-tonne floor of the smallest of source ore, unused target mine capacity and unused target plant capacity. Moving a tonne frees capacity at the source and uses one tonne of each limit at the target. Constant recovery and unit costs make the gain linear in tonnes. Compare zero once (keep A) with each positive upper endpoint, including losses. Only Years 1 and 5 have room, giving eight moves and twelve blocked pairs. Year 2 binds on mining, Year 3 on processing, and Year 4 on processing.

## Read the evidence

| Trial at 10%, USD 8,000/t Cu | Expected NPV (USD) | Domain NPV (USD) | Point CSV (USD) | Comma CSV (USD) | Year 1 mine capacity |
| --- | ---: | ---: | ---: | ---: | --- |
| Keep A | 17,812,255.75 | 17,812,255.75 | 17,812,255.75 | 17,812,255.75 | 600,000 t left |
| 400,000 t Y4 → Y1 | 20,687,960.96 | 20,687,960.96 | 20,687,960.96 | 20,687,960.96 | 200,000 t left |
| 600,000 t Y4 → Y1 | 22,125,813.56 | 22,125,813.56 | 22,125,813.56 | 22,125,813.56 | At capacity |
| 600,000 t Y5 → Y1 | 22,065,638.83 | 22,065,638.83 | 22,065,638.83 | 22,065,638.83 | At capacity |
| 700,000 t Y4 → Y1 | 22,844,739.87 | 22,844,739.87 | 22,844,739.87 | 22,844,739.87 | **Reject, 100,000 t over** |

The [versioned table](study1-reference.csv) compares gains on 31 trials. **Best** and **Tie** describe the full search at that rate and price. **Trial** is the specific transfer being checked, which may lose money or exceed capacity. The table includes both fixed moves at all study settings, the two additional blend checks and all eight endpoints at the sample settings. The program reads this table only after computing and comparing the fresh results.

1. The [collector](../scripts/collect_transfer.mjs) loads the actual TypeScript sample, search, transfer, valuation and sensitivity functions through Vite. The [comparison](../scripts/verify_transfer.py) checks every rank, tied flag, bound, blocking reason, annual margin and rebuilt schedule. It checks the curve every 0.5 percentage points from 0% through 15%, two additional prices and four crossover trials.
2. Chromium opens a temporary production build on loopback, sets each trial in Planner and downloads both Excel formats. The [CSV check](../scripts/check_report.py) reads all 52 × 12 cells per file, including assumptions, units, Years 0–5, totals, B − A, source and capacity status. It checks UTF-8 BOM, CRLF and decimal point with comma delimiter or decimal comma with semicolon delimiter. J27, J45 and J52 give A, B and the gain. The temporary build and downloads are discarded.
3. The [exhaustive test](../src/domain/bestTransfer.exhaustive.test.ts) tries every positive whole tonne on [32 small schedules](../tests/fixtures/tinyProject.ts) at 0%, 5% and 10%. Of 4,800 attempts, 2,568 meet both limits. Python also compares its own endpoint rankings with TypeScript for the same 96 inputs, including fractional capacity, zero ore and negative margins.

At 10%, Y4 leads Y5 by USD 60,174.73. At 5%, Y5 leads by USD 18,031.29. Python bisects the difference between the two fully revalued schedules from 5% to 10%. The positive root near **6.645165624488%** gives a tie. Entering 6.6452% gives Y4 a USD 0.47 lead. At zero, all nine choices tie. At USD 7,200/t Cu and 10%, even the best move leaves NPV at −USD 6,455,201.40.

## Tolerances and failure check

Python uses 50 significant decimal digits. Subtract before rounding. The table uses nearest-cent rounding with ties to even. Study 1 money must agree to the cent **and** within USD 0.000001 before rounding. The maximum absolute difference for A, B or gain across the 31 report trials was about USD 0.000000037, or zero cents after rounding. The table's last two columns report error and tolerance after rounding.

- Match tonnes, constraint names, order and decisions exactly. Allow absolute errors of 10⁻⁹ t Cu for metal and 10⁻¹² for grades and rates in percentage points, stripping ratios in t/t and source margins in USD/t.
- Mark a tie when multiple choices are within USD 0.005 of the highest unrounded gain. Prefer A, then fewer tonnes, earlier source and earlier target. This decision rule is separate from numerical error.
- The small P07 cases use a raw USD 10⁻¹¹ tolerance. An exact half-cent such as −88.255 can fall on either side of the rounding boundary in binary floating point. The original exhaustive assertions run unchanged.

```sh
python3 scripts/verify_transfer.py --tamper
echo $?
python3 scripts/verify_transfer.py
```

The first command adds USD 0.01 to J45 in a temporary copy of the 400,000 t decimal-point download at 10%. Expect `FAIL: tampered-point.csv J45` and exit **1**. The last command must pass with fresh downloads. Neither command edits the examples or reference table.

**Best single transfer under annual capacity limits.** These checks verify arithmetic and implementation on synthetic inputs. They cannot validate a real mine plan. Ore access, stripping precedence, slopes, stockpiles, fleet scheduling, taxes and price forecasts need separate evidence. Grade-dependent recovery or changing unit costs could invalidate the endpoint argument.
