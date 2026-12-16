import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("email read operations register in read-only mode and use their documented paths", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ result: "example" });
  };
  const server = createServer(new APIClient("test-key"), true);
  const client = new Client({ name: "email-read-test", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const domainArgs = { packageID: "pkg 1", domain: "example.org" };
  const cases = [
    ["get_email_autoresponders", domainArgs, "/package/pkg%201/email/example.org/responder"],
    ["get_email_dkim_signatures", domainArgs, "/package/pkg%201/email/example.org/signature"],
    ["get_email_dmarc_records", domainArgs, "/package/pkg%201/email/example.org/dmarc"],
    ["get_email_blacklist", domainArgs, "/package/pkg%201/email/example.org/spamPolicyListBlacklist"],
    ["get_email_whitelist", domainArgs, "/package/pkg%201/email/example.org/spamPolicyListWhitelist"],
    ["get_email_spam_thresholds", domainArgs, "/package/pkg%201/email/example.org/domain"],
    ["get_email_domain_aliases", domainArgs, "/package/pkg%201/email/example.org/domainAlias"],
    ["get_domain_email_forwarders", domainArgs, "/package/pkg%201/email/example.org/forwarder"],
    ["get_mailbox_forwarders", domainArgs, "/package/pkg%201/email/example.org/mailForwarders"],
    ["get_domain_mailboxes", domainArgs, "/package/pkg%201/email/example.org/mailbox"],
    ["get_email_domain_configuration", domainArgs, "/package/pkg%201/email/example.org"],
    ["get_package_email_forwarders", { packageID: "pkg 1" }, "/package/pkg%201/allMailForwarders"],
    ["list_mailbox_quota_addons", {}, "/mailbox_quota_addon"],
    ["get_mailbox_quota_addon", { addonID: "123" }, "/mailbox_quota_addon/123"],
    ["list_premium_mailboxes", {}, "/premium_mailbox"],
    ["get_premium_mailbox", { mailboxID: "456" }, "/premium_mailbox/456"],
  ] as const;

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const tools = (await client.listTools()).tools;

    for (const [name, args, path] of cases) {
      assert.equal(tools.find((tool) => tool.name === name)?.annotations?.readOnlyHint, true, name);
      const result = await client.callTool({ name, arguments: args });
      assert.notEqual(result.isError, true, name);
      assert.deepEqual(result.content, [{ type: "text", text: '{"result":"example"}' }]);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com${path}`);
      assert.equal(requests.at(-1)?.init?.method, undefined);
    }

    for (const [name, args] of [
      ["get_email_autoresponders", { packageID: "../bad", domain: "example.org" }],
      ["get_email_dmarc_records", { packageID: "pkg", domain: "a/b" }],
      ["get_email_domain_configuration", { packageID: "pkg" }],
      ["get_mailbox_quota_addon", { addonID: "../bad" }],
      ["get_premium_mailbox", { mailboxID: "" }],
    ] as const) {
      const before = requests.length;
      const result = await client.callTool({ name, arguments: args });
      assert.equal(result.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
