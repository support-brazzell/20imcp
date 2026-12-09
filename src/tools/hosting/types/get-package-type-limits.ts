import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageTypeLimits extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_type_limits";
  protected readonly config = {
    description: "Retrieve the custom limits configured for a hosting package's bundle type.",
    inputSchema: { packageId: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/bundleType/limits`));
  }
}
