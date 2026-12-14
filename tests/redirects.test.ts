import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { GetDirectoryIndex } from "../src/tools/redirects-caching/directories/get-directory-index.js";
import { SetDirectoryIndex } from "../src/tools/redirects-caching/directories/set-directory-index.js";

test("redirects and caching write tool is hidden in read-only mode", async () => {
  const server = new McpServer({ name: "redirects-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, [SetDirectoryIndex, GetDirectoryIndex]);
  const client = new Client({ name: "redirects-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.equal(tools.some(({ name }) => name === "set_directory_index"), false);
    assert.equal(tools.some(({ name }) => name === "get_directory_index"), true);
  } finally {
    await client.close();
    await server.close();
  }
});

test("set directory index uses documented route and body; invalid inputs make no request", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; method?: string; body?: string }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), method: init?.method, body: init?.body?.toString() });
    return Response.json({ ok: true });
  };

  const server = new McpServer({ name: "redirects-test", version: "1.0.0" });
  SetDirectoryIndex.register(server, new APIClient("test-key"));
  const client = new Client({ name: "redirects-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    await client.callTool({
      name: "set_directory_index",
      arguments: { packageID: "example.com", directoryIndex: ["index.php", "index.html"] },
    });
    assert.deepEqual(requests, [{
      url: "https://api.20i.com/package/example.com/web/directoryIndex",
      method: "POST",
      body: JSON.stringify({ directoryIndex: ["index.php", "index.html"] }),
    }]);

    for (const args of [
      { packageID: "../bad", directoryIndex: ["index.php"] },
      { packageID: "123", directoryIndex: "index.php" },
      { packageID: "123", directoryIndex: ["1", "2", "3", "4", "5", "6"] },
      { packageID: "123" },
    ]) {
      const before = requests.length;
      const result = await client.callTool({ name: "set_directory_index", arguments: args });
      assert.equal(result.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
