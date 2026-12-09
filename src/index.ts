import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { getConfig } from "./config.js";
import { createServer } from "./server.js";

async function main() {
  getConfig();

  const server = createServer();
  await server.connect(new StdioServerTransport());
}

main().catch((error: unknown) => {
  console.error("Failed to start 20i MCP server:", error);
  process.exitCode = 1;
});
