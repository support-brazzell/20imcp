import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageHomeDirectory extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_home_directory";
  protected readonly config = {
    description: "Retrieve the absolute home directory path for a hosting package's website.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/homeDirectory`));
  }
}
