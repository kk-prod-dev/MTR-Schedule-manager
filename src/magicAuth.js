const { randomBytes } = require("node:crypto");
const { Router, json } = require("express");
const { mountMagicData } = require("./magicData");

const CLIENT_COOKIE = "MTR_MAGIC_CLIENT";
const COOKIE_PATH = "/api/magic";
const SESSION_MS = 24 * 60 * 60 * 1000;

function dashboardOrigin(server, address) {
  const url = new URL(address || server);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("Invalid MAGIC address");
  }
  if (address && (url.pathname !== "/" || url.search || url.hash)) {
    throw new Error("Expected a MAGIC dashboard origin");
  }
  if (!address) url.port = "8088";
  return url.origin;
}

async function request(origin, path, { method = "GET", cookie, token, accept = "application/json", timeout = 3500 } = {}) {
  const headers = { Accept: accept };
  if (cookie) headers.Cookie = cookie;
  if (method === "POST") headers.Origin = origin;
  if (token) headers["Content-Type"] = "application/json";
  return fetch(origin + path, {
    method,
    headers,
    body: token ? JSON.stringify({ token }) : undefined,
    redirect: "error",
    signal: AbortSignal.timeout(timeout),
  });
}

async function identity(origin, cookie) {
  const response = await request(origin, "/api/auth/me", { cookie });
  if (cookie && response.status === 401) {
    await response.body?.cancel();
    return { available: true, linked: false };
  }
  const body = await response.json();
  if (response.status === 401 && body?.error === "Not authenticated") {
    return { available: true, linked: false };
  }
  if (response.ok && body?.ok === true && typeof body.username === "string") {
    return { available: true, linked: true, username: body.username, canEdit: body.canEdit === true };
  }
  throw new Error("Unexpected MAGIC response");
}

