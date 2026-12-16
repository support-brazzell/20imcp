import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("WordPress management tools are gated and send documented bodies", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(true);
  };
  const readServer = createServer(new APIClient("test-key"), true);
  const server = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "wordpress-read", version: "1.0.0" });
  const client = new Client({ name: "wordpress-write", version: "1.0.0" });
  const [readA, readB] = InMemoryTransport.createLinkedPair();
  const [writeA, writeB] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "clone_wordpress_staging", endpoint: "wordpressStaging", args: { source: "staging" }, body: { type: "staging" }, destructive: true },
    { name: "fix_wordpress_checksum", endpoint: "wordpressChecksum", args: {}, body: {}, destructive: true },
    { name: "install_wordpress_stackcache", endpoint: "wordpressInstallStackCache", args: {}, body: {}, destructive: false },
    { name: "search_replace_wordpress", endpoint: "wordpressSearchReplace", args: { search: "old", replace: "" }, body: { search: "old", replace: "" }, destructive: true },
    { name: "update_wordpress_setting", endpoint: "wordpressSettings", args: { optionName: "blogname", optionValue: "Site" }, body: { option_name: "blogname", option_value: "Site" }, destructive: true },
    { name: "remove_wordpress_staging_clone", endpoint: "wordpressStagingRemoveClone", args: { cloneID: 123 }, body: { id: 123 }, destructive: true },
    { name: "manage_wordpress_theme", endpoint: "wordpressThemes", args: { action: "remove", name: "example" }, body: { type: "remove", name: "example" }, destructive: true },
    { name: "update_wordpress_version", endpoint: "wordpressUpdate", args: {}, body: {}, destructive: true },
    { name: "manage_wordpress_user", endpoint: "wordpressUsers", args: { action: "create", user: { displayName: "Example", email: "test@example.org", login: "example", password: "test-only", roles: "subscriber" } }, body: { type: "create", user: { display_name: "Example", user_email: "test@example.org", user_login: "example", password: "test-only", roles: "subscriber" } }, destructive: true },
    { name: "manage_wordpress_user", endpoint: "wordpressUsers", args: { action: "changePassword", userID: "42", password: "test-only" }, body: { type: "changePassword", ID: "42", password: "test-only" }, destructive: true },
    { name: "manage_wordpress_user", endpoint: "wordpressUsers", args: { action: "remove", userID: "42" }, body: { type: "remove", ID: "42" }, destructive: true },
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
      assert.equal(tool?.annotations?.destructiveHint, item.destructive);
      const result = await client.callTool({ name: item.name, arguments: { packageID: "pkg 1", ...item.args } });
      assert.notEqual(result.isError, true);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/package/pkg%201/web/${item.endpoint}`);
      assert.equal(requests.at(-1)?.init?.method, "POST");
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify(item.body));
    }

    for (const [name, args] of [
      ["clone_wordpress_staging", { packageID: "pkg", source: "other" }],
      ["search_replace_wordpress", { packageID: "pkg", search: "", replace: "x" }],
      ["remove_wordpress_staging_clone", { packageID: "pkg", cloneID: 1.5 }],
      ["manage_wordpress_theme", { packageID: "../bad", action: "remove", name: "theme" }],
      ["manage_wordpress_user", { packageID: "pkg", action: "changePassword", userID: "42" }],
      ["manage_wordpress_user", { packageID: "pkg", action: "remove", userID: "42", password: "unneeded" }],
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
