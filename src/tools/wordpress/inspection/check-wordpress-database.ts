import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class CheckWordPressDatabase extends Tool {
  static readonly readOnly = true;
  protected readonly name = "check_wordpress_database";
  protected readonly config = {
    description: "Run a WordPress database integrity check and report whether it passed.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/wordpressDbCheck`));
  }
}
