# Miningly · English terminology

Use the same terms in the Planner, accessible names, explanations and CSV. The [sample](EXPERIMENT.md) is an **educational model**. Label it **An Son Copper Mine · Synthetic data**. Use **Imported schedule** for a schedule pasted from a spreadsheet, even when the user pastes the sample. Report the source of A and B separately.

| Preferred term | Meaning in this model |
| --- | --- |
| Open-pit mine · Bench · Haul road · Pit floor | The surface mine, a working level, a truck route and the lowest working surface shown. The illustration does not determine the schedule. |
| Ore mined · Waste stripped | Metric tonnes (t) of ore and waste rock removed during the year. |
| Total material moved · Mine capacity | Ore plus waste (t) and the annual limit on that sum (t/year). |
| Plant throughput · Plant capacity | Ore processed (t) and its annual limit (t/year). All ore goes to the plant in the year it is mined. |
| Stripping ratio | Waste stripped divided by ore mined (t/t). With no ore, show “—” and explain why the ratio is undefined. Leave the CSV cell empty. |
| Copper grade · Contained copper | Grade is a mass percentage. At 0.65% Cu, 1,200,000 t of ore contains 7,800 t Cu. Blend grades by ore mass. |
| Recovery · Recovered copper | Percentage of contained copper recovered at the plant. At 90% recovery, 7,800 t Cu yields 7,020 t Cu. |
| Copper price · Revenue | USD per tonne of recovered copper (USD/t Cu). Revenue equals price times recovered copper. |
| Mining cost · Processing cost · Fixed cost | Charge mining per tonne moved, processing per tonne of ore processed and fixed cost per operating year. Their sum is operating cost (USD). |
| Initial capital expenditure · Closure cost | Cash outflows at Year 0 and the end of Year 5 respectively. Report cost amounts as positive and deduct each once in cash flow. |
| Pre-tax cash flow (CF) · Real discount rate | Revenue less operating and closure costs at year-end, in constant USD. Enter the annual rate as a percentage and divide by 100 for valuation. |
| Present value (PV) · Pre-tax net present value (NPV) | Discount each cash flow to Year 0. Sum PV for Years 0–5. Use **Pre-tax NPV** after introducing the term. |
| Baseline A · Scenario B · Change in NPV (ΔNPV) | B minus A in USD with shared assumptions. Calculate the change before rounding either NPV. |
| Ore transfer · Source year · Target year | Reschedule ore at the source grade. Annual waste stays fixed. Changing the pair starts a new trial on the pre-transfer schedule. |
| Remaining capacity · At capacity · Capacity exceeded | Limit minus usage is positive, zero or negative. State the year, limit and amount, e.g. “Year 1 · Mine capacity exceeded by 100,000 t”. |
| Within annual capacity limits | Both limits hold in all five years. Ore access and stripping sequence still need checking. Flag over-limit results as **For reference only**. |

Use **tonnes**, **t**, **t Cu**, **% Cu** and **USD**. Show scale explicitly, e.g. **million USD**. Use en-US grouping on screen, ungrouped digits for whole-tonne input and unrounded numbers in storage and reports. The two English CSV formats pair a decimal point with a comma delimiter or a decimal comma with a semicolon delimiter.
