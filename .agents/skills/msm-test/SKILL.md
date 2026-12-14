---
name: msm-test
description: Verify MTR Schedule Manager changes with the Node test suite, an isolated Electron smoke check or release candidate checks. Use for explicit MSM test and verification requests.
---

- `quick` (default) runs the affected suites with `node --test tests/<name>.test.js` and runs `npm test` for the overall result. For source changes use `node --check` on changed JavaScript files. Include `tests/i18n.test.js` when UI strings change.
- `full` also exercises the affected screen in Electron. Use a temporary Electron `userData` set before `electron/main.js` loads. For standalone Express set a temporary `MTR_DATA_DIR`. Confirm the resolved data location before saves. Never call `store.setTopology()` against repo or user data from a test. Use existing fixtures or a mock connection.
- `release` adds the relevant migration and artifact checks in [release.md](../../../docs/development/release.md). Test migration with a copy of the old profile. Run builds when the verification scope includes them. Report local tests, live server checks and installer checks separately.

For profile regressions use `tests/profileSwitch.test.js`; for stale snapshots and auth use `tests/magicData.test.js` and `tests/magicAuth.test.js`; for replay and midnight forecasts use `tests/magicStation.test.js`. For an Electron check report the interface path exercised and whether the data came from a live source or a fixture.
