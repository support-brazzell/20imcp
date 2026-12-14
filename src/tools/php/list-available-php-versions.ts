import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListAvailablePHPVersions extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_available_php_versions";
  protected readonly config = {
    description: "List PHP versions available to a hosting package.",
    inputSchema: { packageId: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/web/availablePhpVersions`));
  }
}
