import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("PHP version and MySQL password updates are gated and use documented requests", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(true);
  };
  const readServer = createServer(new APIClient("test-key"), true);
  const server = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "php-db-read", version: "1.0.0" });
  const client = new Client({ name: "php-db-write", version: "1.0.0" });
  const [readA, readB] = InMemoryTransport.createLinkedPair();
  const [writeA, writeB] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "set_php_version", endpoint: "phpVersion", args: { version: "8.3" }, body: { value: "8.3" } },
    { name: "update_mysql_user_password", endpoint: "mysqlUserPassword", args: { userID: 42, password: "test-only" }, body: { user_id: 42, password: "test-only" } },
    { name: "update_custom_php_directives", endpoint: "phpConfig/config-1/updateConfig", args: { phpConfigID: "config-1", directives: { memory_limit: "256M" } }, body: { config: { memory_limit: "256M" } } },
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
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.destructiveHint, true);
      const result = await client.callTool({ name: item.name, arguments: { packageID: "pkg 1", ...item.args } });
      assert.notEqual(result.isError, true);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/package/pkg%201/web/${item.endpoint}`);
      assert.equal(requests.at(-1)?.init?.method, "POST");
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify(item.body));
    }
    for (const [name, args] of [
      ["set_php_version", { packageID: "../bad", version: "8.3" }],
      ["update_mysql_user_password", { packageID: "pkg", userID: 1.5, password: "test" }],
    ] as const) {
      const before = requests.length;
      const invalid = await client.callTool({ name, arguments: args });
      assert.equal(invalid.isError, true);
      assert.equal(requests.length, before);
    }
  } finally {
    await readClient.close();
    await readServer.close();
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
