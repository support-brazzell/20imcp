import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "./api.js";
import * as tools from "./tools/index.js";

export function createServer(api: APIClient) {
  const server = new McpServer({
    name: "20i-mcp",
    version: "0.1.0",
  });

  for (const Tool of Object.values(tools)) {
    Tool.register(server, api);
  }

  return server;
}
