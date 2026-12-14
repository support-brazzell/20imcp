import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { GetBlockedCountries } from "../src/tools/security/get-blocked-countries.js";
import { SetBlockedCountries } from "../src/tools/security/set-blocked-countries.js";
import { GetBlockedIPAddresses } from "../src/tools/security/get-blocked-ip-addresses.js";
import { SetBlockedIPAddresses } from "../src/tools/security/set-blocked-ip-addresses.js";

test("security tool registration respects read-only mode", async () => {
  const server = new McpServer({ name: "security-gating-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, [
    GetBlockedCountries,
    SetBlockedCountries,
    GetBlockedIPAddresses,
    SetBlockedIPAddresses,
  ]);
  const client = new Client({ name: "security-gating-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name).sort(), [
      "get_blocked_countries",
      "get_blocked_ip_addresses",
    ]);
  } finally {
    await client.close();
    await server.close();
  }
});

test("security tools use documented routes, request bodies, and write gating", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ result: "ok" });
  };

  const server = new McpServer({ name: "security-test", version: "1.0.0" });
  const api = new APIClient("test-key");
  GetBlockedCountries.register(server, api);
  SetBlockedCountries.register(server, api);
  GetBlockedIPAddresses.register(server, api);
  SetBlockedIPAddresses.register(server, api);
  const client = new Client({ name: "security-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.equal(tools.find((tool) => tool.name === "get_blocked_countries")?.annotations?.readOnlyHint, true);
    assert.equal(tools.find((tool) => tool.name === "get_blocked_ip_addresses")?.annotations?.readOnlyHint, true);
    assert.equal(tools.find((tool) => tool.name === "set_blocked_countries")?.annotations?.readOnlyHint, false);
    assert.equal(tools.find((tool) => tool.name === "set_blocked_ip_addresses")?.annotations?.readOnlyHint, false);

    await client.callTool({ name: "get_blocked_countries", arguments: { packageID: "site.example" } });
    assert.equal(requests[0]?.url, "https://api.20i.com/package/site.example/web/blockedCountries");
    assert.equal(requests[0]?.init?.method, undefined);

    await client.callTool({
      name: "set_blocked_countries",
      arguments: { packageID: "site.example", access: "allow", countries: ["US", "GB"] },
    });
    assert.equal(requests[1]?.url, "https://api.20i.com/package/site.example/web/blockedCountries");
    assert.equal(requests[1]?.init?.method, "POST");
    assert.equal(requests[1]?.init?.body, JSON.stringify({ access: "allow", countries: ["US", "GB"] }));

    await client.callTool({ name: "get_blocked_ip_addresses", arguments: { packageID: "123" } });
    assert.equal(requests[2]?.url, "https://api.20i.com/package/123/web/blockedIpAddresses");

    await client.callTool({
      name: "set_blocked_ip_addresses",
      arguments: { packageID: "123", ipAddresses: ["192.0.2.1", "198.51.100.0/24"] },
    });
    assert.equal(requests[3]?.url, "https://api.20i.com/package/123/web/blockedIpAddresses");
    assert.equal(requests[3]?.init?.method, "POST");
    assert.equal(requests[3]?.init?.body, JSON.stringify({ ip_addresses: ["192.0.2.1", "198.51.100.0/24"] }));

    await client.callTool({ name: "set_blocked_ip_addresses", arguments: { packageID: "123", ipAddresses: null } });
    assert.equal(requests[4]?.init?.body, JSON.stringify({ ip_addresses: null }));

    for (const [name, args] of [
      ["get_blocked_countries", { packageID: "../escape" }],
      ["set_blocked_countries", { packageID: "123", access: "", countries: [] }],
      ["set_blocked_countries", { packageID: "123", access: "allow", countries: ["USA"] }],
      ["get_blocked_ip_addresses", {}],
      ["set_blocked_ip_addresses", { packageID: "../escape", ipAddresses: [] }],
    ] as const) {
      const before = requests.length;
      const result = await client.callTool({ name, arguments: args });
      assert.equal(result.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
