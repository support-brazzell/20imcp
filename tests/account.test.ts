import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { GetAccountBalance } from "../src/tools/account/get-account-balance.js";
import { UpdateResellerSettings } from "../src/tools/account/update-reseller-settings.js";

test("reseller settings mutation is excluded when write tools are gated", async () => {
  const server = new McpServer({ name: "test-server", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, [UpdateResellerSettings, GetAccountBalance]);
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.ok(tools.some((tool) => tool.name === "get_account_balance"));
    assert.ok(!tools.some((tool) => tool.name === "update_reseller_settings"));
  } finally {
    await client.close();
    await server.close();
  }
});

test("update reseller settings validates inputs and sends the documented mutation", async () => {
  const originalFetch = globalThis.fetch;
  let request: { url: string; init?: RequestInit } | undefined;
  globalThis.fetch = async (input, init) => {
    request = { url: String(input), init };
    return Response.json(true);
  };

  const server = new McpServer({ name: "test-server", version: "1.0.0" });
  UpdateResellerSettings.register(server, new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    const tool = tools.find((item) => item.name === "update_reseller_settings");
    assert.ok(tool);
    assert.equal(tool.annotations?.readOnlyHint, false);
    assert.equal(tool.annotations?.destructiveHint, false);

    const args = {
      domainAutoRenewDefault: false,
      malwareEmails: true,
      malwareEmailsStackCpUsers: false,
      migrationCompleteEmails: true,
    };
    const result = await client.callTool({ name: tool.name, arguments: args });

    assert.notEqual(result.isError, true);
    assert.equal(request?.url, "https://api.20i.com/reseller/*");
    assert.equal(request?.init?.method, "POST");
    assert.equal(request?.init?.body, JSON.stringify(args));
    assert.deepEqual(request?.init?.headers, {
      "Content-Type": "application/json",
      Authorization: "Bearer dGVzdC1rZXk=",
    });

    for (const key of Object.keys(args)) {
      request = undefined;
      const invalidArgs = { ...args, [key]: undefined };
      const invalid = await client.callTool({ name: tool.name, arguments: invalidArgs });
      assert.equal(invalid.isError, true, key);
      assert.equal(request, undefined, `${key} validation must not make a request`);
    }

    request = undefined;
    const invalidType = await client.callTool({
      name: tool.name,
      arguments: { ...args, malwareEmails: "yes" },
    });
    assert.equal(invalidType.isError, true);
    assert.equal(request, undefined);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
