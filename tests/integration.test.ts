import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { getConfig } from "../src/config.js";
import { createServer } from "../src/server.js";

async function listTools(readOnlySetting: string | undefined) {
  const previousApiKey = process.env.TWENTYI_API_KEY;
  const previousReadOnly = process.env.TWENTYI_READ_ONLY;
  process.env.TWENTYI_API_KEY = "test-key";
  if (readOnlySetting === undefined) delete process.env.TWENTYI_READ_ONLY;
  else process.env.TWENTYI_READ_ONLY = readOnlySetting;

  const config = getConfig();
  const server = createServer(new APIClient(config.apiKey), config.readOnly);
  const client = new Client({ name: "integration-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    return (await client.listTools()).tools;
  } finally {
    await client.close();
    await server.close();
    if (previousApiKey === undefined) delete process.env.TWENTYI_API_KEY;
    else process.env.TWENTYI_API_KEY = previousApiKey;
    if (previousReadOnly === undefined) delete process.env.TWENTYI_READ_ONLY;
    else process.env.TWENTYI_READ_ONLY = previousReadOnly;
  }
}

test("full registry excludes every write by default and exposes writes only when opted in", async () => {
  const defaultTools = await listTools(undefined);
  const optedInTools = await listTools("false");
  const optedInNames = new Set(optedInTools.map(({ name }) => name));
  const writeTools = optedInTools.filter((tool) => tool.annotations?.readOnlyHint !== true);

  assert.ok(writeTools.length > 0);
  for (const tool of writeTools) {
    assert.equal(defaultTools.some(({ name }) => name === tool.name), false, `${tool.name} must be gated`);
    assert.equal(optedInNames.has(tool.name), true);
    assert.equal(tool.annotations?.readOnlyHint, false, `${tool.name} must not claim read-only behavior`);
  }

  assert.ok(defaultTools.every((tool) => tool.annotations?.readOnlyHint === true));
  assert.equal(defaultTools.some(({ name }) => name.includes("privacy") || name.includes("domain_limits")), false);
  assert.equal(defaultTools.some(({ name }) => name.includes("stackcp_user_package_allowance")), false);
});

test("public tool input names use consistent ID casing", async () => {
  const tools = await listTools("false");

  for (const tool of tools) {
    for (const name of Object.keys(tool.inputSchema.properties ?? {})) {
      assert.doesNotMatch(name, /[a-zA-Z]Id$/, `${tool.name} has mixed-case ID input ${name}`);
    }
  }
});

test("APIClient POST cannot bypass origin checks and rejects redirects", async () => {
  const originalFetch = globalThis.fetch;
  let requests = 0;
  globalThis.fetch = async (_input, init) => {
    requests += 1;
    assert.equal(init?.method, "POST");
    assert.equal(init?.redirect, "error");
    return Response.json({ ok: true });
  };

  try {
    const api = new APIClient("test-secret");
    await assert.rejects(api.post("//attacker.example/path", {}), /single slash/);
    await assert.rejects(api.post("/\\\\attacker.example/path", {}), /20i API/);
    assert.equal(requests, 0);

    await api.post("/reseller/*", { setting: true });
    assert.equal(requests, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("API errors do not log or expose API secrets or response details", async () => {
  const originalFetch = globalThis.fetch;
  const originalConsoleError = console.error;
  const originalConsoleWarn = console.warn;
  const apiSecret = "very-secret-api-key";
  const logs: string[] = [];

  globalThis.fetch = async () => new Response(`response includes ${apiSecret}`, { status: 403 });
  console.error = (...values) => logs.push(values.join(" "));
  console.warn = (...values) => logs.push(values.join(" "));

  try {
    await assert.rejects(new APIClient(apiSecret).post("/reseller/*", {}), {
      message: "20i API request failed with HTTP 403",
    });
    assert.deepEqual(logs, []);
    assert.ok(logs.every((line) => !line.includes(apiSecret)));
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
    console.warn = originalConsoleWarn;
  }
});
