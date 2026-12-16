import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("service status tools are write-gated and preserve subservice state", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(true);
  };
  const readServer = createServer(new APIClient("test-key"), true);
  const server = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "status-read", version: "1.0.0" });
  const client = new Client({ name: "status-write", version: "1.0.0" });
  const [readA, readB] = InMemoryTransport.createLinkedPair();
  const [writeA, writeB] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "set_vps_service_status", args: { vpsID: "vps 1" }, path: "/vps/vps%201/userStatus" },
    { name: "set_cloud_server_service_status", args: { cloudServerID: "cloud 1" }, path: "/managed_vps/cloud%201/userStatus" },
    { name: "set_package_service_status", args: { packageID: "pkg 1" }, path: "/package/pkg%201/userStatus" },
    { name: "set_domain_service_status", args: { packageID: "pkg 1", domainID: "example.org" }, path: "/package/pkg%201/domain/example.org/userStatus" },
  ];

  try {
    await readServer.connect(readB);
    await readClient.connect(readA);
    await server.connect(writeB);
    await client.connect(writeA);
    const readTools = (await readClient.listTools()).tools;
    const tools = (await client.listTools()).tools;
    for (const item of cases) {
      assert.equal(readTools.some((tool) => tool.name === item.name), false);
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.destructiveHint, true);
      const result = await client.callTool({ name: item.name, arguments: { ...item.args, subservices: { main: false }, includeRepeated: false } });
      assert.notEqual(result.isError, true);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com${item.path}`);
      assert.equal(requests.at(-1)?.init?.method, "POST");
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify({ subservices: { main: false }, includeRepeated: false }));
    }
    const before = requests.length;
    const invalid = await client.callTool({ name: "set_vps_service_status", arguments: { vpsID: "vps", subservices: { main: "false" }, includeRepeated: false } });
    assert.equal(invalid.isError, true);
    assert.equal(requests.length, before);
  } finally {
    await readClient.close();
    await readServer.close();
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
