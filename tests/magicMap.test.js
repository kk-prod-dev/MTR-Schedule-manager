const assert = require("node:assert/strict");
const { once } = require("node:events");
const test = require("node:test");
const express = require("express");
const { createMagicAuthRouter } = require("../src/magicAuth");
async function listen(app, context) {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  context.after(() => new Promise(resolve => {
    server.close(resolve);
    server.closeAllConnections();
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

test("the viewer uses the selected MAGIC server and current dimension", async context => {
  const worlds = ["minecraft/overworld", "minecraft/the_nether"];
  let dimension = 0, mode = "map";
  let release, entered;
  const held = new Promise(resolve => { release = resolve; });
  const started = new Promise(resolve => { entered = resolve; });
  const magic = express();
  magic.get("/", async (req, res) => {
    assert.equal(req.get("cookie"), undefined);
    assert.equal(req.get("accept"), "text/html");
    if (mode === "slow") {
      entered();
      await held;
    }
    else assert.equal(req.query.dimension, worlds[dimension]);
    if (mode === "redirect") return res.redirect("/other");
    if (mode === "blocked") res.set("Content-Security-Policy", "frame-ancestors 'self'");
    const title = mode === "unrelated" ? "Other map" : "MAGIC Railway Map";
    return res.type("html").send(`<!doctype html><title>${title}</title>`);
  });
  const dashboard = await listen(magic, context);
  const app = express();
  const server = "http://127.0.0.1:8888";
  app.use("/api/magic", createMagicAuthRouter(() => server, {
    getProfile: () => ({ revision: 1, dimension }),
    getTopology: () => ({ dimensions: worlds }),
  }));
  const origin = await listen(app, context);
  const get = path => fetch(`${origin}/api/magic/map/${path}?` + new URLSearchParams({
    server, address: dashboard,
  }), { headers: { Cookie: "MTR_MAGIC_CLIENT=" + "a".repeat(64) } });

  const viewerUrl = world => dashboard + "/?" + new URLSearchParams({ dimension: world });
  assert.deepEqual(await (await get("viewer")).json(), { url: viewerUrl(worlds[0]), framed: true });
  mode = "blocked";
  dimension = 1;
  assert.deepEqual(await (await get("viewer")).json(), { url: viewerUrl(worlds[1]), framed: false });
  mode = "unrelated";
  assert.equal((await get("viewer")).status, 404);
  mode = "redirect";
  assert.equal((await get("viewer")).status, 502);
  assert.equal((await get("lines")).status, 404);
  mode = "slow";
  const oldViewer = get("viewer");
  await started;
  dimension = 0;
  release();
  assert.equal((await oldViewer).status, 409);
  mode = "map";
  assert.deepEqual(await (await get("viewer")).json(), { url: viewerUrl(worlds[0]), framed: true });
});
