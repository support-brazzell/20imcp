import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { Tool } from "../src/tool.js";
import { AddHostingPackage } from "../src/tools/hosting/packages/add-hosting-package.js";
import { registerTools } from "../src/server.js";
import { jsonResult } from "../src/helpers/index.js";

class ReadOnlyTestTool extends Tool {
  static readonly readOnly = true;
  protected readonly name = "test_read";
  protected readonly config = {};
  protected async execute() {
    return jsonResult({});
  }
}

async function withServer(run: (client: Client) => Promise<void>) {
  const server = new McpServer({ name: "hosting-test", version: "1.0.0" });
  AddHostingPackage.register(server, new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    await run(client);
  } finally {
    await client.close();
    await server.close();
  }
}

test("Add a Hosting Package uses the documented POST route and body", async () => {
  const originalFetch = globalThis.fetch;
  let request: { url: string; init?: RequestInit } | undefined;
  globalThis.fetch = async (input, init) => {
    request = { url: String(input), init };
    return Response.json({ success: true });
  };

  try {
    await withServer(async (client) => {
      const { tools } = await client.listTools();
      const tool = tools.find((item) => item.name === "add_hosting_package");
      assert.ok(tool);
      assert.equal(tool.annotations?.readOnlyHint, false);
      assert.equal(tool.annotations?.destructiveHint, false);

      const result = await client.callTool({
        name: tool.name,
        arguments: {
          type: "1234",
          domain_name: "example.org",
          extra_domain_names: ["example.net"],
          documentRoots: { "example.org": "public_html" },
        },
      });
      assert.notEqual(result.isError, true);
      assert.equal(request?.url, "https://api.20i.com/reseller/*/addWeb");
      assert.equal(request?.init?.method, "POST");
      assert.equal(
        request?.init?.body,
        JSON.stringify({
          type: "1234",
          domain_name: "example.org",
          extra_domain_names: ["example.net"],
          documentRoots: { "example.org": "public_html" },
        }),
      );
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Add a Hosting Package rejects invalid inputs without a network request", async () => {
  const originalFetch = globalThis.fetch;
  let requests = 0;
  globalThis.fetch = async () => {
    requests += 1;
    return Response.json({});
  };

  try {
    await withServer(async (client) => {
      const result = await client.callTool({
        name: "add_hosting_package",
        arguments: { type: "1234", domain_name: "../invalid" },
      });
      assert.equal(result.isError, true);
      assert.equal(requests, 0);
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Add a Hosting Package is not registered in read-only mode", async () => {
  const server = new McpServer({ name: "hosting-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, [AddHostingPackage, ReadOnlyTestTool]);
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    assert.equal(AddHostingPackage.readOnly, false);
    const tools = await client.listTools();
    assert.deepEqual(tools.tools.map((tool) => tool.name), ["test_read"]);
  } finally {
    await client.close();
    await server.close();
  }
});
