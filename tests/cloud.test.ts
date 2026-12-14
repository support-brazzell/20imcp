import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { Tool } from "../src/tool.js";
import { registerTools } from "../src/server.js";
import { GetCloudServer } from "../src/tools/cloud/get-cloud-server.js";
import { GetCloudServerName } from "../src/tools/cloud/get-cloud-server-name.js";
import { ListCloudServerProviders } from "../src/tools/cloud/list-cloud-server-providers.js";
import { ListCloudServers } from "../src/tools/cloud/list-cloud-servers.js";

const cloudTools = [ListCloudServers, GetCloudServer, ListCloudServerProviders, GetCloudServerName];

async function withServer(run: (client: Client) => Promise<void>) {
  const server = new McpServer({ name: "cloud-test", version: "1.0.0" });
  for (const cloudTool of cloudTools) cloudTool.register(server, new APIClient("test-key"));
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

async function withFetch(run: (requests: Array<{ url: string; init?: RequestInit }>) => Promise<void>) {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ ok: true });
  };

  try {
    await run(requests);
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test("Cloud Server read tools use their documented GET routes", async () => {
  await withFetch(async (requests) => withServer(async (client) => {
    const tools = await client.listTools();
    const cases = [
      { name: "list_cloud_servers", args: {}, path: "/managed_vps" },
      { name: "get_cloud_server", args: { cloudServerID: "server-1" }, path: "/managed_vps/server-1" },
      { name: "list_cloud_server_providers", args: { resellerID: "*" }, path: "/reseller/*/cloudProviders" },
      { name: "get_cloud_server_name", args: { cloudServerID: "server-1" }, path: "/managed_vps/server-1/name" },
    ];

    assert.deepEqual(tools.tools.map((tool) => tool.annotations?.readOnlyHint), [true, true, true, true]);

    for (const item of cases) {
      const response = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(response.isError, true);
    }

    assert.deepEqual(requests.map(({ url, init }) => [url, init?.method]), cases.map(({ path }) => [
      `https://api.20i.com${path}`,
      undefined,
    ]));
  }));
});

test("Cloud Server path inputs are validated before network access", async () => {
  await withFetch(async (requests) => withServer(async (client) => {
    for (const [name, args] of [
      ["get_cloud_server", {}],
      ["get_cloud_server", { cloudServerID: "../elsewhere" }],
      ["get_cloud_server_name", { cloudServerID: "" }],
      ["list_cloud_server_providers", {}],
      ["list_cloud_server_providers", { resellerID: "../elsewhere" }],
    ] as const) {
      const response = await client.callTool({ name, arguments: args });
      assert.equal(response.isError, true);
    }

    assert.equal(requests.length, 0);
  }));
});

test("Cloud Server read tools remain registered when read-only mode gates writes", async () => {
  class WriteTool extends Tool {
    static readonly readOnly = false;
    protected readonly name = "test_write";
    protected readonly config = {};
    protected async execute() {
      return { content: [{ type: "text" as const, text: "write" }] };
    }
  }

  const server = new McpServer({ name: "cloud-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, [...cloudTools, WriteTool]);
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    assert.deepEqual(
      (await client.listTools()).tools.map((tool) => tool.name),
      ["list_cloud_servers", "get_cloud_server", "list_cloud_server_providers", "get_cloud_server_name"],
    );
  } finally {
    await client.close();
    await server.close();
  }
});
