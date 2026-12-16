import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { AddStackCPUserAllowancePackage } from "../src/tools/stackcp/add-stackcp-user-allowance-package.js";
import { CreateOrUpdateStackCPUsers } from "../src/tools/stackcp/create-or-update-stackcp-users.js";
import { GetStackCPUser } from "../src/tools/stackcp/get-stackcp-user.js";
import { ReplyToStackCPTicket } from "../src/tools/stackcp/reply-to-stackcp-ticket.js";
import { SetStackCPPasswordResetEmailTemplate } from "../src/tools/stackcp/set-stackcp-password-reset-email-template.js";
import { SendStackCPPasswordResetEmail } from "../src/tools/stackcp/send-stackcp-password-reset-email.js";
import { SendStackCPWelcomeEmail } from "../src/tools/stackcp/send-stackcp-welcome-email.js";

test("new StackCP write tools send documented requests and validate before network access", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ saved: true });
  };

  const api = new APIClient("test-key");
  const server = new McpServer({ name: "stackcp-test", version: "1.0.0" });
  for (const tool of [SetStackCPPasswordResetEmailTemplate, AddStackCPUserAllowancePackage, CreateOrUpdateStackCPUsers, ReplyToStackCPTicket, SendStackCPPasswordResetEmail, SendStackCPWelcomeEmail]) {
    tool.register(server, api);
  }

  const client = new Client({ name: "stackcp-test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const { tools } = await client.listTools();
    assert.equal(tools.length, 6);
    assert.ok(tools.every((tool) => tool.annotations?.readOnlyHint === false));

    const cases = [
      {
        name: "send_stackcp_welcome_email",
        args: { packageID: "example.org", toAddress: null },
        path: "/package/example.org/sendWelcome",
        method: "POST",
        body: { toAddress: null },
      },
      {
        name: "send_stackcp_password_reset_email",
        args: { token: "reset token", username: "user@example.org" },
        path: "/reseller/*/resetPassword?token=reset+token&username=user%40example.org",
        method: undefined,
        body: undefined,
      },
      {
        name: "set_stackcp_password_reset_email_template",
        args: { content: "Hello {{user}}" },
        path: "/reseller/*/passwordResetEmail",
        method: "POST",
        body: { content: "Hello {{user}}" },
      },
      {
        name: "add_stackcp_user_allowance_package",
        args: { allowanceID: "allowance 42", domainName: "example.org" },
        path: "/reseller/*/stackUserPackageAllowance/allowance%2042/addWeb",
        method: "POST",
        body: { domain_name: "example.org" },
      },
      {
        name: "create_or_update_stackcp_users",
        args: {
          contact: { "stack-user:1": { address: "1 Street", cc: "GB", city: "Town", email: "user@example.org", notes: "", pc: "AB1 2CD", person_name: "User", sp: "State", voice: "+44.1234567890" } },
          ftpLock: { "stack-user:1": { existing: { "lock:1": { delete: true, Ip4Address: "192.0.2.1", Ip6Address: "" } }, new: [{ Ip4Address: "198.51.100.1", Ip6Address: "" }] } },
          grantMap: { "stack-user:1": { "package:2": true, "package:3": false } },
          masterFtp: {},
          newUser: { address: "1 Street", cc: "GBR", city: "Town", email: "new@example.org", pc: "AB1 2CD", sp: "State", voice: "+44.1234567890", sendNewStackUserEmail: true },
          users: { "stack-user:1": { delete: false, password: "test-only" } },
          masterFtpAcl: { "stack-user:1": { Ip4Address: ["192.0.2.1"] } },
        },
        path: "/reseller/*/susers",
        method: "POST",
        body: {
          contact: { "stack-user:1": { address: "1 Street", cc: "GB", city: "Town", email: "user@example.org", notes: "", pc: "AB1 2CD", person_name: "User", sp: "State", voice: "+44.1234567890" } },
          ftpLock: { "stack-user:1": { existing: { "lock:1": { delete: true, Ip4Address: "192.0.2.1", Ip6Address: "" } }, new: [{ Ip4Address: "198.51.100.1", Ip6Address: "" }] } },
          grant_map: { "stack-user:1": { "package:2": true, "package:3": false } },
          masterFtp: {},
          newUser: { address: "1 Street", cc: "GBR", city: "Town", email: "new@example.org", pc: "AB1 2CD", sp: "State", voice: "+44.1234567890", sendNewStackUserEmail: true },
          users: { "stack-user:1": { delete: false, password: "test-only" } },
          masterFtpAcl: { "stack-user:1": { Ip4Address: ["192.0.2.1"] } },
        },
      },
      {
        name: "reply_to_stackcp_ticket",
        args: { stackTicketID: "ticket 1", body: "Please see update", department: "support", internal: false, status: "open" },
        path: "/reseller/*/stackTicket/ticket%201/reply",
        method: "POST",
        body: { body: "Please see update", department: "support", internal: false, status: "open" },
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
      { name: "set_stackcp_password_reset_email_template", args: {} },
      { name: "send_stackcp_password_reset_email", args: { token: "token" } },
      { name: "send_stackcp_welcome_email", args: { toAddress: "user@example.org" } },
      { name: "send_stackcp_welcome_email", args: { packageID: "../bad" } },
      { name: "add_stackcp_user_allowance_package", args: { domainName: "example.org" } },
      { name: "add_stackcp_user_allowance_package", args: { allowanceID: "../bad", domainName: "example.org" } },
      { name: "reply_to_stackcp_ticket", args: { stackTicketID: "1", body: "text", internal: false, status: "open" } },
      { name: "reply_to_stackcp_ticket", args: { stackTicketID: "1", body: "x".repeat(65001), department: "support", internal: false, status: "open" } },
      { name: "create_or_update_stackcp_users", args: { contact: {}, ftpLock: {}, grantMap: {}, masterFtp: {}, users: {} } },
      { name: "create_or_update_stackcp_users", args: { contact: {}, ftpLock: {}, grantMap: { "stack-user:1": { "package:2": "yes" } }, masterFtp: {}, newUser: { address: "", cc: "", city: "", email: "", pc: "", sp: "", voice: "" }, users: {} } },
      { name: "create_or_update_stackcp_users", args: { contact: {}, ftpLock: {}, grantMap: {}, masterFtp: {}, newUser: { address: "", cc: "", city: "", email: "", pc: "", sp: "", voice: "" }, users: {}, masterFtpAcl: { "stack-user:1": { Ip4Address: "192.0.2.1" } } } },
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

test("StackCP write tools are omitted in read-only registration mode", async () => {
  const server = new McpServer({ name: "stackcp-gating-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, [
    SetStackCPPasswordResetEmailTemplate,
    AddStackCPUserAllowancePackage,
    CreateOrUpdateStackCPUsers,
    ReplyToStackCPTicket,
    SendStackCPPasswordResetEmail,
    SendStackCPWelcomeEmail,
    GetStackCPUser,
  ]);
  const client = new Client({ name: "stackcp-gating-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name), ["get_stackcp_user"]);
  } finally {
    await client.close();
    await server.close();
  }
});
