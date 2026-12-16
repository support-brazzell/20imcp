import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { AssignPackageToWebsiteTurbo } from "../src/tools/website-turbo/assign-package.js";
import { GetWebsiteTurboService } from "../src/tools/website-turbo/get-website-turbo-service.js";
import { ListWebsiteTurboServices } from "../src/tools/website-turbo/list-website-turbo-services.js";
import { UnassignPackageFromWebsiteTurbo } from "../src/tools/website-turbo/unassign-package.js";

async function withClient(
  tools: Array<typeof AssignPackageToWebsiteTurbo | typeof GetWebsiteTurboService | typeof ListWebsiteTurboServices | typeof UnassignPackageFromWebsiteTurbo>,
  readOnly: boolean,
  run: (client: Client) => Promise<void>,
) {
  const server = new McpServer({ name: "turbo-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), readOnly, tools);
  const client = new Client({ name: "turbo-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    await run(client);
  } finally {
    await client.close();
    await server.close();
  }
}

test("Website Turbo assignment uses the documented POST path and body", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ success: true });
  };

  try {
    await withClient([AssignPackageToWebsiteTurbo], false, async (client) => {
      const { tools } = await client.listTools();
      const tool = tools.find((item) => item.name === "assign_package_to_website_turbo");
      assert.ok(tool);
      assert.equal(tool.annotations?.readOnlyHint, false);
      assert.equal(tool.annotations?.destructiveHint, false);

      await client.callTool({
        name: tool.name,
        arguments: { websiteTurboID: "turbo 1", packageID: "package-2" },
      });

      assert.equal(requests[0]?.url, "https://api.20i.com/website_turbo/turbo%201/assignPackage");
      assert.equal(requests[0]?.init?.method, "POST");
      assert.equal(requests[0]?.init?.body, JSON.stringify({ packageId: "package-2" }));

      for (const args of [
        { websiteTurboID: "turbo-1" },
        { websiteTurboID: "turbo-1", packageID: "../invalid" },
        { websiteTurboID: "../invalid", packageID: "package-2" },
      ]) {
        const before = requests.length;
        const result = await client.callTool({ name: tool.name, arguments: args });
        assert.equal(result.isError, true);
        assert.equal(requests.length, before);
      }
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Website Turbo assignment is gated in read-only mode while reads remain", async () => {
  await withClient(
    [AssignPackageToWebsiteTurbo, UnassignPackageFromWebsiteTurbo, GetWebsiteTurboService, ListWebsiteTurboServices],
    true,
    async (client) => {
      const { tools } = await client.listTools();
      assert.deepEqual(
        tools.map((tool) => tool.name).sort(),
        ["get_website_turbo_service", "list_website_turbo_services"],
      );
      assert.equal(AssignPackageToWebsiteTurbo.readOnly, false);
    },
  );
});

test("Website Turbo unassignment uses the documented POST route", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(true);
  };

  try {
    await withClient([UnassignPackageFromWebsiteTurbo], false, async (client) => {
      const tool = (await client.listTools()).tools[0];
      assert.equal(tool?.annotations?.destructiveHint, true);
      const result = await client.callTool({ name: "unassign_package_from_website_turbo", arguments: { websiteTurboID: "turbo 1" } });
      assert.notEqual(result.isError, true);
      assert.equal(requests[0]?.url, "https://api.20i.com/website_turbo/turbo%201/unAssignPackage");
      assert.equal(requests[0]?.init?.method, "POST");
      assert.equal(requests[0]?.init?.body, "{}");
      const invalid = await client.callTool({ name: "unassign_package_from_website_turbo", arguments: { websiteTurboID: "../bad" } });
      assert.equal(invalid.isError, true);
      assert.equal(requests.length, 1);
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
