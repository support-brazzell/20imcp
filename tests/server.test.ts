import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { APIClient } from "../src/api.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createServer, registerTools } from "../src/server.js";
import { Tool } from "../src/tool.js";

class TestWriteTool extends Tool {
  protected readonly name = "test_write";
  protected readonly config = {};

  protected async execute() {
    return { content: [{ type: "text" as const, text: "write" }] };
  }
}

class TestReadTool extends Tool {
  static readonly readOnly = true;
  protected readonly name = "test_read";
  protected readonly config = {};

  protected async execute() {
    return { content: [{ type: "text" as const, text: "read" }] };
  }
}

for (const readOnly of [true, false]) {
  test(`registers tools with read-only mode ${readOnly}`, async () => {
    const server = new McpServer({ name: "test-server", version: "1.0.0" });
    registerTools(server, new APIClient("test-key"), readOnly, [TestWriteTool, TestReadTool]);
    const client = new Client({ name: "test-client", version: "1.0.0" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    try {
      await server.connect(serverTransport);
      await client.connect(clientTransport);
      const { tools } = await client.listTools();
      assert.deepEqual(tools.map((tool) => tool.name), readOnly ? ["test_read"] : ["test_write", "test_read"]);

      if (readOnly) {
        const result = await client.callTool({ name: "test_write", arguments: {} });
        assert.equal(result.isError, true);
      } else {
        const result = await client.callTool({ name: "test_write", arguments: {} });
        assert.deepEqual(result.content, [{ type: "text", text: "write" }]);
      }
    } finally {
      await client.close();
      await server.close();
    }
  });
}

test("exposes the StackCP password reset template over MCP", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    assert.equal(String(input), "https://api.20i.com/reseller/*/passwordResetEmail");
    assert.deepEqual(init?.headers, { Authorization: "Bearer dGVzdC1rZXk=" });
    return Response.json("Reset your password");
  };

  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const { tools } = await client.listTools();
    const tool = tools.find((item) => item.name === "get_stackcp_password_reset_email_template");
    assert.ok(tool);
    assert.equal(tool.annotations?.readOnlyHint, true);

    const result = await client.callTool({ name: tool.name, arguments: {} });
    assert.deepEqual(result.content, [{ type: "text", text: "Reset your password" }]);
    assert.notEqual(result.isError, true);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("reports an invalid template response as a tool error", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ unexpected: true });

  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const result = await client.callTool({ name: "get_stackcp_password_reset_email_template", arguments: {} });
    assert.equal(result.isError, true);
    assert.deepEqual(result.content, [{ type: "text", text: "20i returned an invalid password reset email template" }]);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("StackCP read-only tools use the documented routes and return JSON", async () => {
  const cases = [
    { name: "list_stackcp_users_for_domain", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/stackUserList" },
    { name: "list_stackcp_users_for_package", args: { packageId: "123" }, path: "/package/123/stackUserList" },
    { name: "get_stackcp_user", args: { stackUserId: "a b" }, path: "/reseller/*/stackUser/a%20b" },
    { name: "get_stackcp_user_ftp_locks", args: { stackUserId: "123" }, path: "/reseller/*/stackUser/123/ftpLocks" },
    { name: "get_stackcp_user_grants", args: { stackUserId: "123" }, path: "/reseller/*/stackUser/123/grants" },
    { name: "list_stackcp_tickets", args: {}, path: "/reseller/*/stackTicket" },
    { name: "get_stackcp_ticket_configuration", args: {}, path: "/reseller/*/stackTicket/configuration" },
    { name: "get_stackcp_ticket", args: { stackTicketId: "123" }, path: "/reseller/*/stackTicket/123" },
    { name: "get_stackcp_user_configuration", args: { topLevel: true, skipUserDetail: false }, path: "/reseller/*/susers?topLevel=true&skipUserDetail=false" },
    { name: "check_stackcp_user_exists", args: { email: "user@example.com" }, path: "/reseller/*/explicitStackUserCheck" },
  ];

  const originalFetch = globalThis.fetch;
  let request: { url: string; init?: RequestInit } | undefined;
  globalThis.fetch = async (input, init) => {
    request = { url: String(input), init };
    return Response.json({ result: "example" });
  };
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    assert.ok(tools.length >= cases.length + 1);

    for (const item of cases) {
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      request = undefined;
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true, item.name);
      assert.deepEqual(result.content, [{ type: "text", text: JSON.stringify({ result: "example" }) }]);
      assert.equal(request?.url, `https://api.20i.com${item.path}`, item.name);
      if (item.name === "check_stackcp_user_exists") {
        assert.equal(request?.init?.method, "POST");
        assert.equal(request?.init?.body, JSON.stringify({ email: "user@example.com" }));
      } else {
        assert.equal(request?.init?.method, undefined);
      }
    }

    for (const stackUserId of ["", "..", "../grants", "\\example"]) {
      request = undefined;
      const result = await client.callTool({ name: "get_stackcp_user", arguments: { stackUserId } });
      assert.equal(result.isError, true);
      assert.equal(request, undefined);
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("hosting tools use the documented read-only routes", async () => {
  const cases = [
    { name: "list_packages", args: {}, path: "/package" },
    { name: "get_package", args: { packageId: "123" }, path: "/package/123" },
    { name: "get_package_website", args: { packageId: "123" }, path: "/package/123/web" },
    { name: "get_package_website_summary", args: { packageId: "123" }, path: "/package/123/web/info" },
    { name: "get_package_bandwidth_statistics", args: { packageId: "123" }, path: "/package/123/web/bandwidthStats" },
    { name: "get_package_domain", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com" },
    { name: "list_package_subdomains", args: { packageId: "123" }, path: "/package/123/web/subdomains" },
    { name: "get_package_domain_contacts", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/contacts" },
    { name: "get_package_document_roots", args: { packageId: "123" }, path: "/package/123/web/documentRoots" },
    { name: "get_package_names", args: { packageId: "123" }, path: "/package/123/names" },
    { name: "get_package_domain_premium_renewal_price", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/servicePrice" },
    { name: "get_package_domain_registrar_transfer_status", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/pendingTransferStatus" },
    { name: "get_package_domain_whois_disclosure", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/optOut" },
    { name: "get_package_home_directory", args: { packageId: "123" }, path: "/package/123/web/homeDirectory" },
    { name: "get_package_limits", args: { packageId: "123" }, path: "/package/123/limits" },
    { name: "get_package_website_limits", args: { packageId: "123" }, path: "/package/123/web/limits" },
    { name: "get_package_logs", args: { packageId: "123" }, path: "/package/123/web/logs" },
    { name: "get_package_maintenance_mode", args: { packageId: "123" }, path: "/package/123/web/maintenanceMode" },
    { name: "get_package_totals", args: {}, path: "/reseller/*/packageCount" },
    { name: "get_package_type_limits", args: { packageId: "123" }, path: "/package/123/bundleType/limits" },
    { name: "list_package_types", args: {}, path: "/reseller/*/packageTypes" },
    { name: "get_package_pending_clone", args: { packageId: "123" }, path: "/package/123/web/pendingClone" },
    { name: "get_package_pending_split", args: { packageId: "123" }, path: "/package/123/web/pendingSplit" },
    { name: "get_package_cloud_server_profile_id", args: { packageId: "123" }, path: "/package/123/web/profileId" },
    { name: "get_package_domain_upstream_expiry_date", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/upstreamExpiryDate" },
    { name: "get_package_domain_session_limits", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/sessionlimits" },
    { name: "get_package_session_limits", args: { packageId: "123" }, path: "/package/123/sessionlimits" },
    { name: "get_package_scheduled_tasks", args: { packageId: "123" }, path: "/package/123/web/tasks" },
    { name: "get_package_latest_sitemap_job", args: { packageId: "123" }, path: "/package/123/web/sitemap" },
    { name: "get_package_domain_whois", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/whois" },
    { name: "get_package_application_pool_configuration", args: { packageId: "123" }, path: "/package/123/web/windowsConfiguration" },
    { name: "get_package_monthly_usage", args: { packageId: "123" }, path: "/package/123/web/usage" },
    { name: "get_package_domain_lock_status", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/canTransfer" },
    { name: "get_package_domain_transfer_info", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/transferInfo" },
    { name: "get_package_domain_pending_transfer", args: { packageId: "123", domainId: "example.com" }, path: "/package/123/domain/example.com/pendingTransfer" },
  ];
  const originalFetch = globalThis.fetch;
  let url = "";
  globalThis.fetch = async (input, init) => {
    url = String(input);
    assert.equal(init?.method, undefined);
    return Response.json({ result: "example" });
  };

  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();

    for (const item of cases) {
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      url = "";
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true, item.name);
      assert.deepEqual(result.content, [{ type: "text", text: '{"result":"example"}' }]);
      assert.equal(url, `https://api.20i.com${item.path}`, item.name);

      for (const key of Object.keys(item.args)) {
        const encodedArgs = { ...item.args, [key]: "a b" };
        url = "";
        const encodedResult = await client.callTool({ name: item.name, arguments: encodedArgs });
        assert.notEqual(encodedResult.isError, true, `${item.name}: encoded ${key}`);
        const original = key === "packageId" ? "123" : "example.com";
        assert.equal(url, `https://api.20i.com${item.path.replace(original, "a%20b")}`, item.name);

        for (const invalid of [undefined, "", "../escape", "\\escape"]) {
          const args: Record<string, unknown> = { ...item.args };
          if (invalid === undefined) delete args[key];
          else args[key] = invalid;
          url = "";
          const invalidResult = await client.callTool({ name: item.name, arguments: args });
          assert.equal(invalidResult.isError, true, `${item.name}: ${key}=${invalid}`);
          assert.equal(url, "", `${item.name}: invalid ${key} made a request`);
        }
      }
    }

    assert.ok(!tools.some((tool) => /clear_pending_install/i.test(tool.name)));
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("read-only hosting POST tools use the documented routes and request bodies", async () => {
  const cases = [
    { name: "get_domain_maximum_renewal_period", args: { packageId: "123", domainId: "example.com", expiryDate: "2026-04-01" }, path: "/package/123/domain/example.com/renewalMultipleMaxHintFor", body: { expiryDate: "2026-04-01" } },
    { name: "check_package_hostname", args: { packageId: "123", domain: "example.com" }, path: "/package/123/web/domainCheck", body: { domain: "example.com" } },
    { name: "get_bulk_sitemap_jobs", args: {}, path: "/hosting/handleBulkSitemapGeneration", body: {} },
    { name: "get_package_disk_usage_report", args: { packageId: "123", reportId: "42" }, path: "/package/123/web/diskUsage", body: { reportId: "42" } },
    { name: "get_package_type_default_pages", args: { packageTypeId: "123" }, path: "/reseller/*/packageTypeBrand", body: { packageid: "123" } },
  ];
  const originalFetch = globalThis.fetch;
  let request: { url: string; init?: RequestInit } | undefined;
  globalThis.fetch = async (input, init) => {
    request = { url: String(input), init };
    return Response.json({ result: "example" });
  };
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    for (const item of cases) {
      request = undefined;
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true, item.name);
      assert.equal(request?.url, `https://api.20i.com${item.path}`, item.name);
      assert.equal(request?.init?.method, "POST");
      assert.equal(request?.init?.body, JSON.stringify(item.body));
      assert.deepEqual(request?.init?.headers, {
        "Content-Type": "application/json",
        Authorization: "Bearer dGVzdC1rZXk=",
      });
    }

    request = undefined;
    const invalid = await client.callTool({ name: "get_domain_maximum_renewal_period", arguments: { packageId: "../bad", domainId: "example.com", expiryDate: "2026-04-01" } });
    assert.equal(invalid.isError, true);
    assert.equal(request, undefined);
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("domain tools use documented routes and parse newline-delimited search results", async () => {
  const cases = [
    { name: "list_domains", args: {}, path: "/domain", result: [{ id: "123", name: "example.org" }] },
    { name: "list_domain_registration_periods", args: {}, path: "/domain-period", result: { ".org": [1, 2] } },
    { name: "list_premium_tld_types", args: {}, path: "/domainPremiumType", result: { ".org": "premium" } },
    { name: "list_domain_verification_status", args: {}, path: "/domainVerification", result: [{ id: "123", registrantIsVerified: true }] },
    { name: "get_nominet_brand", args: {}, path: "/reseller/*/nominetBrand", result: { nominetReseller: null } },
    { name: "search_domains", args: { search: "example.org,example.net" }, path: "/domain-search/example.org%2Cexample.net", result: [{ header: { names: ["example.org"] } }, { name: "example.org", can: "register" }] },
  ];
  const originalFetch = globalThis.fetch;
  let requestURL = "";
  globalThis.fetch = async (input, init) => {
    requestURL = String(input);
    assert.equal(init?.method, undefined);
    const item = cases.find((entry) => `https://api.20i.com${entry.path}` === requestURL);
    assert.ok(item);
    if (item.name === "search_domains") {
      return new Response('{"header":{"names":["example.org"]}}\r\n\n{"name":"example.org","can":"register"}\n');
    }
    return Response.json(item.result);
  };
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    for (const item of cases) {
      requestURL = "";
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true, item.name);
      assert.equal(requestURL, `https://api.20i.com${item.path}`);
      assert.deepEqual(result.content, [{ type: "text", text: JSON.stringify(item.result) }]);
    }

    requestURL = "";
    const invalid = await client.callTool({ name: "search_domains", arguments: { search: "../escape" } });
    assert.equal(invalid.isError, true);
    assert.equal(requestURL, "");
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("account tools retrieve the documented read-only resources", async () => {
  const cases = [
    { name: "get_account_balance", path: "/reseller/*/accountBalance", result: { balance: "12.34" } },
    { name: "list_service_change_requests", path: "/reseller/*/serviceChangeData", result: [{ id: "1", status: "pending" }] },
  ];
  const originalFetch = globalThis.fetch;
  let requestURL = "";
  globalThis.fetch = async (input, init) => {
    requestURL = String(input);
    assert.equal(init?.method, undefined);
    assert.deepEqual(init?.headers, { Authorization: "Bearer dGVzdC1rZXk=" });
    const item = cases.find((entry) => `https://api.20i.com${entry.path}` === requestURL);
    assert.ok(item);
    return Response.json(item.result);
  };
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    for (const item of cases) {
      requestURL = "";
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      const result = await client.callTool({ name: item.name, arguments: {} });
      assert.notEqual(result.isError, true, item.name);
      assert.equal(requestURL, `https://api.20i.com${item.path}`);
      assert.deepEqual(result.content, [{ type: "text", text: JSON.stringify(item.result) }]);
    }
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("SSL tools retrieve certificates and HTTPS status without writes", async () => {
  const cases = [
    { name: "list_installed_ssl_certificates", path: "/package/123/web/certificates", result: [{ id: "1", certificatePem: "example", commonName: "example.org" }] },
    { name: "get_force_https_status", path: "/package/123/web/forceSSL", result: true },
  ];
  const originalFetch = globalThis.fetch;
  let requestURL = "";
  globalThis.fetch = async (input, init) => {
    requestURL = String(input);
    assert.equal(init?.method, undefined);
    const item = cases.find((entry) => `https://api.20i.com${entry.path}` === requestURL);
    assert.ok(item);
    return Response.json(item.result);
  };
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    for (const item of cases) {
      requestURL = "";
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      const result = await client.callTool({ name: item.name, arguments: { packageId: "123" } });
      assert.notEqual(result.isError, true, item.name);
      assert.equal(requestURL, `https://api.20i.com${item.path}`);
      assert.deepEqual(result.content, [{ type: "text", text: JSON.stringify(item.result) }]);
    }

    requestURL = "";
    const invalid = await client.callTool({ name: "get_force_https_status", arguments: { packageId: "../escape" } });
    assert.equal(invalid.isError, true);
    assert.equal(requestURL, "");
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("PHP tools retrieve read-only configuration using documented routes", async () => {
  const cases = [
    { name: "list_available_php_versions", args: { packageId: "123" }, path: "/package/123/web/availablePhpVersions", result: ["8.3", "8.4"] },
    { name: "get_custom_php_directives", args: { packageId: "123", phpConfigId: "456" }, path: "/package/123/web/phpConfig/456", result: null },
    { name: "get_allowed_php_configuration", args: { packageId: "123" }, path: "/package/123/web/allowedPhpConfiguration", result: [{ DirectiveDefault: "128M", DirectiveName: "memory_limit", DirectiveType: "string" }] },
    { name: "get_php_runtime_configuration", args: { packageId: "123" }, path: "/package/123/web/phpRuntimeConfig", result: { ioncube_enabled: true } },
    { name: "get_php_version", args: { packageId: "123" }, path: "/package/123/web/phpVersion", result: "8.4" },
  ];
  const originalFetch = globalThis.fetch;
  let requestURL = "";
  globalThis.fetch = async (input, init) => {
    requestURL = String(input);
    assert.equal(init?.method, undefined);
    const item = cases.find((entry) => `https://api.20i.com${entry.path}` === requestURL);
    assert.ok(item);
    return Response.json(item.result);
  };
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    for (const item of cases) {
      requestURL = "";
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true, item.name);
      assert.equal(requestURL, `https://api.20i.com${item.path}`);
      assert.deepEqual(result.content, [{ type: "text", text: JSON.stringify(item.result) }]);
    }

    requestURL = "";
    const invalid = await client.callTool({ name: "get_custom_php_directives", arguments: { packageId: "123", phpConfigId: "../escape" } });
    assert.equal(invalid.isError, true);
    assert.equal(requestURL, "");
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("redirect and cache tools use the documented read-only routes", async () => {
  const cases = [
    { name: "get_directory_index", path: "/package/123/web/directoryIndex", result: "index.php index.html" },
    { name: "get_directory_indexing_state", path: "/package/123/web/directoryIndexing", result: { result: false } },
    { name: "get_site_redirects", path: "/package/123/web/redirects", result: null },
    { name: "get_stackcache_settings", path: "/package/123/web/stackCache", result: { css: "3600", dynamic: null } },
  ];
  const originalFetch = globalThis.fetch;
  let requestURL = "";
  globalThis.fetch = async (input, init) => {
    requestURL = String(input);
    assert.equal(init?.method, undefined);
    const item = cases.find((entry) => `https://api.20i.com${entry.path}` === requestURL);
    assert.ok(item);
    return Response.json(item.result);
  };
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    for (const item of cases) {
      requestURL = "";
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      const result = await client.callTool({ name: item.name, arguments: { packageId: "123" } });
      assert.notEqual(result.isError, true, item.name);
      assert.equal(requestURL, `https://api.20i.com${item.path}`);
      assert.deepEqual(result.content, [{ type: "text", text: JSON.stringify(item.result) }]);
    }

    requestURL = "";
    const invalid = await client.callTool({ name: "get_site_redirects", arguments: { packageId: "../escape" } });
    assert.equal(invalid.isError, true);
    assert.equal(requestURL, "");
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("Website Turbo tools list and retrieve services", async () => {
  const cases = [
    { name: "list_website_turbo_services", args: {}, path: "/website_turbo", result: [{ id: "123", packageId: null }] },
    { name: "get_website_turbo_service", args: { websiteTurboId: "123" }, path: "/website_turbo/123", result: { id: "123", packageId: null } },
  ];
  const originalFetch = globalThis.fetch;
  let requestURL = "";
  globalThis.fetch = async (input, init) => {
    requestURL = String(input);
    assert.equal(init?.method, undefined);
    const item = cases.find((entry) => `https://api.20i.com${entry.path}` === requestURL);
    assert.ok(item);
    return Response.json(item.result);
  };
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    for (const item of cases) {
      requestURL = "";
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      const result = await client.callTool({ name: item.name, arguments: item.args });
      assert.notEqual(result.isError, true, item.name);
      assert.equal(requestURL, `https://api.20i.com${item.path}`);
      assert.deepEqual(result.content, [{ type: "text", text: JSON.stringify(item.result) }]);
    }

    requestURL = "";
    const invalid = await client.callTool({ name: "get_website_turbo_service", arguments: { websiteTurboId: "../escape" } });
    assert.equal(invalid.isError, true);
    assert.equal(requestURL, "");
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});

test("application tools use read-only routes", async () => {
  const cases = [
    { name: "list_installed_applications", path: "/package/123/web/installedApplications", result: null },
    { name: "get_installed_software", path: "/package/123/web/installedSoftware", result: null },
    { name: "list_easy_builder_themes", path: "/package/123/web/easyBuilderTheme", result: [] },
    { name: "list_easy_builder_instances", path: "/package/123/web/easyBuilderInstance", result: [] },
    { name: "list_one_click_applications", path: "/package/123/web/oneclick", result: { wordpress: { knownInformation: true } } },
    { name: "get_pending_one_click_install", path: "/package/123/web/pendingInstall", result: null },
  ];
  const originalFetch = globalThis.fetch;
  let requestURL = "";
  globalThis.fetch = async (input, init) => {
    requestURL = String(input);
    assert.equal(init?.method, undefined);
    const item = cases.find((entry) => `https://api.20i.com${entry.path}` === requestURL);
    assert.ok(item);
    return Response.json(item.result);
  };
  const server = createServer(new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const { tools } = await client.listTools();
    for (const item of cases) {
      requestURL = "";
      assert.equal(tools.find((tool) => tool.name === item.name)?.annotations?.readOnlyHint, true);
      const result = await client.callTool({ name: item.name, arguments: { packageId: "123" } });
      assert.notEqual(result.isError, true, item.name);
      assert.equal(requestURL, `https://api.20i.com${item.path}`);
      assert.deepEqual(result.content, [{ type: "text", text: JSON.stringify(item.result) }]);
    }

    requestURL = "";
    const invalid = await client.callTool({ name: "get_pending_one_click_install", arguments: { packageId: "../escape" } });
    assert.equal(invalid.isError, true);
    assert.equal(requestURL, "");
  } finally {
    await client.close();
    await server.close();
    globalThis.fetch = originalFetch;
  }
});
