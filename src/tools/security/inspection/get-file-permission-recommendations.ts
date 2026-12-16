import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetFilePermissionRecommendations extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_file_permission_recommendations";
  protected readonly config = {
    description: "Run a permission scan and retrieve files differing from platform recommendations.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/filePermissions`));
  }
}
