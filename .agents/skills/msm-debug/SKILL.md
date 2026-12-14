---
name: msm-debug
description: Diagnose a reported MSM bug across schedule calculations, MAGIC polling, profile changes or Electron rendering. Use to reproduce and fix a concrete regression.
---

Trace the affected feature from its normal entry point. Use the root AGENTS.md index to open the relevant topic under `docs/development/`. Search by route, function or selector. Reproduce with synthetic data or a temporary profile, keeping cached, live and locally edited results distinguishable.

- For incorrect times trace one trip through `src/schedule.js` into `public/app.js`. Record whether each value is relative to the poll, UTC milliseconds from midnight or display time. Check whether live deviation was included before applying it anywhere.
- For mixed server data test A → B → A with matching IDs and a delayed response. Start at `tests/profileSwitch.test.js`, then check response ownership in the server and renderer.
- For MAGIC station discrepancies distinguish recorded positions, current positions and schedule forecasts. Start with `src/magicStation.js`, `public/magicStation.js` and `tests/magicStation.test.js`.

Apply the smallest correction at the faulty layer. Preserve a minimal regression fixture when coverage is missing and verify the feature path that originally failed.
