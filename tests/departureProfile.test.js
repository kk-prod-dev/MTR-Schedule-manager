const assert = require("node:assert/strict");
const test = require("node:test");
const schedule = require("../src/schedule");
const store = require("../src/store");

test("the departure chart bins planned departures at the first stop in display time", (context) => {
  const minute = 60000;
  const hour = 60 * minute;
  const route = {
    id: "route",
    stations: [{ dwellTime: 2 * minute }, { dwellTime: minute }, { dwellTime: 3 * minute }],
    durations: [8 * minute, 10 * minute],
  };
  context.mock.method(store, "getTopology", () => ({ routes: [route, { ...route, id: "hidden", hidden: true }] }));
  context.mock.method(store, "getDepartures", () => ({
    currentTime: Date.UTC(2026, 11, 10, 23, 50),
    departures: [
      { id: route.id, departures: [{ deviation: hour, departures: [30 * minute, 32 * minute] }] },
      { id: "hidden", departures: [{ departures: [30 * minute] }] },
    ],
  }));
  const expected = Array(24).fill(0);
  expected[22] = expected[23] = 1;
  assert.deepEqual(schedule.getDepartureProfile(-hour), [{ routeId: route.id, counts: expected }]);
  expected.fill(0);
  expected[23] = expected[0] = 1;
  assert.deepEqual(schedule.getDepartureProfile(0), [{ routeId: route.id, counts: expected }]);
});
