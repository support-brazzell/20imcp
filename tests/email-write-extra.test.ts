import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { AddUpdateOrDeleteEmailObjects } from "../src/tools/email/domain/add-update-or-delete-email-objects.js";
import { CreateUpdateOrDeleteEmailDKIMSignature } from "../src/tools/email/domain/create-update-or-delete-dkim-signature.js";
import { CreateUpdateOrDeleteEmailDMARCRecord } from "../src/tools/email/domain/create-update-or-delete-dmarc-record.js";
import { GetMailboxFolderStatistics } from "../src/tools/email/domain/get-mailbox-folder-statistics.js";

const toolClasses = [CreateUpdateOrDeleteEmailDKIMSignature, CreateUpdateOrDeleteEmailDMARCRecord, GetMailboxFolderStatistics, AddUpdateOrDeleteEmailObjects];

test("new email write tools send documented requests and validate before network access", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ saved: true });
  };

  const api = new APIClient("test-key");
  const server = new McpServer({ name: "email-write-extra-test", version: "1.0.0" });
  for (const tool of toolClasses) {
    tool.register(server, api);
  }

  const client = new Client({ name: "email-write-extra-test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  const dkimSignature = {
    Canonicalization: "relaxed/simple",
    ExpiryTime: 86400000,
    Flag: "1",
    Granularity: "*",
    IsDefault: true,
    IsEnabled: true,
    IsStrict: false,
    Note: "test signature",
    Selector: "selector1",
    ServiceType: "*",
  };

  const dmarcRecord = {
    Id: 7,
    id: [1, 2],
    AggregateFeedbackAddress: "aggregate@example.org",
    DkimAlignment: "relaxed",
    DomainPolicy: "reject",
    FailureFeedbackAddress: "failure@example.org",
    IsDefault: true,
    IsEnabled: true,
    NonExistentPolicy: "none",
    PublicSuffixDomain: "u",
    ReportingFormat: "afrf",
    ReportingOptions: ["rua", "ruf"],
    Selector: "dmarc1",
    SpfAlignment: "strict",
    SubdomainPolicy: "quarantine",
    Testing: "n",
  };

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const { tools } = await client.listTools();
    assert.equal(tools.length, 4);
    assert.equal(tools.find((tool) => tool.name === "get_mailbox_folder_statistics")?.annotations?.readOnlyHint, true);
    for (const name of ["create_update_or_delete_email_dkim_signature", "create_update_or_delete_email_dmarc_record", "add_update_or_delete_email_objects"]) {
      assert.equal(tools.find((tool) => tool.name === name)?.annotations?.readOnlyHint, false, name);
    }

    const cases = [
      {
        name: "create_update_or_delete_email_dkim_signature",
        args: { packageID: "pkg 1", domain: "example.org", action: "update", body: [{ Id: 3, ...dkimSignature }] },
        path: "/package/pkg%201/email/example.org/signature",
        method: "POST",
        body: { action: "update", body: [{ Id: 3, ...dkimSignature }] },
      },
      {
        name: "create_update_or_delete_email_dkim_signature",
        args: { packageID: "pkg", domain: "example.org", action: "regenerate", body: [{ id: [4, 5], ...dkimSignature }] },
        path: "/package/pkg/email/example.org/signature",
        method: "POST",
        body: { action: "regenerate", body: [{ id: [4, 5], ...dkimSignature }] },
      },
      {
        name: "create_update_or_delete_email_dmarc_record",
        args: { packageID: "pkg 1", domain: "example.org", action: "update", body: [dmarcRecord] },
        path: "/package/pkg%201/email/example.org/dmarc",
        method: "POST",
        body: { action: "update", body: [dmarcRecord] },
      },
      {
        name: "get_mailbox_folder_statistics",
        args: { packageID: "pkg 1", domain: "example.org" },
        path: "/package/pkg%201/email/example.org/stats",
        method: undefined,
        body: undefined,
      },
      {
        name: "add_update_or_delete_email_objects",
        args: { packageID: "pkg", domain: "example.org", result: [{ action: "create", type: "mailbox", email: "user@example.org" }], name: "user@example.org" },
        path: "/package/pkg/email/example.org",
        method: "POST",
        body: { result: [{ action: "create", type: "mailbox", email: "user@example.org" }], name: "user@example.org" },
      },
      {
        name: "add_update_or_delete_email_objects",
        args: { packageID: "pkg", domain: "example.org", result: [] },
        path: "/package/pkg/email/example.org",
        method: "POST",
        body: { result: [] },
      },
    ];

    for (const item of cases) {
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true, item.name);
      const request = requests.at(-1);
      assert.equal(request?.url, `https://api.20i.com${item.path}`);
      assert.equal(request?.init?.method, item.method);
      assert.equal(request?.init?.body, item.body === undefined ? undefined : JSON.stringify(item.body));
      assert.equal(request?.init?.headers?.Authorization, "Bearer dGVzdC1rZXk=");
      if (item.body !== undefined) {
        assert.equal((request?.init?.headers as Record<string, string>)["Content-Type"], "application/json");
      }
    }

    const beforeInvalid = requests.length;
    const invalidCases = [
      { name: "create_update_or_delete_email_dkim_signature", args: {} },
      { name: "create_update_or_delete_email_dkim_signature", args: { packageID: "../bad", domain: "example.org", action: "create", body: [] } },
      { name: "create_update_or_delete_email_dkim_signature", args: { packageID: "pkg", domain: "example.org", action: "remove", body: [] } },
      { name: "create_update_or_delete_email_dkim_signature", args: { packageID: "pkg", domain: "example.org", action: "create", body: [{ Canonicalization: "relaxed/simple" }] } },
      { name: "create_update_or_delete_email_dkim_signature", args: { packageID: "pkg", domain: "example.org", action: "create", body: [{ ...dkimSignature, Id: "3" }] } },
      { name: "create_update_or_delete_email_dkim_signature", args: { packageID: "pkg", domain: "example.org", action: "create", body: [] } },
      { name: "create_update_or_delete_email_dkim_signature", args: { packageID: "pkg", domain: "example.org", action: "update", body: [{ ...dkimSignature }] } },
      { name: "create_update_or_delete_email_dkim_signature", args: { packageID: "pkg", domain: "example.org", action: "delete", body: [{ ...dkimSignature }] } },
      { name: "create_update_or_delete_email_dkim_signature", args: { packageID: "pkg", domain: "example.org", action: "regenerate", body: [{ id: [], ...dkimSignature }] } },
      { name: "create_update_or_delete_email_dmarc_record", args: { packageID: "pkg", domain: "example.org", action: "create", body: [] } },
      { name: "create_update_or_delete_email_dmarc_record", args: { packageID: "pkg", domain: "example.org", action: "update", body: [{ ...dmarcRecord, Id: undefined }] } },
      { name: "create_update_or_delete_email_dmarc_record", args: { packageID: "pkg", domain: "example.org", action: "delete", body: [{ ...dmarcRecord, Id: undefined }] } },
      { name: "create_update_or_delete_email_dmarc_record", args: { packageID: "pkg", domain: "example.org", action: "regenerate", body: [{ ...dmarcRecord, id: [] }] } },
      { name: "create_update_or_delete_email_dmarc_record", args: { packageID: "pkg", domain: "a/b", action: "create", body: [] } },
      { name: "create_update_or_delete_email_dmarc_record", args: { packageID: "pkg", domain: "example.org", action: "create" } },
      { name: "create_update_or_delete_email_dmarc_record", args: { packageID: "pkg", domain: "example.org", action: "create", body: [{ ...dmarcRecord, ReportingOptions: "rua" }] } },
      { name: "get_mailbox_folder_statistics", args: { packageID: "pkg" } },
      { name: "get_mailbox_folder_statistics", args: { packageID: "..", domain: "example.org" } },
      { name: "add_update_or_delete_email_objects", args: { packageID: "pkg", domain: "example.org", result: "nope" } },
      { name: "add_update_or_delete_email_objects", args: { packageID: "pkg", domain: "example.org", result: [], name: 5 } },
    ];
    for (const item of invalidCases) {
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.equal(result.isError, true, item.name);
    }
    assert.equal(requests.length, beforeInvalid);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("email write tools are omitted in read-only registration mode", async () => {
  const server = new McpServer({ name: "email-write-extra-gating-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, toolClasses);
  const client = new Client({ name: "email-write-extra-gating-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name), ["get_mailbox_folder_statistics"]);
  } finally {
    await client.close();
    await server.close();
  }
});
