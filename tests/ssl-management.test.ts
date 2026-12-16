import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("SSL management tools are write-gated and use documented requests", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(true);
  };
  const readServer = createServer(new APIClient("test-key"), true);
  const server = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "ssl-read", version: "1.0.0" });
  const client = new Client({ name: "ssl-write", version: "1.0.0" });
  const [readA, readB] = InMemoryTransport.createLinkedPair();
  const [writeA, writeB] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "resend_ssl_approval_email", args: { certificateID: "cert 1" }, path: "/tls_certificate/cert%201/retryApproval", body: {}, destructive: false },
    { name: "remove_ssl_certificates", args: { packageID: "pkg 1", certificateIDs: ["12", "34"] }, path: "/package/pkg%201/web/certificates", body: { delete: ["12", "34"] }, destructive: true },
    { name: "set_force_https", args: { packageID: "pkg 1", enabled: false }, path: "/package/pkg%201/web/forceSSL", body: { value: false }, destructive: true },
    { name: "install_external_ssl", args: { packageID: "pkg 1", name: "example.org", certificate: "test-certificate", key: "test-key", ca: "test-ca" }, path: "/package/pkg%201/web/externalSSL", body: { name: "example.org", certificate: "test-certificate", key: "test-key", ca: "test-ca" }, destructive: true },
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
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com${item.path}`);
      assert.equal(requests.at(-1)?.init?.method, "POST");
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify(item.body));
    }

    for (const [name, args] of [
      ["remove_ssl_certificates", { packageID: "pkg", certificateIDs: ["0"] }],
      ["remove_ssl_certificates", { packageID: "pkg", certificateIDs: ["1/2"] }],
      ["install_external_ssl", { packageID: "pkg", name: "example.org", certificate: "cert", key: "", ca: "ca" }],
      ["set_force_https", { packageID: "../bad", enabled: true }],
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
