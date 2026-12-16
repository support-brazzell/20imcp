import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { createServer } from "../src/server.js";

test("hosting actions including side-effecting GETs are write-gated", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json(true);
  };
  const readServer = createServer(new APIClient("test-key"), true);
  const server = createServer(new APIClient("test-key"), false);
  const readClient = new Client({ name: "hosting-actions-read", version: "1.0.0" });
  const client = new Client({ name: "hosting-actions-write", version: "1.0.0" });
  const [readA, readB] = InMemoryTransport.createLinkedPair();
  const [writeA, writeB] = InMemoryTransport.createLinkedPair();
  const cases = [
    { name: "clear_pending_install", args: {}, path: "web/clearPendingInstall", method: undefined, body: undefined },
    { name: "recycle_application_pool", args: {}, path: "web/recycleApplicationPool", method: "POST", body: {} },
    { name: "request_package_disk_usage_report", args: { subDirectory: "public_html" }, path: "web/requestDiskUsage", method: "POST", body: { subDirectory: "public_html" } },
    { name: "cancel_domain_transfer", args: { domainID: "example.org" }, path: "domain/example.org/cancelTransfer", method: "POST", body: {} },
    { name: "change_domain_ips_tag", args: { domainID: "example.org", newTag: "EXAMPLE" }, path: "domain/example.org/tag", method: "POST", body: { "new-tag": "EXAMPLE" } },
    { name: "get_domain_epp_code", args: { domainID: "example.org" }, path: "domain/example.org/authCode", method: undefined, body: undefined },
    { name: "resend_domain_verification_email", args: { domainID: "example.org" }, path: "domain/example.org/resendVerificationEmail", method: "POST", body: {} },
    { name: "set_domain_whois_disclosure", args: { domainID: "example.org", enabled: false }, path: "domain/example.org/optOut", method: "POST", body: { enabled: false } },
    { name: "set_domain_transfer_allowed", args: { domainID: "example.org", allowed: true }, path: "domain/example.org/canTransfer", method: "POST", body: { enable: true } },
    { name: "start_package_sitemap_job", args: {}, path: "web/sitemap", method: "POST", body: {} },
    { name: "update_package_names", args: { add: ["example.org"], remove: ["old.example"], primaryName: "example.org" }, path: "names", method: "POST", body: { add: ["example.org"], rem: ["old.example"], chg: "example.org" } },
    { name: "update_website_names", args: { add: { "example.org": "public_html" }, remove: [] }, path: "web/names", method: "POST", body: { add: { "example.org": "public_html" }, rem: [] } },
    { name: "update_document_roots", args: { roots: { "example.org": "public_html/site" } }, path: "web/updateDocRoot", method: "POST", body: { update: { "example.org": "public_html/site" } } },
    { name: "update_application_pool", args: { pipelineMode: "Integrated", runtimeVersion: "v4.0" }, path: "web/windowsConfiguration", method: "POST", body: { ApplicationPoolPipelineMode: "Integrated", ApplicationPoolRuntimeVersion: "v4.0" } },
    { name: "update_package_subdomains", args: { add: { "dev.example.org": "public_html/dev" }, remove: [] }, path: "web/subdomains", method: "POST", body: { add: { "dev.example.org": "public_html/dev" }, rem: [] } },
    { name: "update_scheduled_tasks", args: { create: [{ command: "echo test", enabled: true, mailTo: "", timeSpec: "* * * * *" }], deleteIDs: [12] }, path: "web/tasks", method: "POST", body: { new: { task: [{ Command: "echo test", Enabled: true, MailTo: "", TimeSpec: "* * * * *" }] }, delete: { task: { id: [12] } } } },
    { name: "update_domain_transfer", args: { domainID: "example.org", action: "restart", authCode: "test-only" }, path: "domain/example.org/updateTransfer", method: "POST", body: { action: "restart", authInfo: { pw: "test-only" } } },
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
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, false);
      const result = await client.callTool({ name: item.name, arguments: { packageID: "pkg 1", ...item.args } });
      assert.notEqual(result.isError, true);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/package/pkg%201/${item.path}`);
      assert.equal(requests.at(-1)?.init?.method, item.method);
      assert.equal(requests.at(-1)?.init?.body, item.body === undefined ? undefined : JSON.stringify(item.body));
      const before = requests.length;
      const invalid = await client.callTool({ name: item.name, arguments: { packageID: "../bad", ...item.args } });
      assert.equal(invalid.isError, true);
      assert.equal(requests.length, before);
    }
    assert.equal(readTools.some((tool) => tool.name === "delete_hosting_packages"), false);
    const deletion = await client.callTool({ name: "delete_hosting_packages", arguments: { resellerID: "*", packageIDs: ["1", "2"] } });
    assert.notEqual(deletion.isError, true);
    assert.equal(requests.at(-1)?.url, "https://api.20i.com/reseller/*/deleteWeb");
    assert.equal(requests.at(-1)?.init?.body, JSON.stringify({ "delete-id": ["1", "2"] }));
    for (const item of [
      { name: "add_package_allowance", endpoint: "addStackUserPackageAllowance", args: { stackUser: "stack-user:456", type: "12345-10" }, body: { stackUser: "stack-user:456", type: "12345-10" } },
      { name: "update_package_allowances", endpoint: "updateStackUserPackageAllowance", args: { deleteIDs: ["42"], upgrades: { "43": "12345-20" } }, body: { "delete-id": ["42"], "upgrade-id": { "43": "12345-20" } } },
      { name: "set_package_type_default_pages", endpoint: "packageTypeBrand", args: { packageTypeID: "12", pages: { index: "<h1>Hi</h1>", deactivated: null } }, body: { packageid: "12", defaultPages: { IndexPageHtml: "<h1>Hi</h1>", DeactivatedPageHtml: null } } },
      { name: "create_package_type", endpoint: "packageTypes", args: { label: "Example", platform: "linux", limits: { mailboxes: 10 }, pages: { index: "Hi" }, extraData: { phpVersion: "8.3", temporaryURLDomain: "example.org" } }, body: { label: "Example", platform: "linux", limit: { mailboxes: 10 }, defaultPages: { IndexPageHtml: "Hi" }, extraData: { phpVersion: "8.3", temporaryUrlDomain: "example.org" } } },
      { name: "update_package_types", endpoint: "updateWebType", args: { deleteIDs: [], ids: ["12"], labels: { "12": "Example" }, limits: {}, syncLimits: { "12": true } }, body: { "delete-id": [], id: ["12"], labels: { "12": "Example" }, limit: {}, syncLimits: { "12": true } } },
      { name: "update_hosting_packages", endpoint: "updatePackage", args: { ids: ["12"], deleteIDs: [], billing: {}, labels: { "12": "Example" }, limits: {}, limitSet: {}, packageBundleTypes: {} }, body: { id: ["12"], "delete-id": [], billing: {}, labels: { "12": "Example" }, limit: {}, "limit-set": {}, packageBundleTypes: {} } },
    ]) {
      assert.equal(readTools.some((tool) => tool.name === item.name), false);
      const result = await client.callTool({ name: item.name, arguments: { resellerID: "*", ...item.args } });
      assert.notEqual(result.isError, true);
      assert.equal(requests.at(-1)?.url, `https://api.20i.com/reseller/*/${item.endpoint}`);
      assert.equal(requests.at(-1)?.init?.body, JSON.stringify(item.body));
    }
  } finally {
    await readClient.close();
    await readServer.close();
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
