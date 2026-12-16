import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("security management tools are write-gated and send documented bodies", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(true);
  };
  const readServer = createServer(new APIClient("test-key"), true);
  const server = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "security-read", version: "1.0.0" });
  const client = new Client({ name: "security-write", version: "1.0.0" });
  const [readA, readB] = InMemoryTransport.createLinkedPair();
  const [writeA, writeB] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "request_malware_scan", endpoint: "malwareScan", args: {}, body: { LockState: "new" }, destructive: false },
    { name: "update_ssh_ip_addresses", endpoint: "sshipaddress", args: { add: "192.0.2.1", delete: "192.0.2.2" }, body: { add: "192.0.2.1", delete: "192.0.2.2" }, destructive: true },
    { name: "update_ssh_keys", endpoint: "sshkeys", args: { add: [{ handle: "key1", key: "ssh-ed25519 example" }], delete: ["old"] }, body: { add: [{ handle: "key1", key: "ssh-ed25519 example" }], delete: ["old"] }, destructive: true },
    { name: "set_hotlink_protection", endpoint: "preventHotlinking", args: { allowDirect: true, allowedHostnames: ["example.org"], redirectURL: "", extensions: ["png"] }, body: { AllowDirect: true, AllowedHostnames: ["example.org"], RedirectURL: "", Extensions: ["png"] }, destructive: true },
    { name: "set_hotlink_protection", endpoint: "preventHotlinking", args: { clear: true }, body: { clear: true }, destructive: true },
    { name: "set_file_permissions", endpoint: "filePermissions", args: { permissionCheckID: 42, files: { file: "public_html/test", perms: 644 } }, body: { permissionCheckId: 42, files: { file: "public_html/test", perms: 644 } }, destructive: true },
    { name: "set_password_protected_directories", endpoint: "passwordProtection", args: { directories: [{ directory: "public_html/private", username: "test", password: "test-only" }] }, body: { directories: [{ directory: "public_html/private", username: "test", password: "test-only" }] }, destructive: true },
    { name: "update_ftp_users", endpoint: "ftpusers", args: { create: [{ username: "user", domain: "example.org", password: "test-only", jailFrom: "/" }], update: [{ ftpID: "12", enabled: true, acl: "clear" }], deleteIDs: ["13"] }, body: { new: { ftp: { user: [{ Username: "user", Domain: "example.org", Password: "test-only", JailFrom: "/" }] } }, update: { ftp: [{ id: "12", user: { Enabled: true }, acl: "clear" }] }, delete: { ftp: { id: ["13"] } } }, destructive: true },
    { name: "update_ftp_users", endpoint: "ftpusers", args: { create: [], update: [{ ftpID: "12", acl: [{ ip4Address: "192.0.2.1", ip6Address: null }] }], deleteIDs: [] }, body: { new: { ftp: { user: [] } }, update: { ftp: [{ id: "12", user: {}, acl: [{ Ip4Address: "192.0.2.1", Ip6Address: null }] }] }, delete: { ftp: { id: [] } } }, destructive: true },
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
      ["update_ssh_keys", { packageID: "pkg", add: [{ handle: "", key: "key" }], delete: [] }],
      ["update_ssh_ip_addresses", { packageID: "pkg", add: "ip" }],
      ["request_malware_scan", { packageID: "../bad" }],
      ["set_file_permissions", { packageID: "pkg", permissionCheckID: 1, files: { file: "public_html/../other", perms: 644 } }],
      ["set_password_protected_directories", { packageID: "pkg", directories: [{ directory: "../other", username: "test", password: "test" }] }],
      ["update_ftp_users", { packageID: "pkg", create: [], update: [{ ftpID: "12" }], deleteIDs: [] }],
      ["update_ftp_users", { packageID: "pkg", create: [], update: [], deleteIDs: ["0"] }],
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
