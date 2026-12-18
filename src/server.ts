import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { APIClient } from "./api.js";
import * as tools from "./tools/index.js";

type ToolClass = {
  readonly readOnly: boolean;
  register(server: McpServer, api: APIClient): void;
};

export function registerTools(server: McpServer, api: APIClient, readOnly: boolean, toolClasses: ToolClass[]) {
  for (const Tool of toolClasses) {
    if (!readOnly || Tool.readOnly) {
      Tool.register(server, api);
    }
  }
}

export function createServer(api: APIClient, readOnly = true) {
  const server = new McpServer({
    name: "20i-mcp",
    version: "0.1.1",
  });

  registerTools(server, api, readOnly, Object.values(tools));

  return server;
}
