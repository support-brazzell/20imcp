import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageMonthlyUsage extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_monthly_usage";
  protected readonly config = {
    description: "Retrieve current-month bandwidth and disk usage for a package.",
    inputSchema: { packageId: idSchema.describe("Package ID or domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/web/usage`));
  }
}
