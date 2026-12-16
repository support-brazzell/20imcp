import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetWordPressUsers extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_wordpress_users";
  protected readonly config = {
    description: "Retrieve non-administrator WordPress users. Use the administrator tool for administrators.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/wordpressUsers`));
  }
}
