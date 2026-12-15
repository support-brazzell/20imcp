import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../src/server.js";
import { APIClient } from "../src/api.js";

test("Google DNS operations forward documented requests and responses", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(init?.method === "POST" ? null : { MX: [{ host: "@", pri: 1, target: "mail.example" }] });
  };
  const server = createServer(new APIClient("test-key"), false);
  const client = new Client({ name: "google-dns-test", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    for (const [suffix, endpoint] of [["", "googleApps"], ["_mail", "googleAppsMailOnly"]] as const) {
      const args = { packageID: "pkg", domainID: "example.org" };
      const result = await client.callTool({ name: `get_google_apps${suffix}_dns`, arguments: args });
      assert.deepEqual(result.content, [{ type: "text", text: JSON.stringify({ MX: [{ host: "@", pri: 1, target: "mail.example" }] }) }]);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/package/pkg/domain/example.org/dns/${endpoint}`);
      assert.equal(requests.at(-1)?.init?.method, undefined);

      for (const policy of [undefined, null, "reject", "replace", "ignore"] as const) {
        const write = await client.callTool({ name: `add_google_apps${suffix}_dns`, arguments: { ...args, ...(policy === undefined ? {} : { conflictPolicy: policy }) } });
        assert.deepEqual(write.content, [{ type: "text", text: "null" }]);
        assert.equal(requests.at(-1)?.url, `https://api.20i.com/package/pkg/domain/example.org/dns/${endpoint}`);
        assert.equal(requests.at(-1)?.init?.method, "POST");
        assert.equal(requests.at(-1)?.init?.body, JSON.stringify(policy === undefined ? {} : { conflictPolicy: policy }));
      }
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
