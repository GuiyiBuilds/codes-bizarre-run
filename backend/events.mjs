import { takeLimit } from "./contact.mjs";

const NAME = /^(?=.{1,64}$)[a-z0-9_]+$/;
const HEX16 = /^[0-9a-f]{16}$/;
const SERVER_ONLY = new Set([
  "purchase",
  "refund",
  "paid_task",
  "checkout_started",
  "checkout_completed",
  "checkout_expired",
  "checkout_error",
  "payment_failed",
]);
const SESSION_IDENTIFIERS = new Set([
  "sid",
  "attempt_id",
  "ref",
  "sfr",
  "order_id",
  "checkout_id",
  "checkout_reference",
  "session_id",
  "payment_intent",
]);

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...extra },
  });
}

function validProps(value, aggregate) {
  if (value === undefined) return {};
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const entries = Object.entries(value);
  if (entries.length > 12) return null;
  const props = {};
  for (const [key, item] of entries) {
    if (!/^[a-z0-9_]{1,40}$/.test(key)) return null;
    if (aggregate && SESSION_IDENTIFIERS.has(key)) continue;
    if (item === null || typeof item === "boolean") {
      props[key] = item;
    } else if (typeof item === "number" && Number.isFinite(item)) {
      props[key] = item;
    } else if (typeof item === "string" && item.length <= 200) {
      props[key] = item;
    } else {
      return null;
    }
  }
  return props;
}

function validRow(value, aggregate) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const name = value.name;
  const path = value.path ?? "/";
  if (typeof name !== "string" || !NAME.test(name) || SERVER_ONLY.has(name)) return null;
  if (typeof path !== "string" || !path.startsWith("/") || path.length > 200 || /[?#]/.test(path)) return null;
  const props = validProps(value.props, aggregate);
  if (!props) return null;
  const sid = aggregate || typeof value.sid !== "string" || !HEX16.test(value.sid) ? "" : value.sid;
  return { name, path, props, sid };
}

async function visitorKey(request) {
  // QA supplies its own visitor identifier so independent checks do not share
  // the runner's IP bucket. Only a digest is used as the rate-limit key.
  const source = request.headers.get("x-shipsite-qa-visit")?.trim()
    || request.headers.get("cf-connecting-ip")?.trim()
    || "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(source));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** First-party event intake, mounted before the static-asset handler. */
export async function handleEvents(request, env) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { Allow: "POST, OPTIONS" } });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, { Allow: "POST, OPTIONS" });
  if (!env?.DB?.prepare || !env?.DB?.batch) return json({ error: "events_not_configured" }, 503);

  const subject = await visitorKey(request);
  const retryAfter = await takeLimit(env.DB, "events-source", subject, 60, 120, Date.now());
  if (retryAfter) return json({ error: "rate_limited" }, 429, { "Retry-After": String(retryAfter) });

  const length = Number(request.headers.get("content-length") || 0);
  if (length > 32768) return json({ error: "bad_request" }, 400);
  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }

  const batch = payload && typeof payload === "object" && "batch" in payload ? payload.batch : null;
  const input = batch === null ? [payload] : batch;
  if (!Array.isArray(input) || input.length < 1 || input.length > 25) return json({ error: "bad_request" }, 400);
  const aggregate = env.SHIPSITE_MEASUREMENT_MODE !== "session";
  const rows = input.map((row) => validRow(row, aggregate));
  if (rows.some((row) => row === null)) return json({ error: "bad_request" }, 400);

  // IDs and timestamps are server-authored. In particular, a browser cannot
  // choose an occurred_at value or retain a session identifier in aggregate mode.
  const now = Date.now();
  const statements = rows.map((row, index) => {
    const id = `evt_${[...crypto.getRandomValues(new Uint8Array(8))].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
    return env.DB.prepare(
      "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)",
    ).bind(id, row.name, row.path, JSON.stringify(row.props), new Date(now + index).toISOString(), row.sid);
  });
  const stored = await env.DB.batch(statements);
  return json({ received: rows.length, stored: stored.length });
}
