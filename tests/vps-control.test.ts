import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("VPS controls use documented requests and are write-gated", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ success: true });
  };
  const readServer = createServer(new APIClient("test-key"), true);
  const server = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "vps-control-read", version: "1.0.0" });
  const client = new Client({ name: "vps-control-write", version: "1.0.0" });
  const [readA, readB] = InMemoryTransport.createLinkedPair();
  const [writeA, writeB] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "reboot_vps", endpoint: "reboot", args: {}, body: {}, destructive: true },
    { name: "stop_vps", endpoint: "stop", args: {}, body: {}, destructive: true },
    { name: "start_vps", endpoint: "start", args: {}, body: {}, destructive: false },
    { name: "lock_vps_vnc", endpoint: "lockVnc", args: {}, body: {}, destructive: true },
    { name: "unlock_vps_vnc", endpoint: "unlockVnc", args: { ipAddress: "192.0.2.1" }, body: { IpAddress: "192.0.2.1" }, destructive: false },
    { name: "set_vps_name", endpoint: "name", args: { name: "test" }, body: { name: "test" }, destructive: false },
    { name: "add_vps_ipv6_address", endpoint: "ipv6Address", args: {}, body: { version: "6" }, destructive: false },
    { name: "cancel_vps", endpoint: "deleteServer", args: { reason: "example" }, body: { reason: "example" }, destructive: true },
    { name: "set_vps_root_password", endpoint: "changePassword", args: { password: "test-only-password" }, body: { password: "test-only-password" }, destructive: true },
    { name: "rebuild_vps", endpoint: "rebuild", args: { vpsOSID: 42, cpanel: false, osVariant: "example" }, body: { cpanel: false, osVariant: "example", VpsOsId: 42 }, destructive: true },
    { name: "update_vps_reverse_dns", endpoint: "reverseDNS", args: { records: { "192_0_2_1": { delete: ["old"], target: "mail.example.org" } } }, body: { "192_0_2_1": { delete: ["old"], new: { target: "mail.example.org" } } }, destructive: true },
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
      const tool = tools.find((entry) => entry.name === item.name);
      assert.equal(tool?.annotations?.readOnlyHint, false);
      assert.equal(tool?.annotations?.destructiveHint, item.destructive);
      const result = await client.callTool({ name: item.name, arguments: { vpsID: "vps 1", ...item.args } });
      assert.notEqual(result.isError, true);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/vps/vps%201/${item.endpoint}`);
      assert.equal(requests.at(-1)?.init?.method, "POST");
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify(item.body));
    }

    assert.equal(readTools.find((tool) => tool.name === "get_vps_feature_limits")?.annotations?.readOnlyHint, true);
    const result = await readClient.callTool({ name: "get_vps_feature_limits", arguments: { vpsID: "vps 1" } });
    assert.notEqual(result.isError, true);
    assert.equal(requests.at(-1)?.url, "https://api.20i.com/vps/vps%201/limits");
    assert.equal(requests.at(-1)?.init?.method, "POST");
    assert.equal(requests.at(-1)?.init?.body, "{}");

    for (const [name, args] of [
      ["reboot_vps", { vpsID: "../bad" }],
      ["unlock_vps_vnc", { vpsID: "vps", ipAddress: "" }],
      ["set_vps_name", { vpsID: "vps", name: "x".repeat(256) }],
      ["rebuild_vps", { vpsID: "vps", vpsOSID: 1.5 }],
      ["set_vps_root_password", { vpsID: "vps", password: "" }],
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
