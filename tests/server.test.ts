import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createServer, registerTools } from "../src/server.js";
import { Tool } from "../src/tool.js";

class TestWriteTool extends Tool {
  protected readonly name = "test_write";
  protected readonly config = {};

  protected async execute() {
    return { content: [{ type: "text" as const, text: "write" }] };
  }
}

class TestReadTool extends Tool {
  static readonly readOnly = true;
  protected readonly name = "test_read";
  protected readonly config = {};

  protected async execute() {
    return { content: [{ type: "text" as const, text: "read" }] };
  }
}

for (const readOnly of [true, false]) {
  test(`registers tools with read-only mode ${readOnly}`, async () => {
    const server = new McpServer({ name: "test-server", version: "1.0.0" });
    registerTools(server, new APIClient("test-key"), readOnly, [TestWriteTool, TestReadTool]);
    const client = new Client({ name: "test-client", version: "1.0.0" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    try {
      await server.connect(serverTransport);
      await client.connect(clientTransport);
      const { tools } = await client.listTools();
      assert.deepEqual(tools.map((tool) => tool.name), readOnly ? ["test_read"] : ["test_write", "test_read"]);

      if (readOnly) {
        const result = await client.callTool({ name: "test_write", arguments: {} });
        assert.equal(result.isError, true);
      } else {
        const result = await client.callTool({ name: "test_write", arguments: {} });
        assert.deepEqual(result.content, [{ type: "text", text: "write" }]);
      }
    } finally {
      await client.close();
      await server.close();
    }
  });
}

test("exposes the StackCP password reset template over MCP", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    assert.equal(String(input), "https://api.20i.com/reseller/*/passwordResetEmail");
    assert.deepEqual(init?.headers, { Authorization: "Bearer dGVzdC1rZXk=" });
    return Response.json("Reset your password");
  };

  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const { tools } = await client.listTools();
    const tool = tools.find((item) => item.name === "get_stackcp_password_reset_email_template");
    assert.ok(tool);
    assert.equal(tool.annotations?.readOnlyHint, true);

    const result = await client.callTool({ name: tool.name, arguments: {} });
    assert.deepEqual(result.content, [{ type: "text", text: "Reset your password" }]);
    assert.notEqual(result.isError, true);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("reports an invalid template response as a tool error", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ unexpected: true });

  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const result = await client.callTool({ name: "get_stackcp_password_reset_email_template", arguments: {} });
    assert.equal(result.isError, true);
    assert.deepEqual(result.content, [{ type: "text", text: "20i returned an invalid password reset email template" }]);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("StackCP read-only tools use the documented routes and return JSON", async () => {
  const cases = [
    { name: "list_stackcp_users_for_domain", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/stackUserList" },
    { name: "list_stackcp_users_for_package", args: { packageId: "123" }, path: "/package/123/stackUserList" },
    { name: "get_stackcp_user", args: { stackUserId: "a b" }, path: "/reseller/*/stackUser/a%20b" },
    { name: "get_stackcp_user_ftp_locks", args: { stackUserId: "123" }, path: "/reseller/*/stackUser/123/ftpLocks" },
    { name: "get_stackcp_user_grants", args: { stackUserId: "123" }, path: "/reseller/*/stackUser/123/grants" },
    { name: "list_stackcp_tickets", args: {}, path: "/reseller/*/stackTicket" },
    { name: "get_stackcp_ticket_configuration", args: {}, path: "/reseller/*/stackTicket/configuration" },
    { name: "get_stackcp_ticket", args: { stackTicketId: "123" }, path: "/reseller/*/stackTicket/123" },
    { name: "get_stackcp_user_configuration", args: { topLevel: true, skipUserDetail: false }, path: "/reseller/*/susers?topLevel=true&skipUserDetail=false" },
    { name: "check_stackcp_user_exists", args: { email: "user@example.com" }, path: "/reseller/*/explicitStackUserCheck" },
  ];

  const originalFetch = globalThis.fetch;
  let request: { url: string; init?: RequestInit } | undefined;
  globalThis.fetch = async (input, init) => {
    request = { url: String(input), init };
    return Response.json({ result: "example" });
  };
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.equal(tools.length, cases.length + 1);

    for (const item of cases) {
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      request = undefined;
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true, item.name);
      assert.deepEqual(result.content, [{ type: "text", text: JSON.stringify({ result: "example" }) }]);
      assert.equal(request?.url, `https://api.20i.com${item.path}`, item.name);
      if (item.name === "check_stackcp_user_exists") {
        assert.equal(request?.init?.method, "POST");
        assert.equal(request?.init?.body, JSON.stringify({ email: "user@example.com" }));
      } else {
        assert.equal(request?.init?.method, undefined);
      }
    }

    for (const stackUserId of ["", "..", "../grants", "\\example"]) {
      request = undefined;
      const result = await client.callTool({ name: "get_stackcp_user", arguments: { stackUserId } });
      assert.equal(result.isError, true);
      assert.equal(request, undefined);
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
