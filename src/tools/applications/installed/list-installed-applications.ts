import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class ListInstalledApplications extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_installed_applications";
  protected readonly config = {
    description: "List applications installed on a Cloud Server package; returns null for other packages.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/installedApplications`));
  }
}
