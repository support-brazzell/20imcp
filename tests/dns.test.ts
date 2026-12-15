import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { GetDomainNameservers } from "../src/tools/dns/get-domain-nameservers.js";
import { UpdateDomainNameservers } from "../src/tools/dns/update-domain-nameservers.js";

test("DNS nameserver tools use documented routes, bodies, and write gating", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ result: ["ns1.example.org", "ns2.example.org"] });
  };

  const server = new McpServer({ name: "dns-test", version: "1.0.0" });
  const api = new APIClient("test-key");
  GetDomainNameservers.register(server, api);
  UpdateDomainNameservers.register(server, api);
  const client = new Client({ name: "dns-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.equal(tools.find((tool) => tool.name === "get_domain_nameservers")?.annotations?.readOnlyHint, true);
    assert.equal(tools.find((tool) => tool.name === "update_domain_nameservers")?.annotations?.readOnlyHint, false);

    await client.callTool({ name: "get_domain_nameservers", arguments: { packageID: "pkg", domainID: "example.org" } });
    assert.equal(requests[0]?.url, "https://api.20i.com/package/pkg/domain/example.org/nameservers");
    assert.equal(requests[0]?.init?.method, undefined);

    await client.callTool({
      name: "update_domain_nameservers",
      arguments: {
        packageID: "pkg",
        domainID: "example.org",
        nameservers: ["ns1.new.example", "ns2.new.example"],
        oldNameservers: ["ns1.example.org", "ns2.example.org"],
      },
    });
    assert.equal(requests[1]?.url, "https://api.20i.com/package/pkg/domain/example.org/nameservers");
    assert.equal(requests[1]?.init?.method, "POST");
    assert.equal(requests[1]?.init?.body, JSON.stringify({
      ns: ["ns1.new.example", "ns2.new.example"],
      "old-ns": ["ns1.example.org", "ns2.example.org"],
    }));
    assert.equal(requests[1]?.init?.redirect, "error");

    for (const [nameservers, oldNameservers] of [[["ns.new"], []], [[], ["ns.old"]]]) {
      const result = await client.callTool({
        name: "update_domain_nameservers",
        arguments: { packageID: "pkg", domainID: "example.org", nameservers, oldNameservers },
      });
      assert.notEqual(result.isError, true);
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify({ ns: nameservers, "old-ns": oldNameservers }));
    }

    for (const args of [
      { packageID: "pkg", domainID: "../escape", nameservers: ["ns.example"], oldNameservers: [] },
      { packageID: "pkg", domainID: "example.org", nameservers: [], oldNameservers: [] },
      { packageID: "pkg", domainID: "example.org", nameservers: ["ns.example"] },
      { packageID: "pkg", domainID: "example.org", nameservers: ["NS.example."], oldNameservers: ["ns.EXAMPLE"] },
    ]) {
      const before = requests.length;
      const result = await client.callTool({ name: "update_domain_nameservers", arguments: args });
      assert.equal(result.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
