import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { ListDatabaseTimelineStorageItems } from "../src/tools/timeline/list-database-timeline-storage-items.js";
import { ListDatabaseSnapshotJobs } from "../src/tools/timeline/list-database-snapshot-jobs.js";
import { ListMailboxSnapshotJobs } from "../src/tools/timeline/list-mailbox-snapshot-jobs.js";
import { ListAllTimelineStorageItemsForPackage } from "../src/tools/timeline/list-all-timeline-storage-items-for-package.js";
import { GetYourTimelineStorageService } from "../src/tools/timeline/get-your-timeline-storage-service.js";
import { ListTimelineStorageServices } from "../src/tools/timeline/list-timeline-storage-services.js";
import { ListWebSnapshotJobs } from "../src/tools/timeline/list-web-snapshot-jobs.js";
import { GetMailboxTimelineStorageItem } from "../src/tools/timeline/get-mailbox-timeline-storage-item.js";
import { GetWebTimelineStorageItem } from "../src/tools/timeline/get-web-timeline-storage-item.js";
import { GetTimelineStorageSiteItem } from "../src/tools/timeline/get-timeline-storage-site-item.js";

const toolsToTest = [
  ListDatabaseTimelineStorageItems, ListDatabaseSnapshotJobs, ListMailboxSnapshotJobs,
  ListAllTimelineStorageItemsForPackage, GetYourTimelineStorageService, ListTimelineStorageServices,
  ListWebSnapshotJobs, GetMailboxTimelineStorageItem, GetWebTimelineStorageItem, GetTimelineStorageSiteItem,
];

test("Timeline read tools use documented GET routes and validate path IDs before network access", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({});
  };

  const server = new McpServer({ name: "timeline-test", version: "1.0.0" });
  for (const tool of toolsToTest) tool.register(server, new APIClient("test-key"));
  const client = new Client({ name: "timeline-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const listed = await client.listTools();
    assert.equal(listed.tools.length, 10);
    assert.ok(listed.tools.every((tool) => tool.annotations?.readOnlyHint === true));

    const cases = [
      ["list_database_timeline_storage_items", { packageID: "pkg", databaseID: "db 1" }, "/package/pkg/web/timelineBackup/database/db%201"],
      ["list_database_snapshot_jobs", { packageID: "pkg", databaseID: "db" }, "/package/pkg/web/timelineBackup/database/db/jobs"],
      ["list_mailbox_snapshot_jobs", { packageID: "pkg", mailboxID: "mb" }, "/package/pkg/web/timelineBackup/mailbox/mb/jobs"],
      ["list_all_timeline_storage_items_for_package", { packageID: "pkg" }, "/package/pkg/web/timelineStorages"],
      ["get_timeline_storage_site_item", { packageID: "pkg" }, "/package/pkg/web/timelineBackup"],
      ["get_your_timeline_storage_service", { resellerID: "*" }, "/reseller/*/timelineStorage"],
      ["list_timeline_storage_services", {}, "/timeline_storage"],
      ["list_web_snapshot_jobs", { packageID: "pkg" }, "/package/pkg/web/timelineBackup/web/jobs"],
      ["get_mailbox_timeline_storage_item", { packageID: "pkg", mailboxID: "mb" }, "/package/pkg/web/timelineBackup/mailbox/mb"],
      ["get_web_timeline_storage_item", { packageID: "pkg" }, "/package/pkg/web/timelineBackup/web"],
    ] as const;

    for (const [name, args, path] of cases) {
      const result = await client.callTool({ name, arguments: args });
      assert.notEqual(result.isError, true, name);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com${path}`);
      assert.equal(requests.at(-1)?.init?.method, undefined);
    }

    const beforeInvalid = requests.length;
    for (const [name, args] of [
      ["list_database_timeline_storage_items", { packageID: "../bad", databaseID: "db" }],
      ["list_web_snapshot_jobs", {}],
      ["get_mailbox_timeline_storage_item", { packageID: "pkg", mailboxID: "a/b" }],
    ] as const) {
      assert.equal((await client.callTool({ name, arguments: args })).isError, true);
    }
    assert.equal(requests.length, beforeInvalid);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("Timeline read tools remain available in read-only registration mode", async () => {
  const server = new McpServer({ name: "timeline-gating-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, toolsToTest);
  const client = new Client({ name: "timeline-gating-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    assert.equal((await client.listTools()).tools.length, 10);
  } finally {
    await client.close();
    await server.close();
  }
});
