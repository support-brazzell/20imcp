import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { AddOffice365DNS } from "../src/tools/dns/office-defaults/add-office-365-dns.js";
import { GetOffice365DNS } from "../src/tools/dns/office-defaults/get-office-365-dns.js";
import { GetPackageDefaultDNS } from "../src/tools/dns/office-defaults/get-package-default-dns.js";
import { GetDomainDefaultDNS } from "../src/tools/dns/office-defaults/get-domain-default-dns.js";

test("DNS office/default tools use documented routes and enforce read/write registration", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ ok: true });
  };

  const server = new McpServer({ name: "dns-office-defaults-test", version: "1.0.0" });
  const api = new APIClient("test-key");
  AddOffice365DNS.register(server, api);
  GetOffice365DNS.register(server, api);
  GetPackageDefaultDNS.register(server, api);
  GetDomainDefaultDNS.register(server, api);
  const client = new Client({ name: "dns-office-defaults-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.equal(tools.find((tool) => tool.name === "add_office_365_dns")?.annotations?.readOnlyHint, false);
    for (const name of ["get_office_365_dns", "get_package_default_dns", "get_domain_default_dns"]) {
      assert.equal(tools.find((tool) => tool.name === name)?.annotations?.readOnlyHint, true);
    }

    const writeResult = await client.callTool({
      name: "add_office_365_dns",
      arguments: { packageID: "pkg-1", domainID: "domain.example", conflictPolicy: "replace" },
    });
    assert.deepEqual(writeResult.content, [{ type: "text", text: '{"ok":true}' }]);
    assert.equal(requests[0]?.url, "https://api.20i.com/package/pkg-1/domain/domain.example/dns/office365Mail");
    assert.equal(requests[0]?.init?.method, "POST");
    assert.equal(requests[0]?.init?.body, JSON.stringify({ conflictPolicy: "replace" }));

    await client.callTool({ name: "add_office_365_dns", arguments: { packageID: "pkg-1", domainID: "domain.example" } });
    assert.equal(requests[1]?.init?.body, "{}");

    const officeResult = await client.callTool({ name: "get_office_365_dns", arguments: { packageID: "pkg-1", domainID: "domain.example" } });
    assert.deepEqual(officeResult.content, [{ type: "text", text: '{"ok":true}' }]);
    assert.equal(requests[2]?.url, "https://api.20i.com/package/pkg-1/domain/domain.example/dns/office365Mail");
    assert.equal(requests[2]?.init?.method, undefined);

    const packageResult = await client.callTool({ name: "get_package_default_dns", arguments: { packageID: "pkg-1" } });
    assert.deepEqual(packageResult.content, [{ type: "text", text: '{"ok":true}' }]);
    assert.equal(requests[3]?.url, "https://api.20i.com/package/pkg-1/defaultDns");
    assert.equal(requests[3]?.init?.method, undefined);

    const domainResult = await client.callTool({ name: "get_domain_default_dns", arguments: { packageID: "pkg-1", domainID: "domain.example" } });
    assert.deepEqual(domainResult.content, [{ type: "text", text: '{"ok":true}' }]);
    assert.equal(requests[4]?.url, "https://api.20i.com/package/pkg-1/domain/domain.example/defaultDns");
    assert.equal(requests[4]?.init?.method, undefined);

    for (const [name, args] of [
      ["add_office_365_dns", { packageID: "../escape", domainID: "domain.example" }],
      ["add_office_365_dns", { packageID: "pkg-1", domainID: "domain.example", conflictPolicy: "overwrite" }],
      ["get_office_365_dns", { packageID: "pkg-1", domainID: "../escape" }],
      ["get_package_default_dns", { packageID: "" }],
      ["get_domain_default_dns", { packageID: "pkg-1" }],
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

test("Office 365 DNS write is filtered in read-only mode", async () => {
  const server = new McpServer({ name: "dns-read-only-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, [
    AddOffice365DNS,
    GetOffice365DNS,
    GetPackageDefaultDNS,
    GetDomainDefaultDNS,
  ]);
  const client = new Client({ name: "dns-read-only-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name).sort(), [
      "get_domain_default_dns",
      "get_office_365_dns",
      "get_package_default_dns",
    ]);
  } finally {
    await client.close();
    await server.close();
  }
});
