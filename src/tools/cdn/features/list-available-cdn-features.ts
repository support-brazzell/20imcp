import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class ListAvailableCDNFeatures extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_available_cdn_features";
  protected readonly config = {
    description: "Retrieve the available CDN feature catalogue and its risk and optimization metadata.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/cdnOptions`));
  }
}
