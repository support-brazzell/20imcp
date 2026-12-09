import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export function createServer() {
  return new McpServer({
    name: "20i-mcp",
    version: "0.1.0",
  });
}
