import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("CDN management operations are gated, validated and send their documented requests", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(true);
  };

  const readServer = createServer(new APIClient("test-key"), true);
  const writeServer = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "cdn-read", version: "1.0.0" });
  const writeClient = new Client({ name: "cdn-write", version: "1.0.0" });
  const [readClientTransport, readServerTransport] = InMemoryTransport.createLinkedPair();
  const [writeClientTransport, writeServerTransport] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "delete_cdn_security_header", args: { headerID: 123 }, endpoint: "deleteCdnSecurityHeader", body: { headerId: 123 } },
    { name: "delete_all_cdn_security_headers", args: {}, endpoint: "deleteCdnSecurityHeaders", body: {} },
    ...["enable", "disable", "purge"].map((action) => ({ name: "manage_cdn", args: { action }, endpoint: "manageCdn", body: { action } })),
    { name: "purge_cdn_cache", args: {}, endpoint: "purgeCdnByUrl", body: {} },
    { name: "purge_cdn_cache", args: { path: "/images/a.png" }, endpoint: "purgeCdnByUrl", body: { path: "/images/a.png" } },
    { name: "purge_cdn_cache", args: { path: null }, endpoint: "purgeCdnByUrl", body: { path: null } },
  ];

  try {
    await readServer.connect(readServerTransport);
    await readClient.connect(readClientTransport);
    await writeServer.connect(writeServerTransport);
    await writeClient.connect(writeClientTransport);
    const readTools = (await readClient.listTools()).tools;
    const writeTools = (await writeClient.listTools()).tools;

    for (const item of cases) {
      assert.equal(readTools.some((tool) => tool.name === item.name), false);
      const tool = writeTools.find((entry) => entry.name === item.name);
      assert.equal(tool?.annotations?.readOnlyHint, false);
      assert.equal(tool?.annotations?.destructiveHint, true);
      const result = await writeClient.callTool({ name: item.name, arguments: { packageID: "pkg 1", ...item.args } });
      assert.notEqual(result.isError, true);
      assert.deepEqual(result.content, [{ type: "text", text: "true" }]);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/package/pkg%201/web/${item.endpoint}`);
      assert.equal(requests.at(-1)?.init?.method, "POST");
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify(item.body));
    }

    for (const [name, args] of [
      ["delete_cdn_security_header", { packageID: "pkg", headerID: -1 }],
      ["delete_cdn_security_header", { packageID: "pkg", headerID: 1.5 }],
      ["delete_cdn_security_header", { packageID: "../bad", headerID: 1 }],
      ["delete_all_cdn_security_headers", { packageID: "" }],
      ["manage_cdn", { packageID: "pkg", action: "restart" }],
      ["purge_cdn_cache", { packageID: "pkg", path: "" }],
    ] as const) {
      const before = requests.length;
      const result = await writeClient.callTool({ name, arguments: args });
      assert.equal(result.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await readClient.close();
    await readServer.close();
    await writeClient.close();
    await writeServer.close();
    globalThis.fetch = originalFetch;
  }
});
