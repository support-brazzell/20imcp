import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetCDNFeature extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_cdn_feature";
  protected readonly config = {
    description: "Retrieve one CDN feature enabled on a virtual host. Read-only; makes no account changes.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      cdnID: idSchema.describe("CDN feature ID"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/cdn/${pathID(args.cdnID)}`));
  }
}
