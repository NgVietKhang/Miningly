# How Miningly values a five-year mine plan

[Run the example](../README.md#run-the-sample) · [Input files](../examples/README.md) · [Terms and units](roadmap/TERMS.md) · [Verify a download](#xuat-csv)

**Question.** Can a mine increase the value of a fixed parcel of ore by processing it earlier? Compare the same deposit, metal content and economic assumptions. Then check the physical limits independently of the financial result.

## Inputs and boundaries

[An Son Copper Mine](../src/data/sample.ts) is a synthetic open-pit example built from a [schedule](../examples/miningly-cu-5y.csv) and [ten assumptions](../examples/miningly-cu-assumptions.json). The illustration supplies no geological or survey data. All amounts are in metric tonnes (t) and constant USD.

- Each operating year sends all ore directly to the plant. Waste incurs mining cost only. Both schedules use 90% recovery and USD 8,000 per tonne of recovered copper.
- Mining costs USD 3 per tonne of material moved. Processing costs USD 12 per tonne of ore. Fixed cost is USD 4 million every operating year, including years with zero output.
- Pay USD 120 million at Year 0 and USD 8 million for closure at the end of Year 5. Discount operating cash flows at year-end using a real annual rate of 10%.
- The model omits taxes, financing, changing prices, stockpiles, blending constraints, fleet scheduling and bench geometry. It cannot establish ore access, slope stability or whether the assumed stripping sequence is possible. Use these results to screen manual trials for study.

<a id="2-phép-tính"></a>
<a id="dong-tien"></a>

## From ore to cash flow

Open **Calculations** on A in Year 1. The [production functions](../src/domain/production.ts) use copper grade as a mass percentage. Divide each percentage by 100 once.

| Quantity | Year 1 check | Result |
| --- | --- | ---: |
| Material moved | 1,200,000 t ore + 3,200,000 t waste | 4,400,000 t |
| Stripping ratio | Waste / ore | 2.67 t/t |
| Contained copper | 1,200,000 × 0.65 / 100 | 7,800 t Cu |
| Recovered copper | 7,800 × 90 / 100 | 7,020 t Cu |
| Revenue | 7,020 × 8,000 | USD 56,160,000 |
| Operating cost | 4,400,000 × 3 + 1,200,000 × 12 + 4,000,000 | USD 31,600,000 |
| Pre-tax cash flow (CF) | Revenue − operating cost − closure cost | USD 24,560,000 |
| Present value (PV) | 24,560,000 / 1.10 | USD 22,327,272.73 |

If ore is zero, the stripping ratio is undefined. Planner displays a dash and the CSV leaves that cell blank. Waste movement and fixed costs still count.

<a id="4-số-chuẩn-để-đối-chiếu"></a>

### Reference cash flows

Select **Cash flow** or choose **Explain** under **Project NPV** in Planner. The table uses **million USD**, with B moving 400,000 t from Year 4 to Year 1. Year 0 contains only the negative initial capital expenditure. Year 5 deducts closure once.

| Year | A cash flow | B cash flow | A PV at 10% | B PV at 10% |
| ---: | ---: | ---: | ---: | ---: |
| 0 | −120.00 | −120.00 | −120.00 | −120.00 |
| 1 | 24.56 | 37.28 | 22.33 | 33.89 |
| 2 | 50.12 | 50.12 | 41.42 | 41.42 |
| 3 | 44.00 | 44.00 | 33.06 | 33.06 |
| 4 | 52.40 | 39.68 | 35.79 | 27.10 |
| 5 | 8.40 | 8.40 | 5.22 | 5.22 |
| Total before display rounding | 59.48 | 59.48 | 17.81 | 20.69 |

For year `y` and rate `r` expressed as a fraction, `PV(y) = CF(y) / (1 + r)^y`. Sum the six **unrounded** PV values to get pre-tax net present value (NPV) at Year 0. Changing the selected year only changes the detail view. [Project tests](../src/domain/project.test.ts)

<a id="phuong-an"></a>

## Moving ore without creating copper

**Create B from A** copies the current schedule. Both plans share the same economic assumptions. The [transfer function](../src/domain/transfer.ts) moves a whole number of tonnes at the source year's average grade. It holds each year's waste fixed and checks total ore and contained copper.

For a positive transfer of `x` tonnes into a year with `O` tonnes of ore, use the mass-weighted copper grade.

```text
new grade (%) = (O × target grade (%) + x × source grade (%)) / (O + x)
```

For example, transfer 300,000 t from Year 2 at 0.70% Cu to Year 1 at 0.65% Cu. The new blend contains 7,800 + 2,100 = 9,900 t Cu in 1,500,000 t ore, or **0.66% Cu**. With 300,001 t, the personal Planner recalculates the grade as **0.6600000266666488% Cu** after reload. [Reload test](../tests/paste.spec.ts)

Each new amount replaces the previous trial. Changing the year pair returns to zero on the pre-transfer schedule. A manual change to B establishes a new starting schedule and can change its totals. **Reset B to A** copies A again. [Scenario logic](../src/data/scenarios.ts)

<a id="cong-suat"></a>
<a id="gioi-han-chuyen"></a>

## Which limit binds?

For each year, subtract ore plus waste from mine capacity and ore alone from plant capacity. Zero remaining capacity is allowed. A negative margin gives the excess in tonnes. The [capacity checks](../src/data/capacity.test.ts) flag every violation and retain all tonnes in the calculation.

For Year 4 → Year 1, start with A and hold waste fixed. A whole-tonne transfer cannot exceed the smallest of these amounts.

| Check | Calculation in tonnes | Available |
| --- | --- | ---: |
| Source ore | Year 4 ore | 2,000,000 t |
| Mine capacity | 5,000,000 − 3,200,000 − 1,200,000 | **600,000 t** |
| Plant capacity | 2,000,000 − 1,200,000 | 800,000 t |

The slider permits testing beyond the mine limit. At **700,000 t**, Year 1 moves 5,100,000 t and processes 1,900,000 t. Reject that trial even though it reports a larger NPV. Meeting both limits at 600,000 t says nothing about whether enough waste has been stripped to expose the ore.

Enter ungrouped digits. For `400,000` or `400.000`, Planner can offer a correction after checking the grouping and source quantity. Confirm only if the suggested amount is correct. A decimal like `1.5` is invalid for whole tonnes. [Input tests](../tests/transfer.spec.ts)

<a id="so-sanh"></a>
<a id="chiet-khau"></a>

## Timing versus cost savings

For the 400,000 t transfer, **Compare by year** shows a change of +USD 12,720,000 in Year 1 and −USD 12,720,000 in Year 4. The discounted changes are +USD 11,563,636.36 and −USD 8,687,931.15. At 10%, the difference between the unrounded NPVs is **+USD 2,875,705.21**. A and B each have 8,000,000 t of ore, 13,000,000 t of waste, 50,900 t of contained copper and 45,810 t of recovered copper.

At 0%, every PV equals its CF. Both plans yield USD 59,480,000 including Year 0. The [exercise](../src/data/discount.ts) previews the result without changing the saved rate. If the project already uses 0%, it shows a 10% comparison.

A separate [historical 0% report](../examples/miningly-ab-5y-zero-vi.csv) also removes 200,000 t of Year 2 waste. Saving USD 3 per tonne adds USD 600,000 even at 0%. That change requires its own ore access check. [Historical 10% report](../examples/miningly-ab-5y-vi.csv)

## Where the transfer model stops

A fixed grade for the parcel, fixed recovery and constant unit costs make the gain linear in transferred tonnes. Each directed pair can be checked at zero and its largest feasible whole-tonne transfer. Recheck that argument before changing recovery, cost thresholds or routing. A margin that varies with the blended grade could put the best transfer inside the interval.

[Study 2](roadmap/EXPERIMENT.md#a-small-counterexample) uses a different synthetic mine. Its three-year schedule assigns whole packages to years and requires stripping strictly before extraction. At 10%, moving WH before H makes H available in Year 2 and improves PV of operating contribution by USD 462,058.60 relative to WM first. This PV excludes capital, fixed costs and closure. Compare schedules within each study only. The two access rules cannot establish safe slopes, ramps or working space.

<a id="luu-du-an"></a>

## Editing and storage

- [Apply to B](../README.md#apply-a-transfer-and-undo-it) uses the selected maximum whole-tonne transfer from **A**. When A wins, including a tie with A, the search keeps A. Otherwise you can apply a positive gain, including the runner-up if it improves on A. Blocked routes and losses remain available for inspection. An identical transfer from the same baseline and source leaves Undo intact.
- If B exists, compare the proposed NPV with the current B before replacing it. A manually edited B may have different ore or waste totals. In that case the difference from B includes the effect of replacing those edits. The gain against A isolates timing. [One Undo](../src/data/history.ts) restores the previous scenario selection, both schedules and their sources, or A alone.
- [Paste from Excel](../src/data/paste.ts) accepts five tab-separated rows in any year order. The optional header must match the [input schema](../examples/README.md). Applying replaces only the active schedule. A paste into B sets its transfer to zero. Cancel or Esc leaves the plan untouched.
- [Invalid edits](../src/data/draft.ts) keep the last valid values for calculations and block CSV export. A capacity violation alone allows a download marked **For reference only**.
- **Try the sample** starts with the built-in A and a fresh B. The [timing preset](../src/data/timing.ts) accepts only `demo=timing` and whole-tonne choices `0`, `400000`, `600000` or `700000` in `tonnes`. Omitting the amount selects 400,000 t. Planner rejects an unknown or duplicate preset, a duplicate or invalid amount and an amount without a preset. The selected `year` defaults to 1 if absent, repeated or outside 1–5.
- Changing the year keeps your edits in memory. Leaving the sample or reloading discards edits. Reopening the link recreates the original transfer even after **Restore sample A**. The URL contains only the trial selection and year. [Sample session tests](../tests/timing.spec.ts)
- **Open Planner** and **Resume my plan** use the personal workspace. [Browser storage](../src/data/storage.ts) holds one version 1 project per origin under `miningly.project`. It keeps valid inputs, the active scenario, each schedule's source and the information needed to rebuild the transfer. The URL selects the year. Reload discards invalid text and the single Undo step.
- In the personal Planner, if the browser blocks saving or storage fills up, retain your input data before leaving. Planner pauses saving when it cannot read an existing project. **Restore sample A** clears the saved project and cannot be undone.

<a id="xuat-csv"></a>

## Verify the report in a spreadsheet

[Download examples](../README.md#xuat-csv) or use **Export CSV**. For one-column imports or numbers treated as text, choose **Data → From Text/CSV**, UTF-8 and the indicated delimiter. In Power Query, convert D–J to decimal numbers using a locale that matches the decimal mark. Check E14 is numeric and represents 0.65% Cu. Keep row 1 as the header.

The [CSV writer](../src/data/export.ts) uses UTF-8 with BOM, CRLF line endings and 12 columns. A–C give scenario, metric and unit. D–I are Years 0–5. J holds totals or assumption values. K records schedule source and L records capacity status. A alone ends at row 29. With both schedules, B occupies rows 30–47 and B − A occupies rows 48–52.

Enter these checks in empty cells. Use semicolons between function arguments if required by your locale.

| Compare with | Formula | Expected at 400,000 t and 10% |
| --- | --- | ---: |
| E27, Year 1 PV of A | `=E26/(1+$J$11/100)^1` | 22,327,272.73 |
| J27, NPV of A | `=D26+NPV($J$11/100,E26:I26)` | 17,812,255.75 |
| J45, NPV of B | `=D44+NPV($J$11/100,E44:I44)` | 20,687,960.96 |
| J52, change in NPV | `=J45-J27` | 2,875,705.21 |
| E46, Year 1 mine excess in B | `=MAX(0,E30+E31-$J$2)` | 0 t |
| E47, Year 1 plant excess in B | `=MAX(0,E30-$J$3)` | 0 t |

Year 0 is already at present value, so add it outside the spreadsheet NPV function. At 700,000 t, E46 becomes 100,000 t while E47 stays zero. The download contains values. Save any added formulas in a workbook and keep the original inputs for recovery. [CSV tests](../src/data/export.test.ts) · [Browser downloads](../tests/export.spec.ts)
