import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { CheckMaximumNameservers } from "../src/tools/dns/nameservers/check-maximum-nameservers.js";
import { ListVirtualNameserverServices } from "../src/tools/dns/nameservers/list-virtual-nameserver-services.js";
import { RetrieveVirtualNameserverDetails } from "../src/tools/dns/nameservers/retrieve-virtual-nameserver-details.js";
import { SetVirtualNameserverDomain } from "../src/tools/dns/nameservers/set-virtual-nameserver-domain.js";

test("DNS nameserver operations use documented methods, paths, bodies, validation, and write gating", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ ok: true });
  };

  const classes = [
    CheckMaximumNameservers,
    ListVirtualNameserverServices,
    RetrieveVirtualNameserverDetails,
    SetVirtualNameserverDomain,
  ];
  const server = new McpServer({ name: "dns-nameserver-test", version: "1.0.0" });
  const client = new Client({ name: "dns-nameserver-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    registerTools(server, new APIClient("test-key"), true, classes);
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const initial = await client.listTools();
    assert.deepEqual(initial.tools.map((tool) => tool.name).sort(), [
      "check_maximum_nameservers",
      "list_virtual_nameserver_services",
      "retrieve_virtual_nameserver_details",
    ]);
    assert.equal(initial.tools.find((tool) => tool.name === "check_maximum_nameservers")?.annotations?.readOnlyHint, true);
    assert.equal(initial.tools.find((tool) => tool.name === "list_virtual_nameserver_services")?.annotations?.readOnlyHint, true);
    assert.equal(initial.tools.find((tool) => tool.name === "retrieve_virtual_nameserver_details")?.annotations?.readOnlyHint, true);

    await client.callTool({
      name: "check_maximum_nameservers",
      arguments: { packageID: "pkg-1", domainID: "example.org" },
    });
    await client.callTool({ name: "list_virtual_nameserver_services", arguments: {} });
    await client.callTool({ name: "retrieve_virtual_nameserver_details", arguments: { resellerID: "*" } });

    assert.deepEqual(requests.map(({ url, init }) => [url, init?.method]), [
      ["https://api.20i.com/package/pkg-1/domain/example.org/maxNameservers", undefined],
      ["https://api.20i.com/personal_nameserver", undefined],
      ["https://api.20i.com/reseller/*/virtualNameserver", undefined],
    ]);

    for (const [name, args] of [
      ["check_maximum_nameservers", { packageID: "../bad", domainID: "example.org" }],
      ["check_maximum_nameservers", { packageID: "pkg-1", domainID: "a/b" }],
      ["retrieve_virtual_nameserver_details", { resellerID: "../bad" }],
    ] as const) {
      const before = requests.length;
      const result = await client.callTool({ name, arguments: args });
      assert.equal(result.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await client.close();
    await server.close();
  }

  const writeServer = new McpServer({ name: "dns-write-test", version: "1.0.0" });
  const writeClient = new Client({ name: "dns-write-client", version: "1.0.0" });
  const [writeClientTransport, writeServerTransport] = InMemoryTransport.createLinkedPair();

  try {
    registerTools(writeServer, new APIClient("test-key"), false, classes);
    await writeServer.connect(writeServerTransport);
    await writeClient.connect(writeClientTransport);

    const available = await writeClient.listTools();
    assert.equal(available.tools.find((tool) => tool.name === "set_virtual_nameserver_domain")?.annotations?.readOnlyHint, false);

    globalThis.fetch = async (input, init) => {
      requests.push({ url: String(input), init });
      return Response.json(false);
    };
    const result = await writeClient.callTool({
      name: "set_virtual_nameserver_domain",
      arguments: { resellerID: "*", name: "example.org" },
    });
    assert.deepEqual(result.content, [{ type: "text", text: "false" }]);
    assert.notEqual(result.isError, true);
    assert.equal(requests.at(-1)?.url, "https://api.20i.com/reseller/*/virtualNameserver");
    assert.equal(requests.at(-1)?.init?.method, "POST");
    assert.equal(requests.at(-1)?.init?.body, JSON.stringify({ name: "example.org" }));

    for (const args of [
      { resellerID: "../bad", name: "example.org" },
      { resellerID: "*", name: "" },
      { resellerID: "*", name: 42 },
    ]) {
      const before = requests.length;
      const result = await writeClient.callTool({ name: "set_virtual_nameserver_domain", arguments: args });
      assert.equal(result.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await writeClient.close();
    await writeServer.close();
    globalThis.fetch = originalFetch;
  }
});
