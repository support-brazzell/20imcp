import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetCDNStatistics extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_cdn_statistics";
  protected readonly config = {
    description: "Retrieve CDN bandwidth and hit statistics over daily, monthly and yearly periods.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/cdnStats`));
  }
}
