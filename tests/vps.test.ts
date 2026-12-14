import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { GetVPS } from "../src/tools/vps/get-vps.js";
import { GetVPSAddon } from "../src/tools/vps/get-vps-addon.js";
import { GetVPSCpanel } from "../src/tools/vps/get-vps-cpanel.js";
import { GetVPSName } from "../src/tools/vps/get-vps-name.js";
import { GetVPSReverseDNS } from "../src/tools/vps/get-vps-reverse-dns.js";
import { GetVPSVNC } from "../src/tools/vps/get-vps-vnc.js";
import { ListVPS } from "../src/tools/vps/list-vps.js";
import { ListVPSBackups } from "../src/tools/vps/list-vps-backups.js";
import { ListVPSDisks } from "../src/tools/vps/list-vps-disks.js";
import { ListVPSOperatingSystems } from "../src/tools/vps/list-vps-operating-systems.js";

const readTools = [
  GetVPS, GetVPSAddon, GetVPSCpanel, GetVPSName, GetVPSReverseDNS,
  GetVPSVNC, ListVPS, ListVPSBackups, ListVPSDisks, ListVPSOperatingSystems,
];

async function withClient(run: (client: Client) => Promise<void>, readOnly = false) {
  const server = new McpServer({ name: "vps-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), readOnly, readTools);
  const client = new Client({ name: "vps-client", version: "1.0.0" });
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

test("VPS read tools register in read-only mode and use documented GET routes", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; method?: string }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), method: init?.method });
    return Response.json({});
  };

  try {
    await withClient(async (client) => {
      const { tools } = await client.listTools();
      assert.equal(tools.length, readTools.length);
      for (const tool of tools) assert.equal(tool.annotations?.readOnlyHint, true);

      const calls: Array<[string, Record<string, string>, string]> = [
        ["list_vps", {}, "/vps"],
        ["get_vps", { vpsID: "v-1" }, "/vps/v-1"],
        ["get_vps_addon", { vpsID: "v-1", addonID: "a-2" }, "/vps/v-1/addon/a-2"],
        ["list_vps_backups", { vpsID: "v-1" }, "/vps/v-1/backups"],
        ["get_vps_cpanel", { vpsID: "v-1" }, "/vps/v-1/cpanel"],
        ["list_vps_disks", { vpsID: "v-1" }, "/vps/v-1/disk"],
        ["get_vps_reverse_dns", { vpsID: "v-1" }, "/vps/v-1/reverseDNS"],
        ["get_vps_name", { vpsID: "v-1" }, "/vps/v-1/name"],
        ["list_vps_operating_systems", { vpsID: "v-1" }, "/vps/v-1/rebuildOperatingSystems"],
        ["get_vps_vnc", { vpsID: "v-1" }, "/vps/v-1/vnc"],
      ];
      for (const [name, args] of calls) {
        const result = await client.callTool({ name, arguments: args });
        assert.notEqual(result.isError, true);
      }
      assert.deepEqual(requests.map((request) => [request.url, request.method]), calls.map(([, , path]) => [
        `https://api.20i.com${path}`, undefined,
      ]));

      const invalid = await client.callTool({ name: "get_vps_addon", arguments: { vpsID: "../x", addonID: "a" } });
      assert.equal(invalid.isError, true);
      assert.equal(requests.length, calls.length);
    }, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
