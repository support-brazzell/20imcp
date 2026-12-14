import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPendingOneClickInstall extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_pending_one_click_install";
  protected readonly config = {
    description: "Retrieve a pending one-click install awaiting user input, if any.",
    inputSchema: { packageId: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/web/pendingInstall`));
  }
}
