import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetCDNCacheReport extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_cdn_cache_report";
  protected readonly config = {
    description: "Retrieve cacheability analysis for recently served URLs. Requires Website Turbo on the package.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/cacheReport`));
  }
}
