import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { GetDomainDNS } from "../src/tools/dns/records-dnssec/get-domain-dns.js";
import { GetDomainDNSSECStatus } from "../src/tools/dns/records-dnssec/get-domain-dnssec-status.js";
import { UpdateDomainDNS } from "../src/tools/dns/records-dnssec/update-domain-dns.js";

test("DNS records and DNSSEC use documented routes and methods", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ records: [{}], suggestedNameservers: ["ns.example.org"] });
  };

  const server = new McpServer({ name: "dns-records-test", version: "1.0.0" });
  const client = new Client({ name: "dns-records-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    registerTools(server, new APIClient("test-key"), true, [
      GetDomainDNS,
      GetDomainDNSSECStatus,
    ]);
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const { tools } = await client.listTools();
    assert.equal(tools.find((tool) => tool.name === "get_domain_dns")?.annotations?.readOnlyHint, true);
    assert.equal(tools.find((tool) => tool.name === "get_domain_dnssec_status")?.annotations?.readOnlyHint, true);
    assert.equal(tools.some((tool) => tool.name === "set_domain_dnssec_status"), false);

    const dnsResult = await client.callTool({
      name: "get_domain_dns",
      arguments: { packageID: "pkg-1", domainID: "example.org" },
    });
    const dnssecResult = await client.callTool({
      name: "get_domain_dnssec_status",
      arguments: { packageID: "pkg-1", domainID: "example.org" },
    });
    const expected = [{ type: "text", text: JSON.stringify({ records: [{}], suggestedNameservers: ["ns.example.org"] }) }];
    assert.deepEqual(dnsResult.content, expected);
    assert.deepEqual(dnssecResult.content, expected);

    assert.deepEqual(requests.map(({ url, init }) => [url, init?.method]), [
      ["https://api.20i.com/package/pkg-1/domain/example.org/dns", undefined],
      ["https://api.20i.com/package/pkg-1/domain/example.org/dnssec", undefined],
    ]);

    for (const args of [
      { packageID: "../bad", domainID: "example.org" },
      { packageID: "pkg-1", domainID: "a/b" },
      { packageID: "pkg-1" },
    ]) {
      const before = requests.length;
      const result = await client.callTool({ name: "get_domain_dns", arguments: args });
      assert.equal(result.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("DNS record updates are write-gated and preserve documented record fields", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json([]);
  };
  const api = new APIClient("test-key");
  const readOnlyServer = new McpServer({ name: "dns-read-only", version: "1.0.0" });
  const server = new McpServer({ name: "dns-write", version: "1.0.0" });
  const readOnlyClient = new Client({ name: "dns-read-only-client", version: "1.0.0" });
  const client = new Client({ name: "dns-write-client", version: "1.0.0" });
  const [readClientTransport, readServerTransport] = InMemoryTransport.createLinkedPair();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    registerTools(readOnlyServer, api, true, [GetDomainDNS, UpdateDomainDNS]);
    registerTools(server, api, false, [GetDomainDNS, UpdateDomainDNS]);
    await readOnlyServer.connect(readServerTransport);
    await readOnlyClient.connect(readClientTransport);
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    assert.equal((await readOnlyClient.listTools()).tools.some((tool) => tool.name === "update_domain_dns"), false);
    const writeTool = (await client.listTools()).tools.find((tool) => tool.name === "update_domain_dns");
    assert.equal(writeTool?.annotations?.readOnlyHint, false);
    assert.equal(writeTool?.annotations?.destructiveHint, true);

    const args = {
      packageID: "pkg 1",
      domainID: "example.org",
      deleteRecordIDs: ["old-1"],
      newRecords: {
        A: [{ host: "@", ip: "192.0.2.1" }],
        AAAA: [{ host: "@", ipv6: "2001:db8::1" }],
        CNAME: [{ host: "www", target: "example.org", reuseID: "old-2" }],
        MX: [{ host: "@", pri: "10", target: "mail.example.org" }],
        SRV: [{ host: "_sip._tcp", port: "5060", pri: "10", target: "sip.example.org", weight: "5" }],
        TXT: [{ host: "@", txt: "example" }],
      },
      conflictPolicy: "reject",
      insertPolicy: "append",
    };
    const result = await client.callTool({ name: "update_domain_dns", arguments: args });
    assert.notEqual(result.isError, true);
    assert.deepEqual(result.content, [{ type: "text", text: "[]" }]);
    assert.equal(requests[0]?.url, "https://api.20i.com/package/pkg%201/domain/example.org/dns");
    assert.equal(requests[0]?.init?.method, "POST");
    assert.deepEqual(JSON.parse(String(requests[0]?.init?.body)), {
      delete: ["old-1"],
      new: { ...args.newRecords, CNAME: [{ host: "www", target: "example.org", reuseId: "old-2" }] },
      conflictPolicy: "reject",
      insertPolicy: "append",
    });

    for (const invalid of [
      { ...args, packageID: "../bad" },
      { ...args, newRecords: { A: [{ host: "@", ip: "192.0.2.1", ttl: 300 }] } },
      { ...args, newRecords: { MX: [{ host: "@", target: "mail.example.org" }] } },
      { ...args, insertPolicy: "anything" },
    ]) {
      const before = requests.length;
      const invalidResult = await client.callTool({ name: "update_domain_dns", arguments: invalid });
      assert.equal(invalidResult.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await readOnlyClient.close();
    await readOnlyServer.close();
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

