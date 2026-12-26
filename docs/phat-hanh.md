# Run and verify the English build

[Sample walkthrough](../README.md#run-the-sample) · [Offline quick start](MO-DEMO.txt) · [Method](mo-hinh.md) · [GitHub Pages](#github-pages)

## P13 release checklist

**Use the English demo locally.** The public [Home](https://ngvietkhang.github.io/Miningly/) still serves DAY 15 in Vietnamese. The English article is unavailable there. The handout links to the [source repository](https://github.com/NgVietKhang/Miningly), where readers can find the data, calculations and instructions.

The local checks on 26 December 2026 used [source 6a2bafc](https://github.com/NgVietKhang/Miningly/commit/6a2bafc1b1679c6b23ed661d36603e375beb43df), Node 24.22.3, Python 3.12.14 and Chromium 156 on Linux. All mine data are synthetic.

| Check | Result | Evidence and scope |
| --- | --- | --- |
| Arithmetic | Passed | [Independent check](verify-transfer.md) against 37 searches, 96 small cases and 62 CSV downloads. A one-cent change at J45 failed as expected. |
| Production build | Passed | Lint, 232 unit tests, root build and 264 browser tests across desktop, tablet and mobile profiles. |
| English Pages build | Passed locally | [Three smoke tests](../tests/pages.smoke.ts) under `/Miningly/` with JS `index-C7qpH6U1.js` and CSS `index-DQPeK-w1.css`. The 0% exercise ties both plans at USD 59,480,000. The next download still matches the 10% sample. |
| Reading and navigation | Passed in tested states | Home, article, method, inputs, Planner, overload, replacement and invalid link. Keyboard, touch emulation, reduced motion, 200% zoom and [selected axe rules](../tests/accessibility.ts) including contrast. Checked layouts at 1440, 768, 390 and 360 px, plus 320 px and landscape. |
| Missing resources | Passed in tested states | [Recovery tests](../tests/release.spec.ts) keep mine definitions and the sample usable without images and web fonts. When the script fails to load, **Reload page** retries the same trial. The HTML itself must be available. |
| Sources and inputs | Passed | Four GitHub links pinned to [5be1961](https://github.com/NgVietKhang/Miningly/commit/5be1961cbc59b966b4b80f25dcbc02681729cceb) returned HTTP 200. Both offline downloads matched the [inputs](../examples/README.md) byte for byte. |
| Extracted ZIP | Passed | Compared every file with the root build. Allowed only loopback in the browser. Tested all four trial amounts in each of five years, reload and preservation of the DAY 15 save. |
| One-page summary | Passed digitally | A4 and US Letter, selectable text, labelled bars and values in grayscale. The full article still prints on two pages. |
| Public site | Blocked | The public HTML, SVG, JS and CSS match [DAY 15](#github-pages). The case study returned HTTP 404. English public navigation, Undo and downloads await an authorized deployment. |
| Outside this check | Unmeasured | Physical devices and printers, screen readers, Microsoft Excel and first-time readers. No validation against an operating mine. |

**Correction to the earlier article.** Year 2 ore contains 0.70% Cu. Its margin is USD 35.40/t at 90% recovery and USD 8,000/t Cu. Moving 600,000 t from Year 2 to Year 1 adds `600,000 × 35.40 × (1/1.10 − 1/1.10²) = 1,755,371.90 USD`. The [article](../src/pages/CaseStudy.tsx) now calculates the gain from the schedule. Both CSV formats agree with the [reference row](study1-reference.csv). The Year 4 recommendation at 10% is unchanged.

### Rebuild the one-page handout

The [PDF generator](../scripts/print_summary.py) uses the [independent model](../scripts/study1.py) and subtracts before rounding. Run the independent check first. Only the handout needs ReportLab. Run the following from the repository root with Python 3.10 or newer. The generated files stay outside Git.

```sh
output=$(mktemp -d "$PWD/../miningly-print.XXXXXX")
python3 -m venv "$output/venv"
"$output/venv/bin/python" -m pip install reportlab==4.4.9
"$output/venv/bin/python" scripts/print_summary.py "$output"
```

Open `Miningly-A4.pdf` and `Miningly-Letter.pdf` at actual size. Check the single page, the three source-year labels, the 5% and 10% leads, the mine limit and the source link in grayscale. Select and copy the numbers. Use the [offline ZIP instructions](#build-an-offline-zip) separately. SHA-256 values identify these particular files. ZIP timestamps may differ on a rebuild.

| File | SHA-256 |
| --- | --- |
| Miningly-A4.pdf | `522588620f2da1d8c54e588d27b757dfe027f6d3f638f60397175b94f4128a2c` |
| Miningly-Letter.pdf | `1db89a96f277ae51dd3fcd14927aa60b40f6f88cb03fe77cd5b5321fd7f97059` |
| Miningly-offline.zip | `fa1444c836d14184292bb4b95849abb0b61d2075986df54f567b8db0ac24aacb` |

## Run from source

Use Node.js 24 and npm. From the repository root, run `npm ci`, `npm run build` and `node demo.mjs`. The [demo server](../demo.mjs) serves only the production files in `dist/` on the loopback address. Open [Home](http://127.0.0.1:4173/). Stop the server with Ctrl+C before running Playwright.

- Choose **Read the case study** on Home. Reload the [article](http://127.0.0.1:4173/case-study/) and select 5%. Check the USD 18,031.29 lead and all four rates in print preview. Open **Try this case** for 600,000 t at 10%. Go back. Follow **Scenario B** for 400,000 t. Change the amount on Home and select Year 3. The top link in the article should open the new trial in Year 3.
- Open the [700,000 t trial](http://127.0.0.1:4173/planner?demo=timing&tonnes=700000&year=1). B exceeds mine capacity by 100,000 t. Enter `600000` to reach capacity. Reload and check that the original warning returns. Use the logo to return to Home with 700,000 t selected.
- In a fresh private window, open [Year 3](http://127.0.0.1:4173/planner?year=3) directly and reload. Expect USD 44.00 million in pre-tax cash flow on A. Use the logo and choose **Open Planner**. Year 3 should remain selected.
- In the personal Planner, create B and enter a valid transfer. Reload and check that it is applied once. Follow the [sample and CSV checks](../README.md#thu-b) in the same browser. **Resume my plan** should restore the personal transfer.
- Try an unknown page path and a missing asset. Expect **Page not found** with a working home link for the former and HTTP 404 for the latter. Check the console, local fonts, pit image and SVG.

## Build an offline ZIP

Use a shell with `zip` and `unzip` after building from source. The commands create a fresh folder next to the repository. Keep the generated ZIP outside Git.

```sh
release=$(mktemp -d "$PWD/../miningly-demo.XXXXXX")
zip -X -r "$release/demo.zip" dist demo.mjs
zip -X -j "$release/demo.zip" docs/MO-DEMO.txt
unzip -t "$release/demo.zip"
unzip -q "$release/demo.zip" -d "$release/check"
diff -qr dist "$release/check/dist"
cmp demo.mjs "$release/check/demo.mjs"
cmp docs/MO-DEMO.txt "$release/check/MO-DEMO.txt"
```

On the target computer, install Node.js 24 before going offline. Extract the whole ZIP, open a terminal beside `demo.mjs` and run `node demo.mjs`. Follow [MO-DEMO.txt](MO-DEMO.txt). Keep `dist/licenses.txt` with the bundled fonts and dependencies. A different host, port or browser profile has separate storage.

## Browser and accessibility checks

Use Chromium. The runner uses `CHROMIUM_PATH` when set, then `/usr/bin/chromium` if present, otherwise Playwright's Chromium. Install the latter with `npx playwright install chromium` if needed.

```sh
npm run lint
npm test
npm run test:e2e -- --workers=2 --timeout=90000
```

The default E2E command builds and starts the server on port 4173. To test the extracted ZIP directly in the same shell, use the following command. Remove the file names to run the entire suite against the ZIP.

```sh
MININGLY_DEMO_DIR="$release/check" npm run test:e2e -- tests/case-study.spec.ts tests/timing.spec.ts tests/english.spec.ts tests/release.spec.ts tests/discount.spec.ts tests/export.spec.ts tests/paste.spec.ts --workers=2 --timeout=90000 --trace off --reporter=list
```

[English checks](../tests/english.spec.ts) exercise errors, announcements, dialog names and text layout with the browser locale set to Vietnamese. [Keyboard and touch tests](../tests/interactions.spec.ts) cover navigation and focus. [axe](../tests/accessibility.ts) checks selected WCAG 2.0 and 2.1 A/AA rules in Chromium. Also review [desktop](screenshots/transfer-400k-1440.png), [tablet](screenshots/mine-limit-600k-768.png) and [phone](screenshots/overload-700k-390.png) layouts. Browser emulation and automated rules leave real devices, assistive technology and first-time users to be assessed separately.

## GitHub Pages

**Public version checked during P13.** [Home](https://ngvietkhang.github.io/Miningly/) and [Year 3](https://ngvietkhang.github.io/Miningly/planner/?year=3) served DAY 15 in Vietnamese. The two HTML responses, SVG, JavaScript and CSS matched [`gh-pages@07cbe1c`](https://github.com/NgVietKhang/Miningly/commit/07cbe1c376e5f9bef97f855fb18d843bf7eaf5ad) byte for byte. Pages uses the root of that branch. Only `gh-pages` is allowed by the deployment environment. The [P12 workflow](https://github.com/NgVietKhang/Miningly/actions/runs/51925660967) built and uploaded an artifact. Environment protection denied deployment from `main` and GitHub skipped verification. The public path `/Miningly/case-study/` returned HTTP 404. All three DAY 15 smoke checks passed on the old site. Use the local build for the English article.

For a local Pages check, install Python 3 and Chromium and run these commands after `npm ci`. Leave `MININGLY_PAGES_URL` unset.

```sh
npm run build:pages
npm run test:pages -- --workers=1 --timeout=90000
```

[The builder](../build-pages.mjs) sets the base path to `/Miningly/` and creates `planner/index.html`, `case-study/index.html` and `404.html`. The [smoke test](../tests/pages.smoke.ts) uses a local static server on port 4180. Keep this build separate from the root-based `dist/` demo.

### Confirm a release

1. Inspect [Actions](https://github.com/NgVietKhang/Miningly/actions/workflows/pages.yml) by source commit. The [workflow](../.github/workflows/pages.yml) has distinct build, deploy and verify jobs. Record each result. Check the Pages source and deployed revision before describing a new feature as live.
2. An authorized maintainer must resolve any mismatch between the serving branch and the deployment environment. Keep the last verified artifact and configuration. Preserve branch protections.
3. After an authorized deployment, compare the served HTML and referenced assets with the expected artifact. Open Home, the case study and Planner without signing in. Reload the article and Year 3. Use the tests for the **deployed version**. For an English release, run the following from the matching checkout.

```sh
MININGLY_PAGES_URL=https://ngvietkhang.github.io/Miningly/ npm run test:pages -- --workers=1 --timeout=90000
```

### Recover a checked build

If routing, storage or arithmetic fails, pause distribution and keep the affected save intact. Reopen the verified ZIP in a separate browser profile. To reproduce the English candidate without disturbing current work, run the following in a fresh sibling directory from the checkout.

```sh
git worktree add --detach ../miningly-p13 6a2bafc1b1679c6b23ed661d36603e375beb43df
cd ../miningly-p13
npm ci
npm run build
npm run build:pages
npm run test:pages -- --workers=1 --timeout=90000
```

For a source regression, identify the offending commit, review its inverse and use `git revert` to create a new commit. Repeat the full checks before integrating. For a deployment regression, an authorized release maintainer can restore the last verified serving tree in a **new commit** through the approved release process. Preserve `.nojekyll`, protections and history. The last verified public fallback is the Vietnamese tree at `07cbe1c`. Never substitute the root demo build for the Pages build. Confirm the deployed revision and bytes again, then test the matching version signed out. For DAY 15 use [the matching smoke test](https://github.com/NgVietKhang/Miningly/blob/250e984/tests/pages.smoke.ts). For English, repeat the checks above including the 0% preview, Apply, Undo and both CSV downloads.

[DAY 15 release record and screenshots in Vietnamese](history/phat-hanh.md)