function createMagicAuthRouter(getMtrServer, options = {}) {
  const router = Router();
  const sessions = new Map();
  const { getProfile, getTopology } = options;
  const profileChanged = ({ server, profile }) => {
    const current = getProfile?.();
    return server !== getMtrServer() || profile?.revision !== current?.revision ||
      profile?.dimension !== current?.dimension;
  };

  router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    const host = req.get("host") || "";
    const origin = req.get("origin");
    const fetchSite = req.get("sec-fetch-site");
    if (!/^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/i.test(host)
      || !["127.0.0.1", "::ffff:127.0.0.1", "::1"].includes(req.socket.remoteAddress)
      || (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none")
      || (req.method !== "GET" && origin !== `${req.protocol}://${host}`)) {
      return res.status(403).json({ error: "forbidden" });
    }

    next();
  });

  router.use(json({ limit: "4kb" }));
  router.use((error, _req, res, _next) => {
    // The JSON parser's error message can include part of the one-time code payload.
    res.status(error.status === 413 ? 413 : 400).json({ error: "invalidCode" });
  });
  router.use((req, res, next) => {
    const server = getMtrServer();
    const input = req.method === "GET" ? req.query : req.body;
    if ((req.method !== "GET" || req.path !== "/session" || input?.server !== undefined) && input?.server !== server) {
      return res.status(409).json({ error: "serverChanged" });
    }

    let dashboard;
    try {
      const address = input?.address ?? "";
      if (typeof address !== "string" || address.length > 512) throw new Error();
      dashboard = dashboardOrigin(server, address.trim());
    } catch {
      return res.status(400).json({ error: "invalidAddress" });
    }

    for (const [key, session] of sessions) {
      if (session.expiresAt <= Date.now()) sessions.delete(key);
    }
    const client = /(?:^|;\s*)MTR_MAGIC_CLIENT=([a-f0-9]{64})(?=;|$)/.exec(req.get("cookie") || "")?.[1];
    res.locals.magic = {
      server, dashboard, client, key: JSON.stringify([client, server, dashboard]),
      profile: getProfile?.(),
    };
    next();
  });

  router.get("/session", async (req, res) => {
    const { server, dashboard, key } = res.locals.magic;
    const session = sessions.get(key);
    try {
      const status = await identity(dashboard, session?.cookie);
      if (profileChanged(res.locals.magic)) return res.status(409).json({ error: "serverChanged" });
      if (!status.linked && sessions.get(key) === session) sessions.delete(key);
      res.json({ server, dashboard, ...status });
    } catch {
      if (profileChanged(res.locals.magic)) return res.status(409).json({ error: "serverChanged" });
      res.json({ server, dashboard, available: false, linked: Boolean(sessions.get(key)) });
    }
  });

  router.post("/session", async (req, res) => {
    const { server, dashboard, client, key } = res.locals.magic;
    const { code } = req.body ?? {};
    if (typeof code !== "string" || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: "invalidCode" });
    }
    if (sessions.has(key)) return res.status(409).json({ error: "alreadyLinked" });

    let cookie;
    try {
      // Check the configured dashboard before sending the one-time code.
      await identity(dashboard);
      if (profileChanged(res.locals.magic)) return res.status(409).json({ error: "serverChanged" });

      const response = await request(dashboard, "/api/editor/login", { method: "POST", token: code });
      if (response.status === 401) return res.status(401).json({ error: "rejectedCode" });
      const body = await response.json();
      cookie = /(?:^|,\s*)(MAGIC_SESSION=[a-zA-Z0-9_-]+)(?=;|,|$)/.exec(
        response.headers.get("set-cookie") || ""
      )?.[1];
      if (!response.ok || body?.ok !== true || !cookie) throw new Error("MAGIC login failed");

      const status = await identity(dashboard, cookie);
      if (!status.linked) throw new Error("No MAGIC session");
      if (profileChanged(res.locals.magic)) {
        await request(dashboard, "/api/auth/logout", { method: "POST", cookie }).catch(() => {});
        return res.status(409).json({ error: "serverChanged" });
      }

      const clientId = client || randomBytes(32).toString("hex");
      const sessionKey = JSON.stringify([clientId, server, dashboard]);
      if (sessions.has(sessionKey)) {
        await request(dashboard, "/api/auth/logout", { method: "POST", cookie }).catch(() => {});
        return res.status(409).json({ error: "alreadyLinked" });
      }
      sessions.set(sessionKey, { cookie, expiresAt: Date.now() + SESSION_MS });
      res.cookie(CLIENT_COOKIE, clientId, { httpOnly: true, sameSite: "strict", path: COOKIE_PATH });
      res.json({ server, dashboard, ...status });
    } catch {
      if (cookie) await request(dashboard, "/api/auth/logout", { method: "POST", cookie }).catch(() => {});
      if (profileChanged(res.locals.magic)) return res.status(409).json({ error: "serverChanged" });
      res.status(502).json({ error: "unavailable" });
    }
  });

  router.delete("/session", async (req, res) => {
    const { server, dashboard, key } = res.locals.magic;
    const session = sessions.get(key);
    sessions.delete(key);
    let revoked = true;
    if (session) {
      try {
        const response = await request(dashboard, "/api/auth/logout", { method: "POST", cookie: session.cookie });
        revoked = response.ok || response.status === 401;
      } catch {
        revoked = false;
      }
    }
    if (profileChanged(res.locals.magic)) return res.status(409).json({ error: "serverChanged" });
    res.json({ server, dashboard, available: revoked, linked: false, revoked });
  });

  if (getProfile && getTopology) {
    const recordingProfile = options.getRecordingAddress && (() => {
      try {
        const server = getMtrServer();
        const { dimension, revision } = getProfile();
        return { server, revision, dashboard: dashboardOrigin(server, options.getRecordingAddress(server)),
          dimension: getTopology()?.dimensions?.[dimension] || ["minecraft/overworld", "minecraft/the_nether", "minecraft/the_end"][dimension] || String(dimension) };
      } catch {
        return null;
      }
    });
    mountMagicData(router, request, { ...options, recordingProfile });
  }

  return router;
}

module.exports = { createMagicAuthRouter };
