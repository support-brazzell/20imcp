import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("WordPress inspection tools are read-only and use the documented routes", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ example: true });
  };
  const server = createServer(new APIClient("test-key"), true);
  const client = new Client({ name: "wordpress-inspection-test", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const cases = [
    ["get_wordpress_staging_status", "wordpressStaging"],
    ["get_wordpress_checksum_report", "wordpressChecksum"],
    ["check_wordpress_database", "wordpressDbCheck"],
    ["get_wordpress_installation_status", "wordpressIsInstalled"],
    ["get_wordpress_roles", "wordpressRoles"],
    ["get_wordpress_settings", "wordpressSettings"],
    ["get_wordpress_themes", "wordpressThemes"],
    ["get_wordpress_users", "wordpressUsers"],
    ["get_wordpress_version", "wordpressVersion"],
  ] as const;

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const tools = (await client.listTools()).tools;
    for (const [name, path] of cases) {
      assert.equal(tools.find((tool) => tool.name === name)?.annotations?.readOnlyHint, true);
      const result = await client.callTool({ name, arguments: { packageID: "pkg 1" } });
      assert.notEqual(result.isError, true);
      assert.deepEqual(result.content, [{ type: "text", text: '{"example":true}' }]);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/package/pkg%201/web/${path}`);
      assert.equal(requests.at(-1)?.init?.method, undefined);
      const before = requests.length;
      const invalid = await client.callTool({ name, arguments: { packageID: "../bad" } });
      assert.equal(invalid.isError, true);
      assert.equal(requests.length, before);
    }

    assert.equal(tools.find((tool) => tool.name === "list_wordpress_blueprints")?.annotations?.readOnlyHint, true);
    const result = await client.callTool({ name: "list_wordpress_blueprints", arguments: {} });
    assert.notEqual(result.isError, true);
    assert.equal(requests.at(-1)?.url, "https://api.20i.com/wordpress_blueprint");
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
