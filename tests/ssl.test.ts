import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { SetFreeSSL } from "../src/tools/ssl/set-free-ssl.js";

async function withServer(fetcher: typeof fetch, run: (client: Client) => Promise<void>) {
  const previousFetch = globalThis.fetch;
  globalThis.fetch = fetcher;
  const server = new McpServer({ name: "ssl-test", version: "1.0.0" });
  SetFreeSSL.register(server, new APIClient("test-key"));
  const client = new Client({ name: "ssl-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    await run(client);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = previousFetch;
  }
}

test("free SSL write uses the documented route, method, body, and write annotation", async () => {
  await withServer(async (input, init) => {
    assert.equal(String(input), "https://api.20i.com/package/123/web/freeSSL");
    assert.equal(init?.method, "POST");
    assert.deepEqual(JSON.parse(String(init?.body)), { name: "www.example.com", enabled: true });
    return Response.json(true);
  }, async (client) => {
    const { tools } = await client.listTools();
    const tool = tools.find((item) => item.name === "set_free_ssl");
    assert.ok(tool);
    assert.equal(tool.annotations?.readOnlyHint, false);
    const result = await client.callTool({
      name: tool.name,
      arguments: { packageID: "123", name: "www.example.com", enabled: true },
    });
    assert.notEqual(result.isError, true);
    assert.deepEqual(result.content, [{ type: "text", text: "true" }]);
  });
});

test("invalid free SSL inputs are rejected without a network request", async () => {
  let requests = 0;
  await withServer(async () => {
    requests += 1;
    return Response.json(true);
  }, async (client) => {
    for (const args of [
      { packageID: "", name: "example.com", enabled: true },
      { packageID: "../bad", name: "example.com", enabled: true },
      { packageID: "123", name: "", enabled: true },
      { packageID: "123", name: "example.com", enabled: "yes" },
      { packageID: "123", name: "example.com" },
    ]) {
      const result = await client.callTool({ name: "set_free_ssl", arguments: args });
      assert.equal(result.isError, true);
    }
  });
  assert.equal(requests, 0);
});
