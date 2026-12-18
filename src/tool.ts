import type { McpServer, ToolCallback } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ZodRawShapeCompat } from "@modelcontextprotocol/sdk/server/zod-compat.js";
import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";
import { RateLimitError, type APIClient } from "./api.js";

export abstract class Tool {
  static readonly readOnly: boolean = false;

  constructor(protected readonly api: APIClient) {}

  protected abstract readonly name: string;
  protected abstract readonly config: {
    title?: string;
    description?: string;
    inputSchema?: ZodRawShapeCompat;
    annotations?: ToolAnnotations;
  };
  protected abstract execute(...args: Parameters<ToolCallback<ZodRawShapeCompat>>): ReturnType<ToolCallback<ZodRawShapeCompat>>;

  static register<T extends Tool>(this: new (api: APIClient) => T, server: McpServer, api: APIClient): void {
    const tool = new this(api);
    server.registerTool(tool.name, tool.config, async (...args) => {
      try {
        return await tool.execute(...args);
      } catch (error) {
        if (error instanceof RateLimitError) {
          return {
            isError: true,
            content: [{ type: "text" as const, text: error.message }],
            structuredContent: { ...error.details },
          };
        }
        throw error;
      }
    });
  }
}
