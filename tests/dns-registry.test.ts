import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { getConfig } from "../src/config.js";
import { createServer } from "../src/server.js";

test("global registry gates DNS writes and side-effecting GETs using configuration", async () => {
  const originalKey = process.env.TWENTYI_API_KEY;
  const originalMode = process.env.TWENTYI_READ_ONLY;
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  const writes = [
    { name: "add_office_365_dns", invalid: { packageID: "pkg", domainID: "example.org", conflictPolicy: "invalid" } },
    { name: "update_domain_nameservers", invalid: { packageID: "pkg", domainID: "example.org", nameservers: ["NS.EXAMPLE."], oldNameservers: ["ns.example"] } },
    { name: "update_domain_dns", invalid: { packageID: "pkg", domainID: "example.org", deleteRecordIDs: [], newRecords: { A: [{ host: "@" }] } } },
    { name: "add_google_apps_dns", invalid: { packageID: "pkg", domainID: "example.org", conflictPolicy: "invalid" } },
    { name: "add_google_apps_mail_dns", invalid: { packageID: "pkg", domainID: "example.org", conflictPolicy: "invalid" } },
    { name: "set_virtual_nameserver_domain", invalid: { resellerID: "*", name: "" } },
    { name: "send_stackcp_password_reset_email", invalid: {} },
  ];
  const reads = [
    "check_maximum_nameservers", "list_virtual_nameserver_services", "retrieve_virtual_nameserver_details",
    "get_office_365_dns", "get_package_default_dns", "get_domain_default_dns",
    "get_domain_dns", "get_domain_dnssec_status", "get_google_apps_dns", "get_google_apps_mail_dns", "get_domain_nameservers",
  ];

  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(true);
  };

  try {
    process.env.TWENTYI_API_KEY = "test-key";
    for (const mode of [undefined, "true", "false"]) {
      if (mode === undefined) delete process.env.TWENTYI_READ_ONLY;
      else process.env.TWENTYI_READ_ONLY = mode;

      const { readOnly } = getConfig();
      const server = createServer(new APIClient("test-key"), readOnly);
      const client = new Client({ name: "dns-registry-test", version: "1.0.0" });
      const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

      try {
        await server.connect(serverTransport);
        await client.connect(clientTransport);
        const { tools } = await client.listTools();
        assert.equal(tools.some((tool) => tool.name === "set_domain_dnssec_status"), false);
        const excluded = await client.callTool({ name: "set_domain_dnssec_status", arguments: { packageID: "pkg", domainID: "example.org" } });
        assert.equal(excluded.isError, true);
        assert.equal(requests.length, 0);
        for (const name of reads) assert.ok(tools.some((tool) => tool.name === name), name);

        for (const { name, invalid } of writes) {
          assert.equal(tools.some((tool) => tool.name === name), mode === "false", `${mode}: ${name}`);
          const before = requests.length;
          const result = await client.callTool({ name, arguments: invalid });
          assert.equal(result.isError, true, `${mode}: ${name}`);
          assert.equal(requests.length, before, `${mode}: ${name} made a request`);
        }
      } finally {
        await client.close();
        await server.close();
      }
    }
  } finally {
    if (originalKey === undefined) delete process.env.TWENTYI_API_KEY;
    else process.env.TWENTYI_API_KEY = originalKey;
    if (originalMode === undefined) delete process.env.TWENTYI_READ_ONLY;
    else process.env.TWENTYI_READ_ONLY = originalMode;
    globalThis.fetch = originalFetch;
  }
});
