import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackagePendingSplit extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_pending_split";
  protected readonly config = {
    description: "Check whether a split operation is pending for a hosting package.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/pendingSplit`));
  }
}
