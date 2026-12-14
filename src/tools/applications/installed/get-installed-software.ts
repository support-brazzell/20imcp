import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetInstalledSoftware extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_installed_software";
  protected readonly config = {
    description: "Retrieve installed software by type code for a Cloud Server package; returns null for other packages.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/installedSoftware`));
  }
}
