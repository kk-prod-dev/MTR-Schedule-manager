const assert = require("node:assert/strict");
const fs = require("node:fs");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const test = require("node:test");
const { openPrefs } = require("../src/prefs");

function copiedProfile(context) {
  const dir = fs.mkdtempSync(join(tmpdir(), "mtr-prefs-migration-"));
  context.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const original = join(dir, "source.json");
  const file = join(dir, "prefs.json");
  const legacy = { serverUrl: "http://a", favorites: [{ id: "7" }],
    overridesV2: [{ routeId: "ab", t0: 123, deltaMs: 456 }], routeOverrides: { ab: 60000 },
    platformOverrides: { "ab:123": "2" } };
  fs.writeFileSync(original, JSON.stringify(legacy));
  fs.copyFileSync(original, file);
  return { file, original, legacy };
}

test("an unowned legacy profile is backed up byte for byte and reopened without applying its rows", context => {
  const { file, original, legacy } = copiedProfile(context);
  const prefs = openPrefs(file).read();
  assert.deepEqual(prefs.unassignedScheduleEdits, [{
    overridesV2: legacy.overridesV2, routeOverrides: legacy.routeOverrides, platformOverrides: legacy.platformOverrides,
  }]);
  assert.equal(prefs.scheduleEditsByProfile, undefined);
  assert.deepEqual(prefs.favorites, legacy.favorites);
  assert.deepEqual(fs.readFileSync(file + ".before-local-schedule"), fs.readFileSync(original));
  assert.deepEqual(openPrefs(file).read(), prefs);
  const reopened = openPrefs(file);
  const browser = { routeOverrides: { cd: 90000 } };
  for (const sequence of [1, 2]) {
    assert.equal(reopened.saveFromWindow({ revision: 0, sequence, prefs: {}, legacyBrowser: browser },
      { revision: 0, server: "http://a" }), true);
  }
  assert.deepEqual(reopened.read().unassignedScheduleEdits, [...prefs.unassignedScheduleEdits, browser]);
});

test("a failed migration keeps the source file byte for byte and can safely be retried", context => {
  const { file, original } = copiedProfile(context);
  const failure = new Error("rename failed");
  const store = openPrefs(file, { ...fs, renameSync() { throw failure; } });
  assert.throws(() => store.read(), failure);
  assert.deepEqual(fs.readFileSync(file), fs.readFileSync(original));
  assert.deepEqual(fs.readFileSync(file + ".before-local-schedule"), fs.readFileSync(original));
  assert.equal(openPrefs(file).read().unassignedScheduleEdits.length, 1);
});

test("A → B → A and restart preserve independent edits and reject delayed writes with matching IDs", context => {
  const { file } = copiedProfile(context);
  const store = openPrefs(file);
  const a = JSON.stringify(["http://a", 0]), b = JSON.stringify(["http://b", 0]);
  const records = { [a]: { routes: { ab: 90000 } }, [b]: { routes: { ab: -30000 } } };
  const save = (revision, sequence, active, prefs) => store.saveFromWindow({ revision, sequence, prefs }, active);
  assert.equal(save(0, 100, { revision: 0, server: "http://a" }, { scheduleEditsByProfile: { [a]: records[a] } }), true);
  assert.equal(save(1, 200, { revision: 1, server: "http://b" }, { scheduleEditsByProfile: records }), true);
  assert.equal(save(0, 300, { revision: 2, server: "http://a" }, { scheduleEditsByProfile: {} }), false);
  assert.equal(save(2, 400, { revision: 2, server: "http://a" }, { serverUrl: "http://b", scheduleEditsByProfile: records }), true);
  assert.equal(save(2, 350, { revision: 2, server: "http://a" }, { scheduleEditsByProfile: {} }), false);
  const restarted = openPrefs(file).read();
  assert.equal(restarted.serverUrl, "http://a");
  assert.deepEqual(restarted.scheduleEditsByProfile, records);
  assert.equal(restarted.unassignedScheduleEdits.length, 1);
});
