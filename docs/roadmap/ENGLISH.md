# DAY 15 · English migration checklist

This is the inventory at `117fd9d`. P01 keeps the current product unchanged. Use [the terminology guide](TERMS.md) for both downloads and screens. Keep raw numbers, the input schema and [the v1 fixture](../../tests/fixtures/day15-v1.json) independent of display language.

## P02 · CSV and number formatting

| Location | What to check |
| --- | --- |
| `src/data/export.ts` | Translate header, generated Year 0–5 columns, totals, units, metric rows, source and status for A, B and B − A. Include invalid edits in hidden scenarios, shared assumptions and transfer errors in `exportIssues`. |
| `src/data/assumptions.ts` | All ten labels and units feed CSV **and** the assumptions dialog. Map by field key so the report can change independently. Keep keys and row order. |
| `src/components/ExportCsv.tsx` | Check A vs A/B titles, trigger, rate, source per plan, signed delta, invalid input list, capacity warnings, Excel help, selector, download button and generated filename. Warnings use `components/capacity.ts`. Default to decimal point. Check closing and reopening the dialog. |
| `examples/`, `.gitattributes` | Replace active `-vi` / `-en` report suffixes with `decimal-comma` / `decimal-point`. Preserve BOM, CRLF and original values. The historic `miningly-ab-5y-zero-vi.csv` also reduces Year 2 waste by 200,000 t. Its USD 600,000 gain is **not** the pure transfer at 0%. Keep historical links working in `README.md`, `docs/mo-hinh.md` and `docs/kiem-chung-3-phut.md`. |
| `src/data/export.test.ts`, `tests/export.spec.ts`, `tests/pages.smoke.ts` | Update byte comparisons, row lookups, names, delimiters, quoting, download defaults, warnings and accessible selectors together. Recalculate both actual downloads at 10% and 0% and check 700,000 t excesses. |
| `tests/discount.spec.ts` | The 0% exercise downloads the unchanged project at 10% and assumes a semicolon delimiter. Check the new default and retain the assertion that previewing does not change the saved rate. |

Prepare en-US formatting tests for money, tonnes, percentages, signed changes around zero, small and large values and editing without grouping. Keep the report encoder separate. Raw input files `examples/miningly-cu-5y.csv` and `miningly-cu-assumptions.json` already use stable machine keys. Keep both decimal inputs for pasted grades.

## P03 · Screens and runtime messages

Paths below are relative to `src/` unless marked otherwise. Component names refer to `components/`. Check the accessibility tree as well as visible text, including titles, descriptions, off-screen spans, live regions, native input labels and closed dialogs opened on demand.

| Surface | Files and states |
| --- | --- |
| Document and routing | Root `index.html` language and description, `App.tsx` missing-page title, heading and home link, route titles in `pages/Landing.tsx` and `pages/Planner.tsx`. Check Pages copies made by `build-pages.mjs`, including `404.html`. |
| Home | `pages/Landing.tsx`, `data/sample.ts`, `shared.tsx` — menu open/close, hero, links, resume vs fresh state, footer, example name, metric labels, units, selected year, brand link, badges and dialog close. Preserve existing fragment destinations. |
| Mine illustration | `PitMap.tsx` — figure label, alt text, map pins, captions and three explanations. Remove repeated bilingual terms. The north marker is “N”. `assets/an-son.webp`, root `public/miningly.svg`, `Contours.tsx` and `MaterialIcon.tsx` have no Vietnamese labels to redraw. CSS generated content is decorative. |
| Planner | `pages/Planner.tsx` — project and source, active scenario, previous/next year, costs, closure, summary, shortcuts and dynamic Undo descriptions for edits, paste, transfer, route and reset. Check original, saved, suspended, invalid and failed save states. `data/storage.ts` supplies corrupt, unsupported, read, quota and write errors. |
| Schedule and assumptions | `Schedule.tsx`, `NumberField.tsx`, `DraftResults.tsx`, `Assumptions.tsx`, `data/assumptions.ts` — wide and compact tables, mobile editor, generated field + year + unit names, hints, error locations, reset and assumptions groups. `data/draft.ts` supplies integer, range, precision and decimal errors. |
| Paste and validation | `PasteSchedule.tsx`, `data/paste.ts`, `data/parse.ts` — Tab example, preview, cancel/apply to active plan, line + column + key + reason, missing/duplicate years, invalid headers, schema and capacity messages. Preserve tab separation and field names. |
| Transfers and limits | `Scenarios.tsx`, `domain/transfer.ts`, `capacity.ts` — source/target choices, slider tick vs actual tonnes in aria-valuetext, grouped-number correction with confirmation, maximum move, binding limit, margin, excess, review action, source errors, overflow and conservation failure. Check both limits and zero ore. |
| Charts | `PlannerChart.tsx`, `ProductionChart.tsx`, `CashFlowChart.tsx`, `cashFlow.ts` — toggles, axes, legends, scale, Year 0, signs, zero, selected bar, accessible names, warnings and jumps to affected cells. |
| Comparison and learning | `Comparison.tsx`, `Method.tsx`, `NpvExplanation.tsx`, `DiscountExercise.tsx` — metric captions, change totals, timing earlier/later and year plural, identical schedules, changed mass, formula substitutions, undefined ratio, predictions, feedback, reset and zero-rate fallback. Review export and error branches again after P02. |

**Number traps.** Search for `vi-VN` in `shared.tsx`, `NumberField.tsx`, `PasteSchedule.tsx` and `ProductionChart.tsx`. Also check literal thresholds and decimal replacements in `capacity.ts`, `ProductionChart.tsx`, `cashFlow.ts` and `Comparison.tsx`. The grouped-tonne correction in `Scenarios.tsx` currently handles dots only. Never strip a decimal from `1.5`. Keep full precision when editing a blended grade. Update the hard-coded transfer amount in `DiscountExercise.tsx` and decimal examples in paste help and input errors.

**Tests to migrate.** Update text expectations in `src/data/paste.test.ts` and `src/components/cashFlow.test.ts`. Keep the numeric tests independent. In `tests/`, update role/name queries, messages and formatted amounts in the following specs, plus the P02 tests above.

- `planning.spec.ts`, `release.spec.ts`, `editing.spec.ts`, `interactions.spec.ts` cover navigation, 404, keyboard and touch.
- `capacity.spec.ts`, `cash-flow.spec.ts`, `comparison.spec.ts`, `scenarios.spec.ts`, `transfer.spec.ts` cover labels, warnings and numerical explanations.
- `paste.spec.ts` covers storage failures and DAY 15 reloads. Keep the one-time seed and the original storage key. Run all projects with the existing axe checks in `accessibility.ts`.

**P04 visitor guides.** The [English walkthrough](../../README.md), [examples](../../examples/README.md), [method](../mo-hinh.md), [release checks](../phat-hanh.md) and [offline instructions](../MO-DEMO.txt) cover the production build. The [demo server](../../demo.mjs) reports unsupported assets in English. [Browser checks](../../tests/english.spec.ts) exercise validation, blocked storage, accessible names and text layout with the sample. The [DAY 01–15 archive](../history/README.md) retains the historical instructions and screenshots.
