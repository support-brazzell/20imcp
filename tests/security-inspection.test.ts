import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("security inspection tools register in read-only mode and use documented routes", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ example: true });
  };
  const server = createServer(new APIClient("test-key"), true);
  const client = new Client({ name: "security-inspection", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const cases = [
    ["get_hotlink_protection", "preventHotlinking"],
    ["get_file_permission_recommendations", "filePermissions"],
    ["get_ftp_users", "ftpusers"],
    ["get_latest_malware_report", "malwareReport"],
    ["get_malware_scan_reports", "malwareScan"],
    ["get_password_protected_directories", "passwordProtection"],
    ["get_detected_software", "software"],
    ["get_software_vulnerabilities", "softwareVulnerabilities"],
    ["get_ssh_ip_addresses", "sshipaddress"],
    ["get_ssh_keys", "sshkeys"],
  ] as const;

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const tools = (await client.listTools()).tools;
    for (const [name, endpoint] of cases) {
      assert.equal(tools.find((tool) => tool.name === name)?.annotations?.readOnlyHint, true);
      const result = await client.callTool({ name, arguments: { packageID: "pkg 1" } });
      assert.notEqual(result.isError, true);
      assert.deepEqual(result.content, [{ type: "text", text: '{"example":true}' }]);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/package/pkg%201/web/${endpoint}`);
      assert.equal(requests.at(-1)?.init?.method, undefined);
      const before = requests.length;
      const invalid = await client.callTool({ name, arguments: { packageID: "../bad" } });
      assert.equal(invalid.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
