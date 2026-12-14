const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");

const legacyKeys = ["overridesV2", "routeOverrides", "platformOverrides"];

function openPrefs(file, io = fs) {
  function write(prefs) {
    io.mkdirSync(path.dirname(file), { recursive: true });
    const temp = `${file}.${randomUUID()}.tmp`;
    try {
      io.writeFileSync(temp, JSON.stringify(prefs, null, 2), { flag: "wx" });
      io.renameSync(temp, file);
    } finally {
      io.rmSync(temp, { force: true });
    }
  }

  function read() {
    let source;
    try { source = io.readFileSync(file, "utf8"); }
    catch (error) { if (error.code === "ENOENT") return {}; throw error; }
    const prefs = JSON.parse(source);
    if (!prefs || typeof prefs !== "object" || Array.isArray(prefs)) throw new Error("Invalid preferences");
    const legacy = Object.fromEntries(legacyKeys.filter(key => Object.hasOwn(prefs, key)).map(key => [key, prefs[key]]));
    if (!Object.keys(legacy).length) return prefs;
    // The global lists never recorded ownership. serverUrl only records the last selected server.
    const backup = `${file}.before-local-schedule`;
    try { io.copyFileSync(file, backup, fs.constants.COPYFILE_EXCL); }
    catch (error) {
      if (error.code !== "EEXIST" || io.readFileSync(backup, "utf8") !== source) throw error;
    }
    prefs.unassignedScheduleEdits = [...(prefs.unassignedScheduleEdits ?? []), legacy];
    for (const key of legacyKeys) delete prefs[key];
    write(prefs);
    return prefs;
  }

  let lastWrite = 0;
  function saveFromWindow(message, profile) {
    const { revision, sequence, prefs, legacyBrowser } = message ?? {};
    if (revision !== profile.revision || !Number.isSafeInteger(sequence) || sequence <= lastWrite ||
      !prefs || typeof prefs !== "object" || Array.isArray(prefs)) return false;
    const current = read();
    const next = { ...current, ...prefs, serverUrl: profile.server };
    for (const key of legacyKeys) delete next[key];
    // Archives belong to the migration and cannot be discarded by an older window.
    next.unassignedScheduleEdits = current.unassignedScheduleEdits ?? [];
    if (legacyBrowser) {
      const archive = Object.fromEntries(legacyKeys.filter(key => Object.hasOwn(legacyBrowser, key))
        .map(key => [key, legacyBrowser[key]]));
      if (Object.keys(archive).length && !next.unassignedScheduleEdits.some(row => JSON.stringify(row) === JSON.stringify(archive))) {
        next.unassignedScheduleEdits.push(archive);
      }
    }
    write(next);
    lastWrite = sequence;
    return true;
  }

  return { read, write, saveFromWindow };
}

module.exports = { openPrefs };
