import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { GetDomainDNSSECStatus } from "../src/tools/dns/records-dnssec/get-domain-dnssec-status.js";
import { OrderSSLCertificate } from "../src/tools/orders/create/order-ssl-certificate.js";

test("order_ssl_certificate sends the documented request and validates before network access", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json("ssl-service-1");
  };

  const server = new McpServer({ name: "order-ssl-test", version: "1.0.0" });
  const client = new Client({ name: "order-ssl-test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    OrderSSLCertificate.register(server, new APIClient("test-key"));
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const { tools } = await client.listTools();
    assert.equal(tools.length, 1);
    assert.equal(tools[0]?.name, "order_ssl_certificate");
    assert.equal(tools[0]?.annotations?.readOnlyHint, false);
    assert.equal(tools[0]?.annotations?.destructiveHint, true);

    const args = {
      resellerID: "reseller 1",
      classCode: "tucows-rapidssl_wildcard",
      configuration: { approverEmail: "admin@example.org", dcvMethod: "dns" },
      name: "example.com",
      periodMonths: 12,
    };
    const result = await client.callTool({ name: "order_ssl_certificate", arguments: args });
    assert.notEqual(result.isError, true);
    assert.deepEqual(result.content, [{ type: "text", text: JSON.stringify("ssl-service-1") }]);

    const request = requests.at(-1);
    assert.equal(request?.url, "https://api.20i.com/reseller/reseller%201/addTlsCertificate");
    assert.equal(request?.init?.method, "POST");
    assert.equal(request?.init?.body, JSON.stringify({
      "class-code": "tucows-rapidssl_wildcard",
      configuration: { approverEmail: "admin@example.org", dcvMethod: "dns" },
      name: "example.com",
      periodMonths: 12,
    }));
    assert.equal((request?.init?.headers as Record<string, string>)["Content-Type"], "application/json");

    const beforeInvalid = requests.length;
    const invalidCases = [
      { ...args, name: undefined },
      { ...args, name: "" },
      { ...args, classCode: "not-a-certificate-type" },
      { ...args, periodMonths: 0 },
      { ...args, resellerID: "../bad" },
      { ...args, configuration: undefined },
    ];
    for (const invalid of invalidCases) {
      const invalidResult = await client.callTool({ name: "order_ssl_certificate", arguments: invalid });
      assert.equal(invalidResult.isError, true, JSON.stringify(invalid));
    }
    assert.equal(requests.length, beforeInvalid);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("order_ssl_certificate is omitted in read-only registration mode", async () => {
  const server = new McpServer({ name: "order-ssl-gating-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, [OrderSSLCertificate, GetDomainDNSSECStatus]);
  const client = new Client({ name: "order-ssl-gating-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name), ["get_domain_dnssec_status"]);
  } finally {
    await client.close();
    await server.close();
  }
});
