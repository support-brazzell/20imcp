import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class ListOneClickApplications extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_one_click_applications";
  protected readonly config = {
    description: "List one-click installers available for a package.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/oneclick`));
  }
}
