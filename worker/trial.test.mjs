// Tests for /api/trial against a stand-in for Keygen. Run: node --test worker/
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import worker from "./index.js";

const ENV = { KEYGEN_ACCOUNT: "acct", KEYGEN_TRIAL_POLICY: "pol-trial", KEYGEN_TOKEN: "prod-token", ASSETS: { fetch: () => new Response("asset") } };
const FP = "a".repeat(64);
const FP2 = "b".repeat(64);

// A small Keygen: licences with metadata, machines with fingerprints unique per policy.
let kg;
function fakeKeygen() {
  const s = { licences: [], machines: [], calls: [], failCreate: false, racer: null };
  globalThis.fetch = async (url, init = {}) => {
    const u = new URL(url);
    const path = u.pathname.replace("/v1/accounts/acct", "");
    const method = init.method || "GET";
    s.calls.push(method + " " + path + u.search);
    assert.equal(init.headers.Authorization, "Bearer prod-token");
    const body = init.body ? JSON.parse(init.body) : null;
    const ok = (status, data) => new Response(JSON.stringify(data), { status });
    if (method === "GET" && path === "/licenses") {
      const fp = u.searchParams.get("metadata[fingerprint]");
      return ok(200, { data: s.licences.filter((l) => l.policy === u.searchParams.get("policy") && l.attributes.metadata.fingerprint === fp) });
    }
    if (method === "GET" && path.startsWith("/licenses/")) {
      const l = s.licences.find((x) => x.id === path.split("/")[2]);
      return l ? ok(200, { data: l }) : ok(404, { errors: [{ code: "NOT_FOUND" }] });
    }
    if (method === "GET" && path === "/machines") {
      const fp = u.searchParams.get("fingerprint");
      return ok(200, { data: s.machines.filter((m) => m.policy === u.searchParams.get("policy") && m.attributes.fingerprint === fp) });
    }
    if (method === "POST" && path === "/licenses") {
      if (s.failCreate) return ok(422, { errors: [{ code: "VALIDATION_ERROR", title: "bad" }] });
      const id = "lic-" + (s.licences.length + 1);
      const l = { id, type: "licenses", policy: body.data.relationships.policy.data.id,
        attributes: { key: "KEY-" + id, expiry: "2026-12-27T00:00:00Z", metadata: body.data.attributes.metadata, name: body.data.attributes.name } };
      s.licences.push(l);
      return ok(201, { data: l });
    }
    if (method === "POST" && path === "/machines") {
      if (s.racer) { s.racer(); s.racer = null; }
      const lid = body.data.relationships.license.data.id;
      const policy = s.licences.find((l) => l.id === lid).policy;
      const fp = body.data.attributes.fingerprint;
      if (s.machines.some((m) => m.policy === policy && m.attributes.fingerprint === fp)) {
        return ok(422, { errors: [{ code: "FINGERPRINT_TAKEN", title: "Unprocessable resource" }] });
      }
      const m = { id: "m-" + (s.machines.length + 1), policy, attributes: { fingerprint: fp, name: body.data.attributes.name },
        relationships: { license: { data: { type: "licenses", id: lid } } } };
      s.machines.push(m);
      return ok(201, { data: m });
    }
    if (method === "DELETE" && path.startsWith("/licenses/")) {
      s.licences = s.licences.filter((l) => l.id !== path.split("/")[2]);
      return new Response(null, { status: 204 });
    }
    return ok(404, {});
  };
  return s;
}

const post = (body, env = ENV, headers = {}) =>
  worker.fetch(new Request("https://3suns.app/api/trial", { method: "POST", body: JSON.stringify(body), headers }), env);

beforeEach(() => { kg = fakeKeygen(); });

test("a new computer gets a trial tied to it", async () => {
  const r = await post({ fingerprint: FP, name: "Studio Mac", platform: "macOS 15.1", version: "0.7.0" });
  assert.equal(r.status, 201);
  const j = await r.json();
  assert.deepEqual(j, { key: "KEY-lic-1", expiry: "2026-12-27T00:00:00Z", days: 14, created: true });
  assert.equal(kg.licences[0].attributes.metadata.kind, "trial");
  assert.equal(kg.licences[0].attributes.metadata.fingerprint, FP);
  assert.equal(kg.machines[0].attributes.fingerprint, FP);
  assert.equal(kg.machines[0].attributes.name, "Studio Mac");
});

test("the same computer asking again gets the same key and end date, not a new trial", async () => {
  await post({ fingerprint: FP });
  const r = await post({ fingerprint: FP.toUpperCase() });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { key: "KEY-lic-1", expiry: "2026-12-27T00:00:00Z", days: 14, created: false });
  assert.equal(kg.licences.length, 1);
});

test("another computer gets its own trial", async () => {
  await post({ fingerprint: FP });
  const r = await post({ fingerprint: FP2 });
  assert.equal((await r.json()).key, "KEY-lic-2");
});

test("a trial whose note was lost is still found through its computer", async () => {
  await post({ fingerprint: FP });
  kg.licences[0].attributes.metadata = {};
  const r = await post({ fingerprint: FP });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).key, "KEY-lic-1");
  assert.equal(kg.licences.length, 1);
});

test("two requests at once: the loser removes its licence and returns the winner's", async () => {
  kg.racer = () => {
    kg.licences.push({ id: "lic-w", policy: "pol-trial", attributes: { key: "KEY-w", expiry: "2026-12-26T00:00:00Z", metadata: { kind: "trial", fingerprint: FP } } });
    kg.machines.push({ id: "m-w", policy: "pol-trial", attributes: { fingerprint: FP }, relationships: { license: { data: { id: "lic-w" } } } });
  };
  const r = await post({ fingerprint: FP });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).key, "KEY-w");
  assert.deepEqual(kg.licences.map((l) => l.id), ["lic-w"]);
});

test("bad input is refused before Keygen is asked", async () => {
  for (const body of [{}, { fingerprint: "abc" }, { fingerprint: "z".repeat(64) }]) {
    const r = await post(body);
    assert.equal(r.status, 400);
  }
  const r = await worker.fetch(new Request("https://3suns.app/api/trial"), ENV);
  assert.equal(r.status, 405);
  assert.equal(kg.calls.length, 0);
});

test("without settings the endpoint says trials are not open", async () => {
  const r = await post({ fingerprint: FP }, { ASSETS: ENV.ASSETS });
  assert.equal(r.status, 503);
  assert.equal(kg.calls.length, 0);
});

test("a Keygen failure is a 502 with a plain message", async () => {
  kg.failCreate = true;
  const r = await post({ fingerprint: FP });
  assert.equal(r.status, 502);
  assert.match((await r.json()).error, /could not start the trial/);
});

test("the rate limit applies to new trials only", async () => {
  let n = 0;
  const env = { ...ENV, TRIAL_LIMIT: { limit: async () => ({ success: ++n <= 1 }) } };
  assert.equal((await post({ fingerprint: FP }, env)).status, 201);
  assert.equal((await post({ fingerprint: FP }, env)).status, 200); // a repeat is not counted
  assert.equal((await post({ fingerprint: FP2 }, env)).status, 429);
});

test("other /api addresses are 404 and pages still come from the assets", async () => {
  assert.equal((await worker.fetch(new Request("https://3suns.app/api/nope"), ENV)).status, 404);
  assert.equal(await (await worker.fetch(new Request("https://3suns.app/download"), ENV)).text(), "asset");
});
