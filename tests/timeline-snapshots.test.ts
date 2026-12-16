import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("Timeline snapshot writes are gated and send validated documented bodies", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ id: "job" });
  };
  const readServer = createServer(new APIClient("test-key"), true);
  const server = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "snapshot-read", version: "1.0.0" });
  const client = new Client({ name: "snapshot-write", version: "1.0.0" });
  const [readA, readB] = InMemoryTransport.createLinkedPair();
  const [writeA, writeB] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "take_database_snapshot", args: { databaseID: "db 1" }, path: "database/db%201/takeSnapshot", body: {}, destructive: false },
    { name: "take_mailbox_snapshot", args: { mailboxID: "mail 1" }, path: "mailbox/mail%201/takeSnapshot", body: {}, destructive: false },
    { name: "take_web_snapshot", args: {}, path: "web/takeSnapshot", body: {}, destructive: false },
    { name: "restore_database_snapshot", args: { databaseID: "db 1", action: "mysqlrestore", restoreAsOf: 1700000000, restorePath: "/restore", target: "db" }, path: "database/db%201/restoreSnapshot", body: { action: "mysqlrestore", RestoreAsOf: 1700000000, RestorePath: "/restore", target: "db" }, destructive: true },
    { name: "restore_web_snapshot", args: { action: "restore", restoreAsOf: 1700000000, restorePath: "/restore" }, path: "web/restoreSnapshot", body: { action: "restore", RestoreAsOf: 1700000000, RestorePath: "/restore" }, destructive: true },
    { name: "restore_mailbox_snapshot", args: { mailboxID: "mail 1", timestamp: "2026-01-01T00:00:00Z", tempMailboxRestore: true }, path: "mailbox/mail%201/restoreSnapshot", body: { timestamp: "2026-01-01T00:00:00Z", tempMailboxRestore: true }, destructive: true },
  ];

  try {
    await readServer.connect(readB);
    await readClient.connect(readA);
    await server.connect(writeB);
    await client.connect(writeA);
    const readTools = (await readClient.listTools()).tools;
    const writeTools = (await client.listTools()).tools;

    for (const item of cases) {
      assert.equal(readTools.some((tool) => tool.name === item.name), false);
      const tool = writeTools.find((entry) => entry.name === item.name);
      assert.equal(tool?.annotations?.readOnlyHint, false);
      assert.equal(tool?.annotations?.destructiveHint, item.destructive);
      const result = await client.callTool({ name: item.name, arguments: { packageID: "pkg 1", ...item.args } });
      assert.notEqual(result.isError, true);
      assert.deepEqual(result.content, [{ type: "text", text: '{"id":"job"}' }]);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/package/pkg%201/web/timelineBackup/${item.path}`);
      assert.equal(requests.at(-1)?.init?.method, "POST");
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify(item.body));
    }

    for (const [name, args] of [
      ["take_database_snapshot", { packageID: "pkg", databaseID: "../bad" }],
      ["restore_web_snapshot", { packageID: "pkg", action: "other", restoreAsOf: 1, restorePath: "/" }],
      ["restore_database_snapshot", { packageID: "pkg", databaseID: "db", action: "restore", restoreAsOf: 1.5, restorePath: "/" }],
      ["restore_mailbox_snapshot", { packageID: "pkg", mailboxID: "mail", timestamp: "" }],
    ] as const) {
      const before = requests.length;
      const result = await client.callTool({ name, arguments: args });
      assert.equal(result.isError, true);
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
