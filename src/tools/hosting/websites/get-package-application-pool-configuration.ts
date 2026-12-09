import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageApplicationPoolConfiguration extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_application_pool_configuration";
  protected readonly config = {
    description: "Retrieve Windows IIS application pool configuration for a hosting package.",
    inputSchema: { packageId: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/web/windowsConfiguration`));
  }
}
