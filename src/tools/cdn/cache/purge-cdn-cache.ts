import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const cachePathSchema = z.string().min(1).nullable().optional();

export class PurgeCDNCache extends Tool {
  protected readonly name = "purge_cdn_cache";
  protected readonly config = {
    description: "Purge a specific URL path from the CDN cache, or omit path to purge all cached content for the package.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      path: cachePathSchema.describe("URL path to purge; omit for the entire site"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const path = cachePathSchema.parse(args.path);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/purgeCdnByUrl`,
      path === undefined ? {} : { path }));
  }
}
