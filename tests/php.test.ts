import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { SetPHPRuntimeConfiguration } from "../src/tools/php/set-php-runtime-configuration.js";

async function withServer(fetcher: typeof fetch, run: (client: Client) => Promise<void>) {
  const previousFetch = globalThis.fetch;
  globalThis.fetch = fetcher;
  const server = new McpServer({ name: "php-test", version: "1.0.0" });
  SetPHPRuntimeConfiguration.register(server, new APIClient("test-key"));
  const client = new Client({ name: "php-client", version: "1.0.0" });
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

test("runtime configuration write uses the documented route, body, and write annotation", async () => {
  await withServer(async (input, init) => {
    assert.equal(String(input), "https://api.20i.com/package/123/web/phpRuntimeConfig");
    assert.equal(init?.method, "POST");
    assert.deepEqual(JSON.parse(String(init?.body)), { ioncube_enabled: true });
    return Response.json({ ioncube_enabled: true });
  }, async (client) => {
    const { tools } = await client.listTools();
    const tool = tools.find((item) => item.name === "set_php_runtime_configuration");
    assert.ok(tool);
    assert.equal(tool.annotations?.readOnlyHint, false);
    const result = await client.callTool({
      name: tool.name,
      arguments: { packageID: "123", ioncube_enabled: true },
    });
    assert.notEqual(result.isError, true);
  });
});

test("invalid runtime configuration inputs make no network request", async () => {
  let requests = 0;
  await withServer(async () => {
    requests += 1;
    return Response.json({});
  }, async (client) => {
    for (const args of [
      { packageID: "", ioncube_enabled: true },
      { packageID: "../bad", ioncube_enabled: true },
      { packageID: "123", ioncube_enabled: "yes" },
      { packageID: "123" },
    ]) {
      const result = await client.callTool({ name: "set_php_runtime_configuration", arguments: args });
      assert.equal(result.isError, true);
    }
  });
  assert.equal(requests, 0);
});
