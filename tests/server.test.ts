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
    assert.equal(tools.length, 1);
    assert.equal(tools[0].name, "get_stackcp_password_reset_email_template");
    assert.equal(tools[0].annotations?.readOnlyHint, true);

    const result = await client.callTool({ name: tools[0].name, arguments: {} });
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
