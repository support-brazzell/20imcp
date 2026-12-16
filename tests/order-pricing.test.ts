import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("renewal price previews remain read-only and use documented POST bodies", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ price: "10.00" });
  };
  const server = createServer(new APIClient("test-key"), true);
  const client = new Client({ name: "pricing-test", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "get_mssql_renewal_price", args: { resellerID: "*", databaseID: "db1" }, endpoint: "renewMssqlPre", body: { id: "db1" } },
    { name: "get_ssl_renewal_price", args: { resellerID: "*", certificateID: "cert1", periodMonths: 12 }, endpoint: "renewTlsCertificatePre", body: { id: "cert1", periodMonths: 12 } },
  ];

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const tools = (await client.listTools()).tools;
    for (const item of cases) {
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/reseller/*/${item.endpoint}`);
      assert.equal(requests.at(-1)?.init?.method, "POST");
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify(item.body));
    }
    const before = requests.length;
    const invalid = await client.callTool({ name: "get_ssl_renewal_price", arguments: { resellerID: "*", certificateID: "cert1", periodMonths: 0 } });
    assert.equal(invalid.isError, true);
    assert.equal(requests.length, before);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
