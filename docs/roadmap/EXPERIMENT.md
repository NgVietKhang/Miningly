# Miningly | Two mine planning experiments

[Roadmap](README.md) · [Phase briefs](PHASES.md) · [Session prompts](PROMPTS.md)

**Design notes and reference calculations.** These are synthetic classroom problems. Planner supports manual transfers and project valuation. The [preview](../../src/components/TransferSearchDialog.tsx) runs the [Study 1 search](../../src/domain/bestTransfer.ts) from baseline A. The [application step](../../src/data/applyTransfer.ts) builds B from the reviewed A, with confirmation before replacing an existing B. The [sensitivity view](../../src/components/SensitivityDialog.tsx) repeats this search at different rates and prices. The [sequencing lab](../../src/pages/SequencingLab.tsx) compares two choices of first waste package. The [independent Study 1 check](../verify-transfer.md) reproduces the [reference results](../study1-reference.csv) from the input files. A [separate calculation](#independent-access-check) checks Study 2. Both studies use synthetic data.

## Study 1 · Which year's ore should move first?

**Question.** Year 1 has room for more material. If the planner can change the timing of one parcel, which move maximizes pre-tax NPV within annual mining and processing limits? Does a change in the discount rate change the preferred source year?

**Decision.** Leave the baseline schedule A unchanged, or transfer an integer number of tonnes from one source year to one other year. Examine all 20 ordered pairs. Allow later as well as earlier delivery. A negative contribution margin can make deferral attractive. Never discard ore.

### Inputs and scope

Use the [five-year schedule](../../examples/miningly-cu-5y.csv) and [economic assumptions](../../examples/miningly-cu-assumptions.json). These files define the synthetic An Son Copper Mine. Use [the existing valuation](../../src/domain/production.ts) to reconcile candidates in the application.

- Mining capacity is 5,000,000 t of material per year. Plant capacity is 2,000,000 t of ore per year. Year 1 moves 1,200,000 t of ore and 3,200,000 t of waste. Mining has 600,000 t of headroom and the plant has 800,000 t.
- The source parcel has the source year's average grade. Blend by contained metal in the receiving year. Process all ore in the year of extraction. Keep annual waste tonnage, recovery, prices and unit costs fixed within each run.
- Use constant USD, 90% recovery, USD 8,000 per tonne of recovered copper, USD 3 per tonne moved and USD 12 per tonne of ore processed. Pay USD 4 million in each operating year, USD 120 million at time zero and USD 8 million at the end of Year 5 for closure. Discount annual operating cash flows at year-end.
- Capacity compliance alone does not establish ore access. The model omits bench precedence, slope geometry, ramp access, fleet scheduling, stockpiles, blending limits, tax and price forecasts. Moving ore between years is a screening assumption that requires a separate access check.

### Optimization and a check independent of the UI

For a capacity-compliant baseline, let O and W denote tonnes of ore and waste, M and P denote mining and processing limits, s and t denote source and target, and x denote tonnes moved. The latest valid input, raw editable text and saved schedule are different states. Block search when input is invalid. If A violates a limit, identify the year and limit and let the user fix it first. This version does not optimize repairs.

```text
0 ≤ x ≤ U(s,t) = floor(min(O_s, M − W_t − O_t, P − O_t)),  s ≠ t
d_y = (1 + r)^(-y)
m_s = (grade_pct_s / 100) × (recovery_pct / 100) × price − miningCost − processingCost
ΔNPV(s,t,x) = x × m_s × (d_t − d_s)
NPV(B) = NPV(A) + ΔNPV
```

Use r as a fraction. Use unit costs in USD/t. Only the marginal cash flows of the parcel change. Fixed costs, waste movement, capital and closure cancel in the difference. Because the objective is linear in x for each pair, one of the endpoints maximizes it. Evaluate zero once and every positive upper endpoint. An endpoint that loses money is useful evidence, never a recommendation over an unchanged compliant A. A partially filled move such as 400,000 t remains available for manual comparison. The slider step is irrelevant to the search.

Rebuild every tested endpoint using [transferOre](../../src/domain/transfer.ts), recalculate all five years, verify both limits and check mass and contained Cu. Reject unsafe numeric inputs or failed invariants explicitly. Keep raw precision. For a reproducible display, compare every candidate against the highest raw value using an absolute tolerance of USD 0.005, highlight ties and prefer no move when tied with A. Otherwise order tied candidates by fewer tonnes, earlier source, then earlier target. Do not derive a delta from rounded NPVs.

### Checking the single transfer search

Removing ore can only free capacity at the source. Each tonne added at the target uses one tonne of both mine and plant capacity. All other years keep their original loads. This gives the integer interval above. A positive gain per tonne selects its upper end, a negative gain selects zero, and a zero gain makes every feasible amount equally valuable. The proof needs a constant margin per tonne. If recovery depends on blended grade or unit costs change at a throughput threshold, a smaller transfer could beat both endpoints.

Run `npm test -- src/domain/bestTransfer` after `npm ci`. The [reference tests](../../src/domain/bestTransfer.test.ts) check the analytical gains and rebuild each sample endpoint with the Planner model. A [separate exhaustive test](../../src/domain/bestTransfer.exhaustive.test.ts) moves ore and contained metal directly, recalculating annual cash flows for every feasible whole-tonne amount on 32 small schedules at 0%, 5% and 10%.

For a valid snapshot, `bestTransfer(A)` includes A once in `ranked` and lists routes with no whole tonne available in `blocked`. On the sample, only Years 1 and 5 can receive ore, giving eight routes with room for a transfer and twelve blocked routes. The `limiting` list names every constraint that prevents one more tonne. Check the annual margins to distinguish an exact limit from fractional space. The tie rule applies to the evaluated endpoints and A. A failed check returns an error without a ranking.

### Reference results

At 10%, baseline A has a pre-tax NPV of **USD 17,812,255.75**. Each pure transfer keeps 8,000,000 t of ore, 50,900 t of contained Cu, 45,810 t recovered Cu and USD 59,480,000 in undiscounted project cash flow including Year 0.

| Change at 10% | Year 1 mining slack | Plant slack | NPV (USD) | ΔNPV vs A (USD) |
| --- | ---: | ---: | ---: | ---: |
| A unchanged | 600,000 t | 800,000 t | 17,812,255.75 | 0.00 |
| 400,000 t from Y4 to Y1 | 200,000 t | 400,000 t | 20,687,960.96 | +2,875,705.21 |
| 600,000 t from Y4 to Y1 | 0 t | 200,000 t | 22,125,813.56 | +4,313,557.82 |
| 600,000 t from Y5 to Y1 | 0 t | 200,000 t | 22,065,638.83 | +4,253,383.09 |
| 700,000 t from Y4 to Y1 | −100,000 t | 100,000 t | 22,844,739.87 | +5,032,484.12 |

The last row is an intentionally rejected manual trial. For the 400,000 t move, USD 12.72 million arrives three years earlier. The 600,000 t move shifts USD 19.08 million. The extra NPV comes from timing. Total project cash flow is unchanged.

### What changes the choice?

Hold the copper price at USD 8,000/t unless specified. Recompute A and every endpoint under the same assumptions for each row. Use the two fixed routes for explanation and a separate search over all 20 routes for the winning decision.

| Discount rate | USD/t Cu | ΔNPV for 600,000 t Y4 → Y1 | ΔNPV for 600,000 t Y5 → Y1 | Best single decision |
| ---: | ---: | ---: | ---: | --- |
| 0% | 8,000 | USD 0.00 | USD 0.00 | Tie, retain A |
| 5% | 8,000 | USD 2,474,265.35 | USD 2,492,296.64 | Y5 → Y1 |
| 10% | 8,000 | USD 4,313,557.82 | USD 4,253,383.09 | Y4 → Y1 |
| 15% | 8,000 | USD 5,682,252.42 | USD 5,496,454.00 | Y4 → Y1 |
| 10% | 7,200 | USD 3,678,732.33 | USD 3,568,692.15 | Y4 → Y1 |
| 10% | 9,500 | USD 5,503,855.61 | USD 5,537,178.60 | Y5 → Y1 |

Year 4 ore grades 0.65% Cu and contributes USD 31.80/t. Year 5 ore grades 0.55% Cu and contributes USD 24.60/t. The extra year of acceleration favors Y5 at 5%. At 10%, the higher margin favors Y4 by **USD 60,174.73**. At USD 7,200/t Cu the best move still leaves project NPV negative at **−USD 6,455,201.40**. Improvement alone cannot justify investment.

A useful check at the original price is to set the two gains equal. For q = 1 + r and r > 0, divide the equality by q − 1 to obtain `q³ + q² + q = 24.6 / 7.2`. The positive crossover rate is approximately **6.6452%**. Test both 6.64% and 6.65%. The tie at zero is separate. Never hard-code this threshold into other schedules.

The [sensitivity calculation](../../src/data/sensitivity.ts) selects the top two feasible transfers at 10% and the current price. Their endpoints stay fixed because neither rate nor price affects capacity. Every trial reads the same endpoints from the new search by source, target and tonnes. The winning decision can be a different pair or A. Rate curves use half-percentage-point intervals. The positive root is calculated separately by bisection on the sample equation.

| Discount rate at USD 8,000/t Cu | Y4 gain minus Y5 gain (USD) | Decision |
| ---: | ---: | --- |
| 0% | 0.00 | Tie with A, retain A |
| 6.64% | −70.32 | Y5 → Y1 |
| Positive root ≈ 6.64516562% | 0.00 | Tie between transfers, earlier source Y4 |
| 6.6452% entered as shown | +0.47 | Y4 → Y1 |
| 6.65% | +65.88 | Y4 → Y1 |

Compare the unrounded gains before applying the USD 0.005 tie rule. [Numerical tests](../../src/data/sensitivity.test.ts) cover both sides, the rounded input and an alternative where neither fixed move wins. [Browser tests](../../tests/sensitivity.spec.ts) compare actual CSV downloads before and after inspection.

### Verification evidence

Run `python3 scripts/verify_transfer.py` after [setup](../verify-transfer.md#run-from-a-clean-checkout). Python recalculates each annual cash flow and bisects the difference of two complete project NPVs. Its [comparison](../../scripts/verify_transfer.py) checks TypeScript, the small exhaustive cases and both English CSV formats downloaded through Planner. The [failure check](../verify-transfer.md#tolerances-and-failure-check) changes a single downloaded value on a temporary copy.

### Evidence required before publication

1. Independently recompute from the CSV and JSON with a separate implementation. Report assumptions, inputs, code revision, expected values, actual values, tolerance and a reproducible command. A copy of the application result is insufficient.
2. On tiny compliant schedules, exhaustively enumerate every integer tonne for each pair and compare against the endpoint method. Include blended grades, zero ore, fractional spare capacity, negative margins, a binding plant, both limits binding, ties at zero and an invalid baseline.
3. Prove the selected transfer matches B, its CSV, a reload and the mechanism for undo before reload. Keep the user's project unchanged during previews.
4. Report the search space in plain English. Use **“Best single transfer under annual capacity limits.”** Avoid claiming an optimal mine schedule. Distinguish the baseline, the manual 400,000 t scenario, the winner, the runner-up and the rejected 700,000 t trial.

## Study 2 · What if the ore is still covered?

**Separate experiment.** Test how stripping precedence can change the schedule. Use a three-period synthetic teaching case. The five-year Planner remains unchanged. No geometry is inferred from its illustration. Do not compare totals across the two cases.

### A small counterexample

Assign every indivisible package to exactly one of Years 1–3. A predecessor must be extracted in a strictly earlier year. Each year allows 600,000 t moved and 300,000 t processed. Ore goes straight to the plant. Use the same unit costs, recovery and copper price as the base case above. Use 10% discounting and the end of each year. For this experiment compare **PV of operating contribution** only. Exclude capital, fixed overhead and closure from both strategies.

| Package | Material | Tonnes | Cu grade | Required earlier package | Undiscounted contribution |
| --- | --- | ---: | ---: | --- | ---: |
| L | Exposed ore | 300,000 | 0.45% | None | USD 5,220,000 |
| WH | Waste above H | 300,000 | — | None | −USD 900,000 |
| WM | Waste above M | 200,000 | — | None | −USD 600,000 |
| H | Higher-grade ore | 300,000 | 0.90% | WH | USD 14,940,000 |
| M | Medium-grade ore | 300,000 | 0.60% | WM | USD 8,460,000 |

For binary x(b,t) equal to 1 if package b is mined in year t, maximize the sum of discounted package contributions. Require one assignment per package, annual mine and plant tonnage limits, and `year(predecessor) < year(successor)` for every arc. There is no partial extraction or same-year precedence.

**Reference policy.** Extract available ore in descending grade order, then strip one available waste package that fits, preferring the smallest tonnage. Break ties by package ID. If a schedule cannot finish, report it as incomplete. Use the same independent feasibility checker for both strategies.

| Strategy | Y1 | Y2 | Y3 | PV at 10% |
| --- | --- | --- | --- | ---: |
| Least waste first | L + WM | M + WH | H | USD 21,672,577.01 |
| Best feasible assignment | L + WH | H + WM | M | USD 22,134,635.61 |

Only **2 of 243** assignments meet the stated constraints. Spending an extra USD 300,000 on stripping in Year 1 unlocks H for Year 2. The discounted gain over the rule is **USD 462,058.60**. At 0% both contributions sum to USD 27,120,000. With a 250,000 t plant limit no assignment is possible because ore packages cannot be split.

### Check one schedule

After `npm ci`, run `npm test -- src/domain/study2` to check the [two reference schedules](../../src/domain/study2.test.ts) against the [synthetic inputs](../../src/data/study2.ts). Each assignment contains only a package ID and a year. The [checker](../../src/domain/study2.ts) uses the full tonnage from the package. It returns annual tonnes and values only for an accepted schedule.

For H, 300,000 t × 0.90% Cu × 90% recovery yields 2,430 t of recovered copper. Its contribution is 2,430 × 8,000 − 300,000 × (3 + 12) = USD 14,940,000. WH costs 300,000 × 3 = USD 900,000. Discount each year's combined contribution by dividing by `(1 + discount_rate_pct / 100)^year`. Sum before rounding.

A cycle or a missing predecessor is invalid input. A 250,000 t/year plant makes this case infeasible because no ore package fits. A rejected schedule alone says nothing about other assignments. For example, **L + WM / H + WH / M** meets both limits but fails because H is still covered at the start of Year 2.

### Compare the two strategies

Run `npm test -- src/domain/study2Search` after `npm ci`. The [search](../../src/domain/study2Search.ts) checks the input with `checkStudy2`. It records the policy's choices and reasons for each year. For the exact search, each of five base-three digits selects a year for one package in ID order. Both strategies use `checkSchedule` to check feasibility and value accepted schedules. The [tests](../../src/domain/study2Search.test.ts) verify all 243 distinct assignments and repeat the comparison with the package order reversed.

**Why only two schedules?** There are three 300,000 t ore packages and three years of plant capacity. Each year must process exactly one. Only L is exposed in Year 1. Its 300,000 t leaves room to strip either WM or WH, but both together weigh 500,000 t. Skipping stripping would leave no accessible ore in Year 2. The first waste choice therefore fixes the Year 2 ore. The other waste package must also move in Year 2 to expose the last ore for Year 3. Both choices fit.

| First waste package | Year 1 (USD) | Year 2 (USD) | Year 3 (USD) | PV at 10% (USD) |
| --- | ---: | ---: | ---: | ---: |
| WM | 4,620,000 | 7,560,000 | 14,940,000 | 21,672,577.01 |
| WH | 4,320,000 | 14,340,000 | 8,460,000 | 22,134,635.61 |
| WH first minus WM first | −300,000 | +6,780,000 | −6,480,000 | +462,058.60 |

Discounting the difference gives `−300,000 / 1.10 + 6,780,000 / 1.10² − 6,480,000 / 1.10³`. The search ranks unrounded PV and keeps every schedule at the maximum. At 0% both tie. An incomplete policy has no PV or gap. The search can still find a feasible schedule if the policy fails.

**241 rejected assignments.** Each row below counts the exact combination of broken rules. A schedule appears once even when both stripping requirements fail.

| Violations | Assignments |
| --- | ---: |
| Precedence only | 34 |
| Mine capacity only | 2 |
| Plant capacity only | 13 |
| Precedence and mine capacity | 16 |
| Precedence and plant capacity | 41 |
| Mine and plant capacity | 10 |
| All three | 125 |

### What does ignoring access cost?

In the [local lab](../../README.md#explore-ore-access-in-the-local-sequencing-lab), compare the two feasible schedules with a read-only upper bound. [compareAccess](../../src/domain/study2Search.ts) repeats the search over the same 243 assignments. Only this pass skips the two earlier-year requirements. The [checker](../../src/domain/study2.ts) still validates both arcs in the input, whole packages, one assignment each, the three years, both capacities and immediate processing. All grades, recovery, prices, costs and discounting stay fixed. Since every feasible assignment remains in the larger set, its maximum PV must be at least the constrained maximum.

| Strategy | Years 1 / 2 / 3 | PV of operating contribution at 10% (USD) | Full check and explanation |
| --- | --- | ---: | --- |
| Least waste first | L + WM / M + WH / H | 21,672,577.01 | Feasible. Stripping 200,000 t first delays H to Year 3. |
| Best with access constraints | L + WH / H + WM / M | 22,134,635.61 | Feasible. Stripping 300,000 t first exposes H for Year 2. |
| Upper bound without access constraints | H / M + WM / L + WH | 23,323,365.89 | Infeasible. WH comes after H and WM comes in the same year as M. |

**Independent hand check.** Each year needs exactly one 300,000 t ore package. Only one waste package can join it because both together weigh 500,000 t. Without the order requirements there are 3 × 2 × 1 ore permutations and 3 × 2 placements for WH and WM, giving 36 schedules. At 10%, swapping a higher contribution into an earlier year increases PV. All ore packages weigh the same, and either waste package fits alongside any one of them. So order ore by descending contribution (H, M, L) and delay the larger stripping cost longest (no waste, WM, WH).

| Year | Moved (t) | Processed (t) | Operating contribution (USD) | Access at start under the full rules |
| ---: | ---: | ---: | ---: | --- |
| 1 | 300,000 | 300,000 | 14,940,000 | Blocked. WH (300,000 t) still covers H. Stripping in Year 3 would expose H in Year 4, outside the study. |
| 2 | 500,000 | 300,000 | 8,460,000 − 600,000 = 7,860,000 | Blocked. WM (200,000 t) still covers M. Same-year stripping would expose M in Year 3. |
| 3 | 600,000 | 300,000 | 5,220,000 − 900,000 = 4,320,000 | L is exposed. Stripping WH now cannot fix Year 1. |

The upper bound is `14,940,000 / 1.10 + 7,860,000 / 1.10² + 4,320,000 / 1.10³ = 23,323,365.89 USD` to the cent. Subtract before rounding.

- **Sequencing gain.** Best feasible minus least waste first gives **USD 462,058.60**. Both schedules meet the same access rules.
- **Overstatement from ignoring access.** Upper bound minus best feasible gives **USD 1,188,730.28**. This part of the USD 1,650,788.88 difference from the rule cannot be earned under the full model.
- **At 0%**, every assignment within both limits gives `14,940,000 + 8,460,000 + 5,220,000 − 900,000 − 600,000 = 27,120,000 USD`. Both gaps are USD 0.00. Rechecking all 36 tied leaders with the original rules still rejects 34 of them.

Run `npm test -- src/domain/study2 src/data/sequencing` to check the maxima, ties and violations. Use **Inspect Year 1** and **Inspect Year 2** to see the two blocked contacts. The cross-sections are schematic. Two precedence arcs cannot establish safe bench geometry, slope stability or access in a real pit.

### Independent access check

From the repository root, run the following with Python 3.10 or later and Node.js 24. Install the locked Node dependencies with `npm ci` first.

```sh
python3 scripts/verify_access.py
npm test -- study2 sequencing
```

To check a fresh download, run `python3 scripts/verify_access.py path/to/miningly-study-2.json` with its actual path. The [Python program](../../scripts/verify_access.py) uses only the standard library and the [article inputs](../../examples/miningly-study-2.json). It enumerates all year tuples, sums tonnes by year and discounts package contributions using 50-digit decimal arithmetic. It checks the two feasible assignments, the unique relaxed maximum, both violated arcs, all 36 zero-rate totals and the three PVs and two differences above to the cent. A mismatch stops the check. The values are specific to this example.

The [TypeScript tests](../../src/domain/study2Search.test.ts) separately exercise the policy, infeasible cases, ranking and ties. [Lab tests](../../src/data/sequencing.test.ts) compare the inputs with the JSON. The [browser test](../../tests/access-study.spec.ts) checks the table and the actual download.

### Checks and limits

- The search covers only these five packages and three years. The 250,000 t/year plant fails the package size check before enumeration. With a 500,000 t/year mine and the original plant, every package fits individually but all 243 assignments fail.
- A deliberately relaxed run can remove only precedence, keeping every other input fixed. Report it as an upper bound and identify inaccessible ore. Never treat it as a mineable plan.
- This miniature case illustrates the value of access constraints. It provides no evidence about real slope stability, reserve classification or industrial solver performance. A larger benchmark requires a separately documented data licence, reference solution and computational budget.
