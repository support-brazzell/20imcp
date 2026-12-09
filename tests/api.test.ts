import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { APIClient } from "../src/api.js";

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
