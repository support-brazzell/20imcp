import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "../src/api.js";
import { registerTools } from "../src/server.js";
import { AssignMSSQLDatabase } from "../src/tools/databases/assign-mssql-database.js";
import { CreateMSSQLDatabase } from "../src/tools/databases/create-mssql-database.js";
import { CreateMYSQLDatabase } from "../src/tools/databases/create-mysql-database.js";
import { GetDatabase } from "../src/tools/databases/get-database.js";
import { GetDatabaseUser } from "../src/tools/databases/get-database-user.js";
import { GetMSSQLDatabase } from "../src/tools/databases/get-mssql-database.js";
import { ListMSSQLDatabases } from "../src/tools/databases/list-mssql-databases.js";
import { ListMYSQLDatabases } from "../src/tools/databases/list-mysql-databases.js";
import { ListPackageMSSQLDatabases } from "../src/tools/databases/list-package-mssql-databases.js";
import { RemoveMSSQLDatabase } from "../src/tools/databases/remove-mssql-database.js";
import { RemoveMYSQLDatabase } from "../src/tools/databases/remove-mysql-database.js";

const tools = [
  GetDatabase,
  GetDatabaseUser,
  ListMSSQLDatabases,
  ListPackageMSSQLDatabases,
  ListMYSQLDatabases,
  GetMSSQLDatabase,
  AssignMSSQLDatabase,
  CreateMSSQLDatabase,
  RemoveMSSQLDatabase,
  CreateMYSQLDatabase,
  RemoveMYSQLDatabase,
];

async function withServer(run: (client: Client) => Promise<void>) {
  const server = new McpServer({ name: "databases-test", version: "1.0.0" });
  for (const ToolClass of tools) ToolClass.register(server, new APIClient("test-key"));
  const client = new Client({ name: "test-client", version: "1.0.0" });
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

test("Database tools use documented methods, paths, and request bodies", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return Response.json({ ok: true });
  };

  const cases = [
    ["get_database", { packageID: "42", databaseID: "7" }, "GET", "/package/42/web/database/7", undefined],
    ["get_database_user", { packageID: "42", databaseID: "7", userID: "3" }, "GET", "/package/42/web/database/7/user/3", undefined],
    ["list_mssql_databases", {}, "GET", "/mssql", undefined],
    ["list_package_mssql_databases", { packageID: "42" }, "GET", "/package/42/web/mssqlDatabases", undefined],
    ["list_mysql_databases", { packageID: "42" }, "GET", "/package/42/web/mysqlDatabases", undefined],
    ["get_mssql_database", { mssqlID: "9" }, "GET", "/mssql/9", undefined],
    ["assign_mssql_database", { mssqlID: "9", packageID: 42 }, "POST", "/mssql/9/package", { packageId: 42 }],
    ["create_mssql_database", { packageID: "42", name: "sample", password: "safe-pass" }, "POST", "/package/42/web/mssqlDatabases", { name: "sample", password: "safe-pass" }],
    ["remove_mssql_database", { packageID: "42", id: 7 }, "POST", "/package/42/web/removeMssqlDatabase", { id: 7 }],
    ["create_mysql_database", { packageID: "42", name: "sample", password: "safe-pass", allow_random: true }, "POST", "/package/42/web/mysqlDatabases", { name: "sample", password: "safe-pass", allow_random: true }],
    ["remove_mysql_database", { packageID: "42", id: 7 }, "POST", "/package/42/web/removeMysqlDatabase", { id: 7 }],
  ] as const;

  try {
    await withServer(async (client) => {
      for (const [name, args, method, path, body] of cases) {
        const result = await client.callTool({ name, arguments: args });
        assert.notEqual(result.isError, true, name);
        const request = requests.at(-1);
        assert.equal(request?.url, `https://api.20i.com${path}`, name);
        assert.equal(request?.init?.method, method === "GET" ? undefined : method, name);
        assert.equal(request?.init?.body, body === undefined ? undefined : JSON.stringify(body), name);
      }
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Database tools reject invalid required inputs without network requests", async () => {
  const originalFetch = globalThis.fetch;
  let requests = 0;
  globalThis.fetch = async () => {
    requests += 1;
    return Response.json({});
  };

  try {
    await withServer(async (client) => {
      for (const [name, args] of [
        ["get_database", { packageID: "42" }],
        ["get_database_user", { packageID: "42", databaseID: "7" }],
        ["list_package_mssql_databases", {}],
        ["list_mysql_databases", {}],
        ["get_mssql_database", {}],
        ["assign_mssql_database", { mssqlID: "9", packageID: 0 }],
        ["create_mssql_database", { packageID: "42", name: "sample" }],
        ["create_mysql_database", { packageID: "42", name: "sample", password: "" }],
        ["remove_mssql_database", { packageID: "42", id: -1 }],
        ["remove_mysql_database", { packageID: "42" }],
      ] as const) {
        const result = await client.callTool({ name, arguments: args });
        assert.equal(result.isError, true, name);
      }
      assert.equal(requests, 0);
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Database tools expose read/write annotations and write tools are gated in read-only mode", async () => {
  const server = new McpServer({ name: "databases-test", version: "1.0.0" });
  registerTools(server, new APIClient("test-key"), true, tools);
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);
    const list = await client.listTools();
    assert.deepEqual(list.tools.map((tool) => tool.name).sort(), [
      "get_database",
      "get_database_user",
      "get_mssql_database",
      "list_mssql_databases",
      "list_mysql_databases",
      "list_package_mssql_databases",
    ]);
    for (const ToolClass of tools.slice(0, 6)) assert.equal(ToolClass.readOnly, true);
    assert.equal(AssignMSSQLDatabase.readOnly, false);
    assert.equal(CreateMSSQLDatabase.readOnly, false);
    assert.equal(CreateMYSQLDatabase.readOnly, false);
    assert.equal(RemoveMSSQLDatabase.readOnly, false);
    assert.equal(RemoveMYSQLDatabase.readOnly, false);
  } finally {
    await client.close();
    await server.close();
  }
});
