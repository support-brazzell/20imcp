import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("billable renewal tools are write-gated and use documented requests", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(true);
  };
  const readServer = createServer(new APIClient("test-key"), true);
  const server = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "renewal-read", version: "1.0.0" });
  const client = new Client({ name: "renewal-write", version: "1.0.0" });
  const [readA, readB] = InMemoryTransport.createLinkedPair();
  const [writeA, writeB] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "renew_domain", endpoint: "renewDomain", args: { name: "example.org", years: 1, renewPrivacy: true }, body: { name: "example.org", years: 1, renewPrivacy: true } },
    { name: "renew_mssql", endpoint: "renewMssql", args: { databaseID: "db" }, body: { id: "db" } },
    { name: "renew_premium_mailbox", endpoint: "renewPremiumMailbox", args: { mailboxID: "mail" }, body: { id: "mail" } },
    { name: "renew_ssl_certificate", endpoint: "renewTlsCertificate", args: { certificateID: "cert", periodMonths: 12 }, body: { id: "cert", periodMonths: 12 } },
    { name: "renew_vps", endpoint: "renewVPS", args: { vpsID: "vps", periodMonths: 1 }, body: { id: "vps", periodMonths: 1 } },
    { name: "order_mssql", endpoint: "addMssql", args: {}, body: {} },
    { name: "order_website_turbo_credits", endpoint: "addWebsiteTurboCredits", args: { quantity: 2 }, body: { quantity: 2 } },
    { name: "order_vps", endpoint: "addVPS", args: { name: "server", location: "loc", os: "linux", periodMonths: 1, type: "vps-e" }, body: { configuration: { Name: "server", location: "loc" }, options: { os: "linux" }, periodMonths: 1, type: "vps-e" } },
    { name: "order_managed_vps", endpoint: "addManagedVps", args: { name: "server", applicationID: "app", location: "loc", os: "linux", periodMonths: 12, type: "managed" }, body: { configuration: { Name: "server", ApplicationId: "app", location: "loc" }, options: { os: "linux" }, periodMonths: 12, type: "managed" } },
    { name: "order_premium_mailbox", endpoint: "addPremiumMailbox", args: { mailboxID: "m1", local: "user", domain: "example.org", forUser: "stack-user:1" }, body: { configuration: { id: "m1", local: "user", domain: "example.org" }, forUser: "stack-user:1" } },
    { name: "order_mailbox_quota_addon", endpoint: "addMailboxQuotaAddon", args: { mailboxID: "m1", local: "user", domain: "example.org", mailbox: "user@example.org", owner: "stack-user:1" }, body: { mailbox: "user@example.org", configuration: { id: "m1", local: "user", domain: "example.org", forUser: "stack-user:1" } } },
    { name: "register_domain", endpoint: "addDomain", args: { name: "example.org", privacyService: false, contact: { address: "Address", cc: "US", city: "City", email: "test@example.org", name: "Test", organisation: "", pc: "12345", telephone: "+1.5555555555" } }, body: { name: "example.org", contact: { address: "Address", cc: "US", city: "City", email: "test@example.org", name: "Test", organisation: "", pc: "12345", telephone: "+1.5555555555" }, privacyService: false } },
    { name: "transfer_domain", endpoint: "transferDomain", args: { name: "example.org", years: 0, privacyService: false, authCode: "test-only", contact: { address: "Address", cc: "US", city: "City", email: "test@example.org", name: "Test", organisation: "", pc: "12345", telephone: "+1.5555555555" } }, body: { name: "example.org", years: 0, contact: { address: "Address", cc: "US", city: "City", email: "test@example.org", name: "Test", organisation: "", pc: "12345", telephone: "+1.5555555555" }, privacyService: false, authcode: "test-only" } },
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
      assert.match(tool?.description ?? "", /charg/i);
      const result = await client.callTool({ name: item.name, arguments: { resellerID: "*", ...item.args } });
      assert.notEqual(result.isError, true);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/reseller/*/${item.endpoint}`);
      assert.equal(requests.at(-1)?.init?.method, "POST");
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify(item.body));
    }
    const before = requests.length;
    const invalid = await client.callTool({ name: "renew_vps", arguments: { resellerID: "*", vpsID: "vps", periodMonths: 0 } });
    assert.equal(invalid.isError, true);
    assert.equal(requests.length, before);
    assert.equal(readTools.some((tool) => tool.name === "set_nominet_brand"), false);
    const brand = await client.callTool({ name: "set_nominet_brand", arguments: { resellerID: "*", action: "u", email: "support@example.org" } });
    assert.notEqual(brand.isError, true);
    assert.equal(requests.at(-1)?.url, "https://api.20i.com/reseller/*/nominetBrand");
    assert.equal(requests.at(-1)?.init?.body, JSON.stringify({ nominetReseller: "u", ukResellerEmail: "support@example.org" }));
  } finally {
    await readClient.close();
    await readServer.close();
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
