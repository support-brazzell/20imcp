import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { DeleteInstalledApplication } from "../src/tools/applications/installed-applications/delete-installed-application.js";
import { SetInstalledApplicationEnvironment } from "../src/tools/applications/installed-applications/set-installed-application-environment.js";
import { AddInstalledApplication } from "../src/tools/applications/installed-applications/add-installed-application.js";
import { UpdateInstalledApplication } from "../src/tools/applications/installed-applications/update-installed-application.js";

test("application mutations use documented POST action keys and require valid inputs", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ ok: true });
  };

  const api = new APIClient("test-key");
  const server = new McpServer({ name: "applications-test", version: "1.0.0" });
  DeleteInstalledApplication.register(server, api);
  SetInstalledApplicationEnvironment.register(server, api);
  AddInstalledApplication.register(server, api);
  UpdateInstalledApplication.register(server, api);

  const client = new Client({ name: "applications-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const { tools } = await client.listTools();
    assert.equal(tools.find((tool) => tool.name === "delete_installed_application")?.annotations?.readOnlyHint, false);
    assert.equal(tools.find((tool) => tool.name === "delete_installed_application")?.annotations?.destructiveHint, true);
    assert.equal(tools.find((tool) => tool.name === "set_installed_application_environment")?.annotations?.readOnlyHint, false);

    const deleted = await client.callTool({
      name: "delete_installed_application",
      arguments: { packageID: "pkg 1", applicationID: "app-2" },
    });
    assert.notEqual(deleted.isError, true);

    const changed = await client.callTool({
      name: "set_installed_application_environment",
      arguments: { packageID: "pkg 1", applicationID: "app-2", environment: "production" },
    });
    assert.notEqual(changed.isError, true);

    const application = { domain: "example.org", environment: "production", interpreter: "node", mode: "production", name: "app", path: "/app", script: "index.js", typeCode: "node" };
    const added = await client.callTool({ name: "add_installed_application", arguments: { packageID: "pkg 1", ...application } });
    assert.notEqual(added.isError, true);
    const updated = await client.callTool({ name: "update_installed_application", arguments: { packageID: "pkg 1", applicationID: "app-2", ...application } });
    assert.notEqual(updated.isError, true);

    assert.deepEqual(requests.map(({ url, init }) => ({
      url,
      method: init?.method,
      body: init?.body,
    })), [
      {
        url: "https://api.20i.com/package/pkg%201/web/installedApplications",
        method: "POST",
        body: JSON.stringify({ delete: { id: "app-2" } }),
      },
      {
        url: "https://api.20i.com/package/pkg%201/web/installedApplications",
        method: "POST",
        body: JSON.stringify({ setEnv: { id: "app-2", environment: "production" } }),
      },
      {
        url: "https://api.20i.com/package/pkg%201/web/installedApplications",
        method: "POST",
        body: JSON.stringify({ add: application }),
      },
      {
        url: "https://api.20i.com/package/pkg%201/web/installedApplications",
        method: "POST",
        body: JSON.stringify({ update: { id: "app-2", ...application } }),
      },
    ]);

    for (const [name, arguments_] of [
      ["delete_installed_application", { packageID: "../bad", applicationID: "app-2" }],
      ["delete_installed_application", { packageID: "123", applicationID: "" }],
      ["set_installed_application_environment", { packageID: "123", applicationID: "app-2", environment: "" }],
      ["set_installed_application_environment", { packageID: "123", applicationID: "../bad", environment: "prod" }],
      ["add_installed_application", { packageID: "123", ...application, path: "/../secret" }],
      ["update_installed_application", { packageID: "123", applicationID: "", ...application }],
    ] as const) {
      const count = requests.length;
      const result = await client.callTool({ name, arguments: arguments_ });
      assert.equal(result.isError, true);
      assert.equal(requests.length, count, "invalid input must not make a network request");
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
