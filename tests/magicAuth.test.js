const assert = require("node:assert/strict");
const { once } = require("node:events");
const test = require("node:test");
const express = require("express");
const { createMagicAuthRouter } = require("../src/magicAuth");

async function listen(app, context) {
  const listener = app.listen(0, "127.0.0.1");
  await once(listener, "listening");
  context.after(() => new Promise(resolve => listener.close(resolve)));
  return "http://127.0.0.1:" + listener.address().port;
}

test("MAGIC code exchange stays scoped to the browser and selected server", async context => {
  const magic = express();
  magic.use(express.json());
  const active = new Map();
  const codes = new Map([["031415", true], ["092653", false]]);
  magic.get("/api/auth/me", (req, res) => {
    const cookie = req.get("cookie");
    if (!active.has(cookie)) return res.status(401).json({ error: "Not authenticated" });
    res.json({ ok: true, username: "Dispatcher", canEdit: active.get(cookie) });
  });
  magic.post("/api/editor/login", (req, res) => {
    assert.equal(req.get("origin"), dashboard);
    const { token } = req.body;
    if (!codes.has(token)) return res.status(401).json({ error: "Invalid or expired code" });
    active.set("MAGIC_SESSION=session-" + codes.size, codes.get(token));
    res.set("Set-Cookie", "MAGIC_SESSION=session-" + codes.size + "; HttpOnly; SameSite=Strict; Path=/");
    codes.delete(token);
    res.json({ ok: true });
  });
  magic.post("/api/auth/logout", (req, res) => {
    assert.equal(req.get("origin"), dashboard);
    active.delete(req.get("cookie"));
    res.json({ ok: true });
  });
  const dashboard = await listen(magic, context);

  const app = express();
  const firstServer = "http://127.0.0.1:8888";
  let server = firstServer;
  app.use("/api/magic", createMagicAuthRouter(() => server));
  const origin = await listen(app, context);

  const endpoint = origin + "/api/magic/session";
  async function send({ method = "GET", cookie, code, target = server, address = dashboard, from = origin } = {}) {
    const headers = cookie ? { Cookie: cookie } : {};
    if (method === "GET") return fetch(endpoint + "?" + new URLSearchParams({ address }), { headers });
    return fetch(endpoint, {
      method,
      headers: { ...headers, Origin: from, "Content-Type": "application/json" },
      body: JSON.stringify({ server: target, address, code }),
    });
  }

  assert.deepEqual(await (await send()).json(), { server, dashboard, available: true, linked: false });
  const crossSite = await send({ method: "POST", code: "031415", from: "https://example.test" });
  assert.equal(crossSite.status, 403);
  const malformed = await fetch(endpoint, { method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" }, body: '{"code":"031415"' });
  assert.equal(malformed.status, 400);
  assert.deepEqual(await malformed.json(), { error: "invalidCode" });
  const wrong = await send({ method: "POST", code: "000000" });
  assert.equal(wrong.status, 401);
  assert.deepEqual(await wrong.json(), { error: "rejectedCode" });

  const login = await send({ method: "POST", code: "031415" });
  assert.equal(login.status, 200);
  const localCookie = login.headers.get("set-cookie");
  assert.match(localCookie, /^MTR_MAGIC_CLIENT=/);
  assert.match(localCookie, /HttpOnly; SameSite=Strict/);
  assert.deepEqual(await login.json(), {
    server, dashboard, available: true, linked: true, username: "Dispatcher", canEdit: true,
  });
  const cookie = localCookie.split(";")[0];
  assert.equal((await (await send({ cookie })).json()).linked, true);
  for (const action of ["dispatch", "hold", "recall"]) {
    const response = await fetch(`${origin}/api/magic/trains/a/${action}`, {
      method: "POST",
      headers: { Cookie: cookie, Origin: origin, "Content-Type": "application/json" },
      body: JSON.stringify({ server, address: dashboard }),
    });
    assert.equal(response.status, 404);
  }
  assert.equal((await (await send()).json()).linked, false);
  assert.equal((await send({ method: "POST", code: "031415" })).status, 401);

  server = "http://127.0.0.1:8889";
  assert.equal((await (await send({ cookie })).json()).linked, false);
  assert.equal((await send({ method: "POST", cookie, target: firstServer, code: "092653" })).status, 409);
  const nextLogin = await send({ method: "POST", cookie, code: "092653" });
  assert.equal((await nextLogin.json()).canEdit, false);
  active.delete("MAGIC_SESSION=session-1");
  assert.equal((await (await send({ cookie })).json()).linked, false);

  server = firstServer;
  assert.equal((await (await send({ cookie })).json()).linked, true);
  const logout = await send({ method: "DELETE", cookie });
  assert.equal((await logout.json()).revoked, true);
  assert.equal(active.size, 0);
  assert.equal((await (await send({ cookie })).json()).linked, false);

  const ordinaryMtr = express();
  ordinaryMtr.get("/api/auth/me", (req, res) => res.status(404).send("Not found"));
  const ordinaryAddress = await listen(ordinaryMtr, context);
  assert.equal((await (await send({ address: ordinaryAddress })).json()).available, false);
});
