import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetWordPressStagingStatus extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_wordpress_staging_status";
  protected readonly config = {
    description: "Retrieve staging clone records and copy status for a WordPress package.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/wordpressStaging`));
  }
}
