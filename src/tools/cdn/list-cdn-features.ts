import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListCDNFeatures extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_cdn_features";
  protected readonly config = {
    description: "List CDN features enabled on a virtual host. Read-only; makes no account changes.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/cdn`));
  }
}
