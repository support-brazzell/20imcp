import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { APIClient, getRateLimitDetails, RateLimitError } from "../src/api.js";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("sends authenticated requests to 20i", async () => {
  globalThis.fetch = async (input, init) => {
    assert.equal(String(input), "https://api.20i.com/reseller/*/accountBalance");
    assert.deepEqual(init?.headers, { Authorization: "Bearer dGVzdC1rZXk=" });
    assert.equal(init?.redirect, "error");
    return Response.json({ balance: "10" });
  };

  const client = new APIClient("test-key");
  assert.deepEqual(await client.get("/reseller/*/accountBalance"), { balance: "10" });
});

test("reports unsuccessful API responses without exposing the response body", async () => {
  globalThis.fetch = async () => new Response("sensitive detail", { status: 403 });

  const client = new APIClient("test-key");
  await assert.rejects(client.get("/reseller/*"), { message: "20i API request failed with HTTP 403" });
});

test("rejects paths that could send credentials to another origin", async () => {
  const client = new APIClient("test-key");
  await assert.rejects(client.get("//example.com"), /single slash/);
  await assert.rejects(client.get("/\\example.com"), /20i API/);
});

test("extracts numeric retry and allowlisted rate-limit headers without exposing other headers", () => {
  const details = getRateLimitDetails(new Headers({
    "Retry-After": "30",
    "RateLimit-Limit": "100",
    "RateLimit-Remaining": "0",
    "RateLimit-Reset": "60",
    "X-RateLimit-Reset": "1797600000",
    "X-Rate-Limit-Remaining": "0",
    "Set-Cookie": "private-cookie",
    "Authorization": "private-key",
  }), 0);
  assert.deepEqual(details, {
    status: 429,
    headers: {
      "retry-after": "30",
      "ratelimit-limit": "100",
      "ratelimit-remaining": "0",
      "ratelimit-reset": "60",
      "x-ratelimit-reset": "1797600000",
      "x-rate-limit-remaining": "0",
    },
    retryAfterSeconds: 30,
  });
});

test("supports all HTTP-date forms for Retry-After and rounds up remaining time", () => {
  const now = Date.UTC(1994, 10, 6, 8, 49, 30, 500);
  for (const value of [
    "Sun, 06 Nov 1994 08:49:37 GMT",
    "Sunday, 06-Nov-94 08:49:37 GMT",
    "Sun Nov  6 08:49:37 1994",
  ]) {
    const details = getRateLimitDetails(new Headers({ "Retry-After": value }), now);
    assert.equal(details.headers["retry-after"], value);
    assert.equal(details.retryAfterSeconds, 7);
  }
  assert.equal(
    getRateLimitDetails(new Headers({ "Retry-After": "Sun, 06 Nov 1994 08:49:37 GMT" }), now + 20_000).retryAfterSeconds,
    0,
  );
  const skewedClock = getRateLimitDetails(new Headers({
    "Date": "Sun, 06 Nov 1994 08:49:30 GMT",
    "Retry-After": "Sun, 06 Nov 1994 08:49:37 GMT",
  }), Date.UTC(2026, 0, 1));
  assert.equal(skewedClock.retryAfterSeconds, 7);
  assert.equal(skewedClock.headers.date, undefined);
});

test("ignores invalid and unsafe header values and makes missing retry timing explicit", async () => {
  const secret = "response-private-secret";
  globalThis.fetch = async () => new Response(secret, {
    status: 429,
    headers: {
      "Retry-After": secret,
      "RateLimit-Reset": secret,
      "X-RateLimit-Remaining": "1, private",
      "Set-Cookie": secret,
    },
  });
  await assert.rejects(new APIClient("api-private-secret").get("/reseller/*"), (error: unknown) => {
    assert.ok(error instanceof RateLimitError);
    assert.deepEqual(error.details, { status: 429, headers: {}, retryAfterSeconds: null });
    assert.match(error.message, /No valid Retry-After header/);
    assert.match(error.message, /No automatic retry/);
    assert.doesNotMatch(error.message, /private-secret/);
    return true;
  });
});

test("rejects malformed calendar dates and out-of-range retry values", () => {
  for (const value of [
    "Tue, 31 Feb 2026 00:00:00 GMT",
    "Sun, 06 Nov 1994 08:49:37 UTC",
    "-1",
    "1.5",
    "99999999999999999",
  ]) {
    const details = getRateLimitDetails(new Headers({ "Retry-After": value }));
    assert.equal(details.retryAfterSeconds, null, value);
    assert.equal(details.headers["retry-after"], undefined, value);
  }
});

test("does not automatically retry a rate-limited write", async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return new Response("private response", { status: 429, headers: { "Retry-After": "12" } });
  };
  await assert.rejects(new APIClient("test-key").post("/reseller/*", { action: true }), RateLimitError);
  assert.equal(calls, 1);
});

test("successful responses retain their original shape even when rate-limit headers are present", async () => {
  globalThis.fetch = async () => Response.json({ result: "ok" }, { headers: { "RateLimit-Remaining": "9" } });
  assert.deepEqual(await new APIClient("test-key").get("/reseller/*"), { result: "ok" });
});
