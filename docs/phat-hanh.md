# Run and verify the English build

[Sample walkthrough](../README.md#run-the-sample) · [Offline quick start](MO-DEMO.txt) · [Method](mo-hinh.md) · [GitHub Pages](#github-pages)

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

**Public version checked during P12.** [Home](https://ngvietkhang.github.io/Miningly/) and [Year 3](https://ngvietkhang.github.io/Miningly/planner/?year=3) served DAY 15 in Vietnamese. The two HTML responses, SVG, JavaScript and CSS matched [`gh-pages@07cbe1c`](https://github.com/NgVietKhang/Miningly/commit/07cbe1c376e5f9bef97f855fb18d843bf7eaf5ad) byte for byte. Pages uses the root of that branch. The [P11 workflow](https://github.com/NgVietKhang/Miningly/actions/runs/51922618884) built and uploaded an artifact. Environment protection denied deployment from `main` and GitHub skipped verification. The public case study path returned HTTP 404. Use the local build for the English article.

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

If the release breaks routing, storage or results, halt distribution. An authorized maintainer can restore the prior verified artifact via a new commit on the serving branch or the approved deployment process, then repeat the public checks. Retain browser data and Git history.

[DAY 15 release record and screenshots in Vietnamese](history/phat-hanh.md)
