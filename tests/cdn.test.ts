import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { AddCDNFeature } from "../src/tools/cdn/add-cdn-feature.js";
import { AddMultipleCDNFeatures } from "../src/tools/cdn/add-multiple-cdn-features.js";
import { GetCDNFeature } from "../src/tools/cdn/get-cdn-feature.js";
import { ListCDNFeatures } from "../src/tools/cdn/list-cdn-features.js";

test("CDN tools use documented routes, bodies, validation, and write gating", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ ok: true });
  };

  const server = new McpServer({ name: "cdn-test", version: "1.0.0" });
  const api = new APIClient("test-key");
  ListCDNFeatures.register(server, api);
  GetCDNFeature.register(server, api);
  AddCDNFeature.register(server, api);
  AddMultipleCDNFeatures.register(server, api);
  const client = new Client({ name: "cdn-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.equal(tools.find((tool) => tool.name === "list_cdn_features")?.annotations?.readOnlyHint, true);
    assert.equal(tools.find((tool) => tool.name === "get_cdn_feature")?.annotations?.readOnlyHint, true);
    assert.equal(tools.find((tool) => tool.name === "add_cdn_feature")?.annotations?.readOnlyHint, false);
    assert.equal(tools.find((tool) => tool.name === "add_multiple_cdn_features")?.annotations?.readOnlyHint, false);

    await client.callTool({ name: "list_cdn_features", arguments: { packageID: "example.org" } });
    await client.callTool({ name: "get_cdn_feature", arguments: { packageID: "example.org", cdnID: "feature-1" } });
    await client.callTool({ name: "add_cdn_feature", arguments: { packageID: "example.org", feature: "feature-id" } });
    await client.callTool({
      name: "add_multiple_cdn_features",
      arguments: { packageID: "example.org", features: ["feature-a", "feature-b"] },
    });

    assert.equal(requests[0]?.url, "https://api.20i.com/package/example.org/web/cdn");
    assert.equal(requests[0]?.init?.method, undefined);
    assert.equal(requests[1]?.url, "https://api.20i.com/package/example.org/web/cdn/feature-1");
    assert.equal(requests[1]?.init?.method, undefined);
    assert.equal(requests[2]?.url, "https://api.20i.com/package/example.org/web/addCdnFeature");
    assert.equal(requests[2]?.init?.method, "POST");
    assert.equal(requests[2]?.init?.body, JSON.stringify({ feature: "feature-id" }));
    assert.equal(requests[3]?.url, "https://api.20i.com/package/example.org/web/bulkAddCdnFeature");
    assert.equal(requests[3]?.init?.method, "POST");
    assert.equal(requests[3]?.init?.body, JSON.stringify({ features: ["feature-a", "feature-b"] }));

    for (const [name, args] of [
      ["list_cdn_features", {}],
      ["get_cdn_feature", { packageID: "example.org" }],
      ["add_cdn_feature", { packageID: "../escape", feature: "feature-id" }],
      ["add_cdn_feature", { packageID: "example.org", feature: "" }],
      ["add_multiple_cdn_features", { packageID: "example.org" }],
      ["add_multiple_cdn_features", { packageID: "example.org", features: [""] }],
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
