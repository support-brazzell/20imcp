import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("Easy Builder and reinstall tools are gated and use documented bodies", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(true);
  };
  const readServer = createServer(new APIClient("test-key"), true);
  const server = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "easy-builder-read", version: "1.0.0" });
  const client = new Client({ name: "easy-builder-write", version: "1.0.0" });
  const [readA, readB] = InMemoryTransport.createLinkedPair();
  const [writeA, writeB] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "delete_easy_builder_instance", endpoint: "easyBuilderInstanceDelete", args: { instanceID: "123" }, body: { instanceId: "123" } },
    { name: "install_easy_builder_instance", endpoint: "easyBuilderInstanceInstall", args: { instanceID: "123", subdirectory: "site" }, body: { instanceId: "123", subdirectory: "site" } },
    { name: "set_easy_builder_theme", endpoint: "easyBuilderTheme", args: { instanceID: "123", themeName: "test" }, body: { instanceId: "123", themeName: "test" } },
    { name: "reinstall_package_software", endpoint: "reinstall", args: { staging: true }, body: { staging: "1" } },
    { name: "reinstall_package_software", endpoint: "reinstall", args: {}, body: {} },
    { name: "install_one_click_application", endpoint: "oneclick", args: { domain: "example.org", httpsDomain: "example.org", oneclick: "wordpress", directory: "site", installInput: { example: "value" } }, body: { domain: "example.org", httpsDomain: "example.org", oneclick: "wordpress", directory: "site", installInput: { example: "value" } } },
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
    const before = requests.length;
    const invalid = await client.callTool({ name: "install_easy_builder_instance", arguments: { packageID: "pkg", instanceID: "123", subdirectory: "../outside" } });
    assert.equal(invalid.isError, true);
    assert.equal(requests.length, before);
  } finally {
    await readClient.close();
    await readServer.close();
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
