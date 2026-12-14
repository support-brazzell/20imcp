import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetStackCacheSettings extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_stackcache_settings";
  protected readonly config = {
    description: "Retrieve StackCache TTL settings for a hosting package.",
    inputSchema: { packageId: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/web/stackCache`));
  }
}
