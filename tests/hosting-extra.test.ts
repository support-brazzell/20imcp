import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { Tool } from "../src/tool.js";
import { jsonResult } from "../src/helpers/index.js";
import { SetDomainContacts } from "../src/tools/hosting/domains/set-domain-contacts.js";
import { SplitPackage } from "../src/tools/hosting/packages/split-package.js";

class ReadOnlyTestTool extends Tool {
  static readonly readOnly = true;
  protected readonly name = "test_read";
  protected readonly config = {};
  protected async execute() {
    return jsonResult({});
  }
}

test("hosting extra write tools send documented requests and validate before network access", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ saved: true });
  };

  const api = new APIClient("test-key");
  const server = new McpServer({ name: "hosting-extra-test", version: "1.0.0" });
  for (const tool of [SetDomainContacts, SplitPackage]) {
    tool.register(server, api);
  }

  const client = new Client({ name: "hosting-extra-test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const { tools } = await client.listTools();
    assert.equal(tools.length, 2);
    assert.ok(tools.every((tool) => tool.annotations?.readOnlyHint === false));

    const cases = [
      {
        name: "set_domain_contacts",
        args: {
          packageID: "example.org",
          domainID: "example.org",
          contacts: { registrant: { name: "Registrant" }, tech: { email: "tech@example.org" } },
        },
        path: "/package/example.org/domain/example.org/contacts",
        body: { registrant: { name: "Registrant" }, tech: { email: "tech@example.org" } },
      },
      {
        name: "split_package",
        args: { resellerID: "*", packageID: "123", domains: { fqdn: "extra.example.org" }, databases: ["db1"] },
        path: "/reseller/*/splitPackage",
        body: { packageId: "123", domains: { fqdn: "extra.example.org" }, databases: ["db1"] },
      },
    ];

    for (const item of cases) {
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true, item.name);
      const request = requests.at(-1);
      assert.equal(request?.url, `https://api.20i.com${item.path}`);
      assert.equal(request?.init?.method, "POST");
      assert.equal(request?.init?.body, JSON.stringify(item.body));
      assert.equal(request?.init?.headers?.Authorization, "Bearer dGVzdC1rZXk=");
      assert.equal((request?.init?.headers as Record<string, string>)["Content-Type"], "application/json");
    }

    const beforeInvalid = requests.length;
    const invalidCases = [
      { name: "set_domain_contacts", args: {} },
      { name: "set_domain_contacts", args: { packageID: "../bad", domainID: "example.org", contacts: { registrant: {} } } },
      { name: "set_domain_contacts", args: { packageID: "example.org", domainID: "example.org", contacts: "not a map" } },
      { name: "split_package", args: {} },
      { name: "split_package", args: { resellerID: "*", packageID: "123", domains: {}, databases: [] } },
      { name: "split_package", args: { resellerID: "../bad", packageID: "123", domains: { fqdn: "extra.example.org" }, databases: [] } },
    ];
    for (const item of invalidCases) {
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.equal(result.isError, true, item.name);
    }
    assert.equal(requests.length, beforeInvalid);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("hosting extra write tools are omitted in read-only registration mode", async () => {
  const server = new McpServer({ name: "hosting-extra-gating-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, [SetDomainContacts, SplitPackage, ReadOnlyTestTool]);
  const client = new Client({ name: "hosting-extra-gating-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name), ["test_read"]);
  } finally {
    await client.close();
    await server.close();
  }
});
