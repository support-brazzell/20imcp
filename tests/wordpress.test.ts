import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { AmendWordPressPlugin } from "../src/tools/wordpress/amend-wordpress-plugin.js";
import { GetInstalledWordPressPlugins } from "../src/tools/wordpress/get-installed-wordpress-plugins.js";
import { GetWordPressAdministratorUsers } from "../src/tools/wordpress/get-wordpress-administrator-users.js";
import { registerTools } from "../src/server.js";

test("WordPress tools register with correct read-only gating", async () => {
  const server = new McpServer({ name: "wordpress-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, [
    AmendWordPressPlugin,
    GetInstalledWordPressPlugins,
    GetWordPressAdministratorUsers,
  ]);
  const client = new Client({ name: "wordpress-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map(({ name }) => name), [
      "get_installed_wordpress_plugins",
      "get_wordpress_administrator_users",
    ]);
  } finally {
    await client.close();
    await server.close();
  }
});

test("WordPress tools use documented routes and JSON body; invalid values make no request", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; method?: string; body?: string }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), method: init?.method, body: init?.body?.toString() });
    return Response.json({ ok: true });
  };

  const server = new McpServer({ name: "wordpress-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), false, [
    AmendWordPressPlugin,
    GetInstalledWordPressPlugins,
    GetWordPressAdministratorUsers,
  ]);
  const client = new Client({ name: "wordpress-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.equal(tools.find(({ name }) => name === "amend_wordpress_plugin")?.annotations?.readOnlyHint, false);
    assert.equal(tools.find(({ name }) => name === "get_installed_wordpress_plugins")?.annotations?.readOnlyHint, true);

    await client.callTool({ name: "get_installed_wordpress_plugins", arguments: { packageID: "123" } });
    await client.callTool({ name: "get_wordpress_administrator_users", arguments: { packageID: "example.com" } });
    await client.callTool({ name: "amend_wordpress_plugin", arguments: { packageID: "123", name: "hello-dolly", type: "deactivate" } });
    assert.deepEqual(requests, [
      { url: "https://api.20i.com/package/123/web/wordpressPlugins", method: undefined, body: undefined },
      { url: "https://api.20i.com/package/example.com/web/wordpressAdministrators", method: undefined, body: undefined },
      { url: "https://api.20i.com/package/123/web/wordpressPlugins", method: "POST", body: JSON.stringify({ name: "hello-dolly", type: "deactivate" }) },
    ]);

    const beforeInvalid = requests.length;
    for (const args of [
      { packageID: "../bad", name: "plug", type: "activate" },
      { packageID: "123", name: "", type: "activate" },
      { packageID: "123", name: "plug", type: "removee" },
      { packageID: "123", name: "plug" },
    ]) {
      const result = await client.callTool({ name: "amend_wordpress_plugin", arguments: args });
      assert.equal(result.isError, true);
      assert.equal(requests.length, beforeInvalid);
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
