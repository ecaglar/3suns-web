// POST /api/trial: one 14-day trial per computer, with no form to fill in.
//
// The app sends this computer's fingerprint (sha256 of the system's hardware id and "3suns", so it means nothing
// outside 3suns), the computer's name and its operating system. The answer is a licence key that the app then
// activates like any other key. The first request makes the trial; every later request from the same computer gets
// the same key back, with its original end date, so downloading or installing 3suns again gives no new trial.
//
// Keygen keeps the record, nothing is stored here. Trial licences belong to their own policy (14 days from creation,
// one computer, strict, machine uniqueness UNIQUE_PER_POLICY, so a fingerprint can hold only one trial ever) and
// carry the fingerprint in their metadata. A licence key bought or given later is simply entered in the app and takes
// over from the trial at any time; it belongs to another policy, so the trial does not get in its way.
//
// Settings:
//   KEYGEN_ACCOUNT        the Keygen account id (vars in wrangler.jsonc)
//   KEYGEN_TRIAL_POLICY   the id of the trial policy (vars in wrangler.jsonc)
//   KEYGEN_TOKEN          a Keygen product token for 3suns (secret: Cloudflare dashboard > Workers & Pages >
//                         3suns-web > Settings > Variables and Secrets)
// Without them the endpoint answers 503 and the app offers only Buy and Enter a key.
// Optional: a rate limiting binding named TRIAL_LIMIT (see README) caps new trials per IP address.

const KEYGEN = "https://api.keygen.sh/v1/accounts/";
const TRIAL_DAYS = 14;

export async function trial(request, env) {
  if (request.method !== "POST") return answer(405, { error: "Use POST." });
  if (!env.KEYGEN_ACCOUNT || !env.KEYGEN_TRIAL_POLICY || !env.KEYGEN_TOKEN) {
    return answer(503, { error: "Trials are not open yet." });
  }
  let body;
  try {
    const text = await request.text();
    if (text.length > 4096) return answer(413, { error: "Request too large." });
    body = JSON.parse(text || "{}");
  } catch {
    return answer(400, { error: "Send JSON." });
  }
  const fp = String(body.fingerprint || "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(fp)) return answer(400, { error: "Missing or malformed computer id." });
  const name = clean(body.name, 100) || "Computer";
  const platform = clean(body.platform, 60);
  const version = clean(body.version, 20);

  const kg = keygen(env);
  try {
    const found = await findTrial(kg, env, fp);
    if (found) return answer(200, shape(found, false));

    // A new trial costs a Keygen licence, so new ones (not repeats) are rate limited per IP address when the
    // binding is there.
    if (env.TRIAL_LIMIT) {
      const ip = request.headers.get("cf-connecting-ip") || "unknown";
      const { success } = await env.TRIAL_LIMIT.limit({ key: "trial:" + ip });
      if (!success) return answer(429, { error: "Too many new trials from this network. Try again in a minute." });
    }

    const made = await kg("POST", "/licenses", {
      data: {
        type: "licenses",
        attributes: {
          name: "Trial" + (platform ? " · " + platform : ""),
          metadata: { kind: "trial", fingerprint: fp, termDays: TRIAL_DAYS, platform, version },
        },
        relationships: { policy: { data: { type: "policies", id: env.KEYGEN_TRIAL_POLICY } } },
      },
    });
    if (made.status !== 201 && made.status !== 200) return failed(made);
    const lic = made.json.data;

    // Tie it to this computer at once, so the key cannot be used on another one first.
    const machine = await kg("POST", "/machines", {
      data: {
        type: "machines",
        attributes: { fingerprint: fp, name, platform: platform || null },
        relationships: { license: { data: { type: "licenses", id: lic.id } } },
      },
    });
    if (machine.status === 201 || machine.status === 200) return answer(201, shape(lic, true));

    // Not tied: remove the new licence again, so no stray trial is left behind.
    await kg("DELETE", "/licenses/" + lic.id);
    if (errorCode(machine.json) === "FINGERPRINT_TAKEN") {
      // Two requests at once, or a trial whose licence lost its note: the machine record knows the trial.
      const again = await findTrial(kg, env, fp);
      if (again) return answer(200, shape(again, false));
      return answer(409, { error: "This computer has already had a trial." });
    }
    return failed(machine);
  } catch (e) {
    return answer(502, { error: "The licence server could not be reached. Try again in a moment." });
  }
}

// The trial of this computer: by the fingerprint noted on the licence, else by the computer the trial is tied to.
async function findTrial(kg, env, fp) {
  const policy = encodeURIComponent(env.KEYGEN_TRIAL_POLICY);
  const byNote = await kg("GET", `/licenses?policy=${policy}&metadata[fingerprint]=${fp}&limit=1`);
  if (byNote.status === 200 && byNote.json.data && byNote.json.data.length) return byNote.json.data[0];
  const byMachine = await kg("GET", `/machines?policy=${policy}&fingerprint=${fp}&limit=1`);
  const m = byMachine.status === 200 && byMachine.json.data && byMachine.json.data[0];
  const id = m && m.relationships && m.relationships.license && m.relationships.license.data && m.relationships.license.data.id;
  if (!id) return null;
  const lic = await kg("GET", "/licenses/" + encodeURIComponent(id));
  return lic.status === 200 ? lic.json.data : null;
}

function keygen(env) {
  const base = KEYGEN + encodeURIComponent(env.KEYGEN_ACCOUNT);
  return async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        Authorization: "Bearer " + env.KEYGEN_TOKEN,
        Accept: "application/vnd.api+json",
        "Content-Type": "application/vnd.api+json",
        "User-Agent": "3suns-web/trial",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    let json = {};
    try {
      json = await res.json();
    } catch {
      json = {};
    }
    return { status: res.status, json };
  };
}

function shape(lic, created) {
  const a = lic.attributes || {};
  return { key: a.key, expiry: a.expiry || null, days: TRIAL_DAYS, created };
}

function failed(res) {
  const e = (res.json.errors || [])[0] || {};
  console.log("keygen", res.status, e.code || "", e.title || "", e.detail || "");
  return answer(502, { error: "The licence server could not start the trial. Try again in a moment." });
}

function errorCode(json) {
  const e = ((json && json.errors) || [])[0];
  return e ? e.code : null;
}

function clean(v, max) {
  return String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

function answer(status, data) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
