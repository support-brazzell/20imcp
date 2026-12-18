import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("MCP callers receive 429 metadata in both text and structured tool errors", async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return new Response("private response body", {
      status: 429,
      headers: {
        "Retry-After": "45",
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Reset": "1797600000",
        "Set-Cookie": "private-cookie",
      },
    });
  };
  const server = createServer(new APIClient("private-api-key"), false);
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const result = await client.callTool({
      name: "update_ssh_keys",
      arguments: { packageID: "123", add: [], delete: [] },
    });
    assert.equal(result.isError, true);
    assert.deepEqual(result.structuredContent, {
      status: 429,
      headers: { "retry-after": "45", "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1797600000" },
      retryAfterSeconds: 45,
    });
    const text = JSON.stringify(result.content);
    assert.match(text, /HTTP 429/);
    assert.match(text, /retry-after/);
    assert.doesNotMatch(JSON.stringify(result), /private/);
    assert.equal(calls, 1);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("MCP callers see a usable error when Retry-After is absent", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("ignored", { status: 429 });
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const result = await client.callTool({ name: "list_packages", arguments: {} });
    assert.equal(result.isError, true);
    assert.deepEqual(result.structuredContent, { status: 429, headers: {}, retryAfterSeconds: null });
    assert.match(JSON.stringify(result.content), /No valid Retry-After header/);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("MCP callers receive HTTP-date Retry-After metadata", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("ignored", {
    status: 429,
    headers: {
      Date: "Sun, 06 Nov 1994 08:49:30 GMT",
      "Retry-After": "Sun, 06 Nov 1994 08:49:37 GMT",
      "RateLimit-Reset": "7",
    },
  });
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const result = await client.callTool({ name: "list_packages", arguments: {} });
    assert.equal(result.isError, true);
    assert.deepEqual(result.structuredContent, {
      status: 429,
      headers: { "retry-after": "Sun, 06 Nov 1994 08:49:37 GMT", "ratelimit-reset": "7" },
      retryAfterSeconds: 7,
    });
    assert.match(JSON.stringify(result.content), /Retry-After indicates a wait of at least 7/);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
