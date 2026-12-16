import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageEmailForwarders extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_email_forwarders";
  protected readonly config = {
    description: "Retrieve all package email forwarders grouped by domain. Requires email access on the package.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/allMailForwarders`));
  }
}
