import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageCloudServerProfileID extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_cloud_server_profile_id";
  protected readonly config = {
    description: "Retrieve the Cloud Server profile ID for a hosting package.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/profileId`));
  }
}
