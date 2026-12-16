import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { ListVPSBackups } from "../src/tools/vps/list-vps-backups.js";
import { UpdateVPSBackupSettings } from "../src/tools/vps/control/update-vps-backup-settings.js";

test("Update VPS Backup Settings sends the documented request and validates before network access", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ updated: true });
  };

  const api = new APIClient("test-key");
  const server = new McpServer({ name: "wordpress-vps-extra-test", version: "1.0.0" });
  UpdateVPSBackupSettings.register(server, api);

  const client = new Client({ name: "wordpress-vps-extra-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const { tools } = await client.listTools();
    assert.equal(tools.length, 1);
    assert.equal(tools[0].name, "update_vps_backup_settings");
    assert.equal(tools[0].annotations?.readOnlyHint, false);

    // Values are arbitrary JSON because the docs type each entry as "anything".
    const settings = {
      "backup:1": { enabled: true, retain: 3 },
      "backup:2": { retain: 7, schedule: null },
    };
    const result = await client.callTool({
      name: "update_vps_backup_settings",
      arguments: { vpsID: "vps 1", settings },
    });
    assert.notEqual(result.isError, true);

    const request = requests.at(-1);
    assert.equal(request?.url, "https://api.20i.com/vps/vps%201/backups");
    assert.equal(request?.init?.method, "POST");
    assert.equal(request?.init?.body, JSON.stringify(settings));
    assert.equal(request?.init?.headers?.Authorization, "Bearer dGVzdC1rZXk=");
    assert.equal((request?.init?.headers as Record<string, string>)["Content-Type"], "application/json");

    const beforeInvalid = requests.length;
    const invalidCases = [
      { name: "update_vps_backup_settings", args: { vpsID: "1" } },
      { name: "update_vps_backup_settings", args: { settings: { "backup:1": {} } } },
      { name: "update_vps_backup_settings", args: { vpsID: "../bad", settings: { "backup:1": {} } } },
      { name: "update_vps_backup_settings", args: { vpsID: "1", settings: [] } },
      { name: "update_vps_backup_settings", args: { vpsID: "1", settings: { "": {} } } },
    ];
    for (const item of invalidCases) {
      const invalid = await client.callTool({ name: item.name, arguments: item.args });
      assert.equal(invalid.isError, true, JSON.stringify(item.args));
    }
    assert.equal(requests.length, beforeInvalid);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("Update VPS Backup Settings is omitted in read-only registration mode", async () => {
  const server = new McpServer({ name: "wordpress-vps-extra-gating-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, [UpdateVPSBackupSettings, ListVPSBackups]);
  const client = new Client({ name: "wordpress-vps-extra-gating-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name), ["list_vps_backups"]);
  } finally {
    await client.close();
    await server.close();
  }
});
