# An Son Copper Mine · Synthetic data

[Run the sample](../README.md#run-the-sample) · [Method and limitations](../docs/mo-hinh.md) · [Check the exported values](../docs/mo-hinh.md#xuat-csv)

These teaching inputs describe a fictional five-year copper mine. They are the source for the [built-in sample](../src/data/sample.ts). The pit illustration is independent of the tonnages and grades.

## Inputs

- [Schedule CSV](miningly-cu-5y.csv) contains one row per operating year. Use commas between columns and a decimal point in this file. The four columns are `year` (1–5, once each), `ore_t` and `waste_t` (nonnegative whole tonnes), and `cu_grade_pct` (0–100, mass percent Cu).
- [Assumptions JSON](miningly-cu-assumptions.json) supplies the annual limits, recovery, prices, costs, capital, closure and real discount rate. Values ending in `_pct` are percentages. Change these in **Assumptions** to test both scenarios at the same rate.

For **Paste from Excel**, open the schedule in a spreadsheet and copy its four columns as cells. Planner expects tabs between columns and accepts an optional header. For example, Year 1 has 1,200,000 t of ore, 3,200,000 t of waste and 0.65% Cu. The corresponding row is

```text
1	1200000	3200000	0.65
```

Use ungrouped digits for tonnes. For pasted grades, `0,65` works too. Check the preview and choose **Apply to A** or **Apply to B**. The project keeps the shared assumptions. A pasted schedule is labelled **Imported schedule**.

## Reports

The four English A/B reports move 400,000 t from Year 4 to Year 1 with the same waste in every year. Each has a UTF-8 BOM, CRLF line endings, 52 rows including the header and 12 columns. The file name records the number format. The rate is in J11.

| Rate | Decimal point, comma delimiter | Decimal comma, semicolon delimiter | Change in NPV |
| --- | --- | --- | ---: |
| 10% | [View point CSV](miningly-ab-5y-decimal-point.csv) | [View comma CSV](miningly-ab-5y-decimal-comma.csv) | +USD 2,875,705.21 |
| 0% | [View point CSV](miningly-ab-5y-zero-decimal-point.csv) | [View comma CSV](miningly-ab-5y-zero-decimal-comma.csv) | USD 0.00 |

Use the four-column schedule for input. These reports include assumptions and computed results and cannot be pasted back as a project.

## Three-year access study

[Study 2 JSON](miningly-study-2.json) is the **Download Study 2 inputs** file from the [second article](../README.md#explore-ore-access-in-the-local-sequencing-lab). It contains five indivisible packages, annual capacities in t/year, percentages, costs and a constant copper price. A non-null `predecessor` must be removed in an earlier year. Waste has no ore grade. Use the [independent check](../docs/roadmap/EXPERIMENT.md#independent-access-check) to reproduce the results. Keep these packages separate from Planner's five-row paste format.

## Data provenance

Both datasets are synthetic examples maintained in this repository. The [five-year sample](../src/data/sample.ts) reads the CSV and assumptions above. The [three-year example](../src/data/study2.ts) supplies the lab and its download. Neither example uses third-party mine records or field measurements. The illustrations are schematic. This repository specifies no separate open-data licence. Check permission before redistributing the datasets. The bundled font and library licences in `dist/licenses.txt` apply to those dependencies.

## Historical fixtures

The Vietnamese [10% report](miningly-ab-5y-vi.csv) and [0% report](miningly-ab-5y-zero-vi.csv) preserve earlier examples. The latter also reduces Year 2 waste by 200,000 t. Its USD 600,000 saving comes from mining less material.
