# Miningly · Open-pit mine planning

**Should we mine higher-grade ore first?**

At the synthetic An Son Copper Mine, Year 2 has the richest ore. Moving 600,000 tonnes of it into Year 1 adds **USD 1,755,371.90** in pre-tax net present value (NPV) at a 10% real discount rate. Moving the same mass from Year 4 adds **USD 4,313,557.82**. The ore contains less copper per tonne, but the mine earns its margin three years earlier.

**Best single transfer under annual capacity limits.** At USD 8,000 per tonne of recovered copper, Year 4 beats Year 5 by just **USD 60,174.73** at 10%. Lower the rate to 5% and Year 5 leads by USD 18,031.29. Both transfers use the last 600,000 t of Year 1 mine capacity. The plant has room for another 200,000 t.

**[Open Miningly](https://ngvietkhang.github.io/Miningly/)** · [Study 1 · Timing](https://ngvietkhang.github.io/Miningly/case-study/) · [Study 2 · Access](https://ngvietkhang.github.io/Miningly/access-study/) · [Try 600,000 t in Planner](https://ngvietkhang.github.io/Miningly/planner/?demo=timing&tonnes=600000&year=1)

[Two-study release checks](docs/phat-hanh.md#two-study-release) · [One-page summary for A4 or US Letter](docs/phat-hanh.md#rebuild-the-one-page-handout) · [Recovery instructions](docs/phat-hanh.md#recover-a-checked-build)

[Run locally](#run-the-sample) · [Follow the case study](#read-the-case-study) · [Check the arithmetic](#check-the-arithmetic) · [Schedule CSV](examples/miningly-cu-5y.csv) · [Assumptions JSON](examples/miningly-cu-assumptions.json) · [Method and limits](docs/mo-hinh.md)

![The case study compares two 600,000 t transfers and shows where the preferred source changes.](docs/screenshots/study-decision-1440.png)

**An Son Copper Mine · Synthetic data.** This educational model keeps the waste stripping schedule fixed during an ore transfer. Even a plan within both limits needs a separate check that the ore is accessible.

## Run the sample

Clone [the repository](https://github.com/NgVietKhang/Miningly) or extract its source ZIP. Open a terminal in the folder containing `package.json`. Use Node.js 24 and npm. The production build includes the sample and fonts.

```sh
npm ci
npm run build
node demo.mjs
```

Open [Miningly on your computer](http://127.0.0.1:4173/). The sample runs in memory. Reloading restarts the trial from the link. Keep the terminal open until you finish, then press Ctrl+C. For a prebuilt ZIP, follow the [offline instructions](docs/MO-DEMO.txt).

### Read the case study

Open [Should we mine higher-grade ore first?](http://127.0.0.1:4173/case-study/) or choose **Read the case study** on Home.

1. On the chart, select **5%** and **10%**. Compare the two gains against the original plan A at each rate. The lead changes sign near 6.645165624488%. Entering the rounded 6.6452% in Planner gives Year 4 a USD 0.47 lead. At **0%**, keep A. The chart leaves your project and sample links unchanged.
2. **Try this case** opens the [600,000 t transfer from Year 4 to Year 1 at 10%](http://127.0.0.1:4173/planner?demo=timing&tonnes=600000&year=1) in the selected year. The header link keeps the amount and year from Home. **Scenario B** in the text opens the first 400,000 t trial. Choose **Compare by year** to check the cash flows. Try **700,000 t** to see why a higher NPV can still fail the mine limit.
3. [Read the method](http://127.0.0.1:4173/case-study/#method) to see why testing zero and the largest allowed transfer is enough for each pair. [Download the inputs](http://127.0.0.1:4173/case-study/#inputs) for the [independent check](docs/verify-transfer.md). The [search code](src/domain/bestTransfer.ts) ranks all choices against A. The [reference table](docs/study1-reference.csv) compares 31 trials with both CSV formats.

Print the article from your browser. The static chart and table show all four rates, including the gain over A, Year 4 minus Year 5 and the chosen project’s NPV. The method and limitations follow the results.

[Desktop at 10%](docs/screenshots/study-decision-1440.png) · [Phone at 5%](docs/screenshots/study-decision-390.png) · [Article and sample tests](tests/case-study.spec.ts)

<a id="thu-b"></a>
<a id="so-sanh"></a>
<a id="chiet-khau"></a>

### Compare the two schedules

1. On Home, use the arrow keys or tap **0 t**, **400,000 t**, **600,000 t** and **700,000 t**. Watch Year 1 mine and plant use as you move ore forward. **View data** shows the original schedule A. Choose a year there to inspect it in Planner.
2. Return to **400,000 t** and choose **Try the sample**. [Scenario B](http://127.0.0.1:4173/planner?demo=timing&tonnes=400000&year=1) opens with the transfer already applied. Open **Compare by year**. B gains USD 12.72 million in Year 1 and gives up the same amount in Year 4. The earlier receipt is worth more today.
3. Open **Exercise · 0% discount rate**, select **Equal**, then **Try a 0% discount rate**. Each plan yields **USD 59,480,000**. With no discounting, only the total matters. Close with Esc or **Close**. The preview leaves the project and export at 10%.
4. Replace the amount with `600000`, then `700000`. Press Enter after each. Each entry is the **total** transfer. At 700,000 t, keep the warning visible for the [CSV check](#xuat-csv).

| Year 4 → Year 1 | Pre-tax NPV at 10% (USD) | Change vs A (USD) | Year 1 mine | Year 1 plant |
| --- | ---: | ---: | --- | --- |
| A unchanged | 17,812,255.75 | 0.00 | 600,000 t left | 800,000 t left |
| 400,000 t | 20,687,960.96 | +2,875,705.21 | 200,000 t left | 400,000 t left |
| 600,000 t | 22,125,813.56 | +4,313,557.82 | At capacity | 200,000 t left |
| 700,000 t | 22,844,739.87 | +5,032,484.12 | **100,000 t over** | 100,000 t left |

**Reject the 700,000 t trial.** The plant can process 1.9 million tonnes of ore. The mine must also move 3.2 million tonnes of waste. Together they exceed the mine limit of 5 million tonnes. For this route, 600,000 t is the most the two limits allow with waste unchanged.

[Planner · 400,000 t](docs/screenshots/transfer-400k-1440.png) · [Home · 700,000 t](docs/screenshots/home-700k-390.png) · [Tablet · 600,000 t at the mine limit](docs/screenshots/mine-limit-600k-768.png) · [Phone · 700,000 t warning](docs/screenshots/overload-700k-390.png)

### Find the best single transfer

In Planner, choose **Find best transfer**. The search compares keeping A with 20 source and target year pairs under the current assumptions. Browsing leaves both plans unchanged, even when B exceeds capacity. Correct any unfinished entries and any capacity violations in A first.

At 10%, compare **Y4 → Y1** with **Y5 → Y1**. Both can move 600,000 t. Year 5 brings cash forward by one more year, but Year 4 contributes USD 31.80/t against USD 24.60/t. Year 4 wins by **USD 60,174.73**. Select a pair to inspect its limits and calculation. On a phone, use the ranked list. Press Esc to return to Planner.

Set **Assumptions → Real discount rate** to `5` and search again. Year 5 now wins. At `0`, all eight possible transfers tie with A, so keep A. The [method](docs/roadmap/EXPERIMENT.md#checking-the-single-transfer-search) assumes fixed stripping and immediate processing. Ore access needs a separate check.

### When does the preferred source year change?

In **Find best transfer → Test sensitivity**, follow the two fixed 600,000 t moves to Year 1. Use **Tab** to read each row. The last two columns show a fresh search over all 20 pairs and keeping A. Each change in pre-tax NPV uses that row’s own A.

- **Discount rate** holds copper at the current price. At the sample price of USD 8,000/t Cu, Y5 brings cash forward four years and wins at 5%. The higher margin of Y4 wins at 10% and 15%. Open **Check the crossover** to see why the positive intersection near 6.6452% differs from the tie at 0%.
- **Copper price** holds the rate at 10%. At USD 7,200/t Cu, Y4 improves NPV by USD 3,678,732.33, but the project is still worth −USD 6,455,201.40 at that rate. At USD 9,500/t Cu, Y5 wins.

Use the arrow keys on the two controls to switch views. Press Esc to return to the selected pair. The trials leave A, B, Undo and exports unchanged. On edited or imported data, the fixed moves are the first two feasible transfers in the 10% ranking at your copper price, when available. The sample crossover applies only to its own inputs.

[Discount rates on desktop](docs/screenshots/sensitivity-1440.png) · [Copper price on a phone](docs/screenshots/price-360.png) · [Study 1 checks](docs/roadmap/EXPERIMENT.md#what-changes-the-choice)

### Apply a transfer and undo it

Open the [700,000 t trial](http://127.0.0.1:4173/planner?demo=timing&tonnes=700000&year=1). Choose **Find best transfer**, select **Y4 → Y1**, then choose **Apply to B**. Check which comparison you are reading.

- **Against current B**, the proposed 600,000 t transfer lowers NPV by USD 718,926.30. The old B exceeded Year 1 mine capacity by 100,000 t.
- **Against A**, the new B gains USD 4,313,557.82. Choose **Replace B**. The mine is at capacity and the plant has 200,000 t left. **Undo** restores the rejected trial and its warning.

You can apply any improving pair when the search favors a transfer. With only A, **Apply to B** creates B immediately. With B present, **Cancel** or Esc returns to the selected pair. Each transfer starts from A and copies its schedule source. Undo restores the previous plan in one step until another edit or reload.

To check persistence, open the [personal Planner](http://127.0.0.1:4173/planner?year=1) in a fresh private window. Apply the same move, check **Saved in this browser**, then export before and after reload. Both reports should show **J27 = 17,812,255.75**, **J45 = 22,125,813.56** and **J52 = +4,313,557.82** USD to the cent. The sample link always restarts its preset on reload.

[Matrix and Apply to B](docs/screenshots/apply-transfer-1440.png) · [Replacement on a phone](docs/screenshots/replace-b-360.png) · [Search tests](tests/transfer-search.spec.ts) · [Apply and Undo tests](tests/apply-transfer.spec.ts)

<a id="explore-ore-access-in-the-local-sequencing-lab"></a>

## Study 2 · Why strip more waste in Year 1?

[Why strip more waste in Year 1?](https://ngvietkhang.github.io/Miningly/access-study/) follows a separate synthetic mine over three years. Its PV of operating contribution excludes capital, fixed costs and closure. Compare the two schedules within this study. The five-year Planner measures pre-tax project NPV.

Both studies and the lab are live in [P20 on GitHub Pages](docs/phat-hanh.md#p20-pages-release) at `44f7f46`. To work offline, [run the sample](#run-the-sample) and choose **Study 2 · Access** on Home. You can print the article or download its JSON inputs.

After `npm ci`, run `npm test -- study2 sequencing` to check the [five packages](src/data/study2.ts), [schedule rules](src/domain/study2.ts) and [search over 243 assignments](src/domain/study2Search.ts). Recreate the two feasible schedules in the [Sequencing lab](https://ngvietkhang.github.io/Miningly/sequencing-lab/?year=1&first=WM&package=H) without changing your saved plan.

1. In Year 1, select **H** in the section or the package table. The mine must strip **WH** in an earlier year.
2. Select **Year 2**. With **WM first**, the mine moves 600,000 t, including WH. H is still covered at the start of the year. Switch to [WH first in Year 2](https://ngvietkhang.github.io/Miningly/sequencing-lab/?year=2&first=WH&package=H). H is available and mined that year, with 100,000 t of mine capacity left. Both schedules use all 300,000 t of plant capacity.
3. Compare the [two feasible schedules](docs/roadmap/EXPERIMENT.md#compare-the-two-strategies). Stripping WH first increases the three-year PV of operating contribution by **USD 462,058.60** at 10%. Use the arrow keys within the year, strategy and section controls. Reload to revisit the same selection.
4. Under **What if we ignore ore access?**, choose **Inspect Year 1** for H beneath WH or **Inspect Year 2** for M beneath WM. Skipping the earlier-year rule [overstates the best feasible PV by USD 1,188,730.28](docs/roadmap/EXPERIMENT.md#what-does-ignoring-access-cost) at 10%. The upper bound is for comparison only. Close the section to return to your selected schedule.

[Article on desktop](docs/screenshots/access-study-1440.png) · [Year 2 on a phone](docs/screenshots/access-section-390.png) · [Five-package JSON](examples/miningly-study-2.json) · [Independent calculation](docs/roadmap/EXPERIMENT.md#independent-access-check)

## Check the arithmetic

The Year 4 ore contains 0.65% copper by mass. With 90% recovery and a copper price of USD 8,000 per tonne of recovered copper, each tonne of ore contributes the following amount after mining and processing costs.

```text
0.0065 × 0.90 × 8,000 − 3 − 12 = 31.80 USD/t ore
400,000 × 31.80 = 12,720,000 USD
Change in NPV = 12,720,000 × (1/1.10 − 1/1.10⁴) = +2,875,705.21 USD
```

Both schedules have 8,000,000 t of ore and 50,900 t of contained copper. Waste, fixed costs, initial capital and closure costs stay the same. See the [year-by-year calculation](docs/mo-hinh.md#dong-tien) and the [ore transfer code](src/domain/transfer.ts).

<a id="xuat-csv"></a>

## Verify a CSV download

Select **Export CSV → Excel number format → Download CSV**. Once B exists, exporting from either scenario includes both plans. Correct unfinished entries first. Capacity warnings remain in the report.

1. For the rejected trial, check **E46 = 100,000** t above mine capacity and **E47 = 0** t above plant capacity. **J52** should show a gain of USD 5,032,484.12 for reference only.
2. Return to B, enter `400000` and download again. Keep the header in row 1. Compare **J27** (A), **J45** (B) and **J52** (B − A) with the table above. Subtract before rounding.
3. For a report at 0%, change **Assumptions → Real discount rate** to `0`, close the dialog and download again. Check that J11 is zero and both NPVs match. Restore `10` when done.

These four English reports all move 400,000 t with waste unchanged.

| Excel number format | Column delimiter | 10% | 0% |
| --- | --- | --- | --- |
| Decimal point, 0.65 (default) | Comma | [Point, 10%](examples/miningly-ab-5y-decimal-point.csv) | [Point, 0%](examples/miningly-ab-5y-zero-decimal-point.csv) |
| Decimal comma, 0,65 | Semicolon | [Comma, 10%](examples/miningly-ab-5y-decimal-comma.csv) | [Comma, 0%](examples/miningly-ab-5y-zero-decimal-comma.csv) |

[Excel import and formulas](docs/mo-hinh.md#xuat-csv) · [Input and report files](examples/README.md)

<a id="dan-excel"></a>

## Try a spreadsheet schedule

Choose **Paste from Excel → Try the An Son sample**, or copy the four columns of the [input schedule](examples/miningly-cu-5y.csv) from a spreadsheet. Paste five tab-separated rows with the optional header. Enter whole tonnes as digits. Both `0.65` and `0,65` mean 0.65% Cu. Check the preview before applying to the active scenario. Even the pasted sample is labelled **Imported schedule**.

**Try the sample** and **View five-year plan** open a temporary trial. Edits, pasted schedules and **Restore sample A** affect only that session. Export before leaving if you want a report.

**Open Planner** starts a personal plan. **Resume my plan** reopens your saved project. The browser stores one project locally. **Undo** restores one edit before reload. In the personal Planner, **Restore sample A** deletes the saved project and B and clears Undo. Keep your source data separately. [Storage and input rules](docs/mo-hinh.md#luu-du-an)

<a id="tuong-tac"></a>

## Keyboard and touch

- Tab or Shift+Tab moves between controls. Use arrow keys within a group of years or scenarios. On a phone, select the year before editing its fields.
- Enter an exact amount instead of dragging. Press Enter to focus the capacity summary, then Tab to a warning. Activate a mine warning to review waste or a plant warning to review ore for that year.
- **Calculations** explains the selected year. **Compare by year** lists cash flow, present value, ore, waste and contained copper for both schedules. Esc closes the dialog and returns focus. Use **Undo** or Ctrl+Z / ⌘Z outside text fields, selectors and dialogs.

<a id="kiểm-tra-và-cấu-trúc"></a>

## Reproduce the checks

After `npm ci`, run `python3 scripts/verify_transfer.py` with Chromium installed. The [independent Study 1 check](docs/verify-transfer.md) recalculates every pair from the two input files and compares TypeScript results and 62 browser downloads. Inspect the [reference table](docs/study1-reference.csv) or try the one-cent error test on a temporary copy.

For Study 2, use Python 3.10 or later. The [independent check](scripts/verify_access.py) reads the JSON without importing the application. Pass a downloaded file as the last argument to check that copy. The TypeScript tests also compare the published inputs with the lab.

```sh
python3 scripts/verify_access.py
npm test -- study2 sequencing
```

Expect two feasible assignments out of 243. At 10%, WH first yields USD 22,134,635.61 against USD 21,672,577.01 for WM first. The capacity-only maximum of USD 23,323,365.89 violates both access rules. At 0%, all 36 capacity-compliant assignments tie at USD 27,120,000.

Stop the demo server first. Run `npm run lint`, `npm test` and `npm run test:e2e`. For Pages, run `npm run build:pages` followed by `npm run test:pages`. See [browser setup, offline packaging and release checks](docs/phat-hanh.md).

[Sample isolation tests](tests/timing.spec.ts) · [Valuation](src/domain/production.ts) · [Reference tests](src/domain/project.test.ts) · [English and accessibility checks](tests/english.spec.ts) · [Downloaded CSV tests](tests/export.spec.ts)

## Project history and maintenance

OpenAI Codex assisted with both articles and their tests. See the [maintenance checks](docs/phat-hanh.md#after-a-change) and [data provenance](examples/README.md#data-provenance).

The [DAY 01–15 archive](docs/history/README.md) preserves the Vietnamese instructions, screenshots and release notes. The [maintainer roadmap](docs/roadmap/README.md), [status](docs/roadmap/STATUS.md) and [session prompts](docs/roadmap/PROMPTS.md) are in Vietnamese. The [research plan](docs/roadmap/EXPERIMENT.md) explains the single-transfer search and the sequencing study.
