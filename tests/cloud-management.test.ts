import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("Cloud Server lookups and management use documented POST requests and gating", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ result: true });
  };
  const readServer = createServer(new APIClient("test-key"), true);
  const server = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "cloud-read", version: "1.0.0" });
  const client = new Client({ name: "cloud-write", version: "1.0.0" });
  const [readA, readB] = InMemoryTransport.createLinkedPair();
  const [writeA, writeB] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "get_cloud_server_package_limits", args: { cloudServerID: "server 1" }, path: "/managed_vps/server%201/limits", body: {}, readOnly: true },
    { name: "get_cloud_provider_specs", args: { resellerID: "*", provider: "example" }, path: "/reseller/*/cloudProviders", body: { provider: "example" }, readOnly: true },
    { name: "get_cloud_timeline_upgrade_price", args: { resellerID: "*", cloudServerID: "123" }, path: "/reseller/*/cloudServerAddTimelineUpgradePre", body: { serverId: "123" }, readOnly: true },
    { name: "reset_cloud_server_profile", args: { cloudServerID: "server 1" }, path: "/managed_vps/server%201/profileReset", body: {}, readOnly: false },
    { name: "set_cloud_server_name", args: { cloudServerID: "server 1", name: "Example" }, path: "/managed_vps/server%201/name", body: { name: "Example" }, readOnly: false },
    { name: "cancel_cloud_timeline_upgrade", args: { resellerID: "*", cloudServerID: "123" }, path: "/reseller/*/cloudServerCancelTimelineUpgrade", body: { serverId: "123" }, readOnly: false },
    { name: "set_cloud_server_profile", args: { cloudServerID: "123", profile: "example", profileID: "5" }, path: "/managed_vps/123/profile", body: { profile: "example", profileId: "5" }, readOnly: false },
    { name: "delete_cloud_server_packages", args: { cloudServerID: "123", packageIDs: ["1", "2"] }, path: "/managed_vps/123/deleteWeb", body: { "delete-id": ["1", "2"] }, readOnly: false },
    { name: "add_cloud_server_package", args: { cloudServerID: "123", domainName: "example.org", extraDomainNames: ["example.net"], type: 3 }, path: "/managed_vps/123/addWeb", body: { domain_name: "example.org", extra_domain_names: ["example.net"], type: 3 }, readOnly: false },
    { name: "renew_cloud_server", args: { resellerID: "*", cloudServerID: "123", periodMonths: 12 }, path: "/reseller/*/renewCloudServer", body: { id: "123", periodMonths: 12 }, readOnly: false },
    { name: "order_cloud_timeline_upgrade", args: { resellerID: "*", cloudServerID: "123" }, path: "/reseller/*/cloudServerAddTimelineUpgrade", body: { serverId: "123" }, readOnly: false },
    { name: "order_cloud_server", args: { resellerID: "*", provider: "cloud-20i", name: "example", optimisation: "Default", resellerCloudBranded: false, spec: "small", zone: "zone", periodMonths: 1 }, path: "/reseller/*/addCloudServer", body: { configuration: { mvpsName: "example", optimisation: "Default", resellerCloudBranded: false, spec: "small", zone: "zone" }, periodMonths: 1, type: "cloud-20i" }, readOnly: false },
    { name: "get_cloud_server_upgrade_price", args: { resellerID: "*", cloudServerID: "123", configuration: { cpu: 2, disk: 50, ram: 4, spec: "medium", zone: "zone" } }, path: "/reseller/*/upgradeCloudServerPre", body: { serverId: "123", configuration: { cpu: 2, disk: 50, ram: 4, spec: "medium", zone: "zone" } }, readOnly: true },
    { name: "upgrade_cloud_server", args: { resellerID: "*", cloudServerID: "123", configuration: { cpu: 2, disk: 50, ram: 4, spec: "medium", zone: "zone" } }, path: "/reseller/*/upgradeCloudServer", body: { serverId: "123", configuration: { cpu: 2, disk: 50, ram: 4, spec: "medium", zone: "zone" } }, readOnly: false },
  ];

  try {
    await readServer.connect(readB);
    await readClient.connect(readA);
    await server.connect(writeB);
    await client.connect(writeA);
    const readTools = (await readClient.listTools()).tools;
    const tools = (await client.listTools()).tools;
    assert.equal(tools.find((tool) => tool.name === "add_cloud_server_package")?.annotations?.destructiveHint, true);
    for (const item of cases) {
      assert.equal(readTools.some((tool) => tool.name === item.name), item.readOnly);
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, item.readOnly);
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com${item.path}`);
      assert.equal(requests.at(-1)?.init?.method, "POST");
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify(item.body));
    }
    const products = await readClient.callTool({ name: "get_cloud_server_product_specifications", arguments: { resellerID: "*" } });
    assert.notEqual(products.isError, true);
    assert.equal(requests.at(-1)?.url, "https://api.20i.com/reseller/*/cloudServerProductData");
    assert.equal(requests.at(-1)?.init?.method, undefined);
    for (const [name, args] of [
      ["get_cloud_server_package_limits", { cloudServerID: "../bad" }],
      ["get_cloud_provider_specs", { resellerID: "*", provider: "" }],
      ["set_cloud_server_name", { cloudServerID: "123", name: "x".repeat(256) }],
      ["delete_cloud_server_packages", { cloudServerID: "123", packageIDs: [] }],
      ["add_cloud_server_package", { cloudServerID: "123", domainName: "bad/name" }],
    ] as const) {
      const before = requests.length;
      const invalid = await client.callTool({ name, arguments: args });
      assert.equal(invalid.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await readClient.close();
    await readServer.close();
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
