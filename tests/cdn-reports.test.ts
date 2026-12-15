import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("CDN reporting tools use documented routes in read-only mode", async () => {
  const cases = [
    { name: "list_cdn_feature_groups", path: "cdnFeatureGroups" },
    { name: "list_available_cdn_features", path: "cdnOptions" },
    { name: "get_cdn_security_headers", path: "cdnSecurityHeaders" },
    { name: "get_cdn_cache_report", path: "cacheReport" },
    { name: "get_cdn_statistics", path: "cdnStats" },
    { name: "get_cdn_cache_hit_statistics", path: "cdnStatsCacheHits", period: "Last1Hour" },
    { name: "get_cdn_traffic_distribution", path: "cdnStatsTrafficDistribution", period: "Last7Days" },
  ];
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ result: [] });
  };
  const server = createServer(new APIClient("test-key"), true);
  const client = new Client({ name: "cdn-report-test", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();

    for (const item of cases) {
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      const args = { packageID: "pkg 1", ...(item.period ? { period: item.period } : {}) };
      const result = await client.callTool({ name: item.name, arguments: args });
      assert.notEqual(result.isError, true, item.name);
      assert.deepEqual(result.content, [{ type: "text", text: '{"result":[]}' }]);
      const request = requests.at(-1);
      assert.equal(request?.url, `https://api.20i.com/package/pkg%201/web/${item.path}`);
      assert.equal(request?.init?.method, item.period ? "POST" : undefined);
      if (item.period) assert.equal(request?.init?.body, JSON.stringify({ period: item.period }));
    }

    const before = requests.length;
    for (const args of [
      { packageID: "../bad", period: "Last1Hour" },
      { packageID: "pkg", period: "Last30Days" },
      { packageID: "pkg" },
    ]) {
      const result = await client.callTool({ name: "get_cdn_cache_hit_statistics", arguments: args });
      assert.equal(result.isError, true);
    }
    assert.equal(requests.length, before);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
