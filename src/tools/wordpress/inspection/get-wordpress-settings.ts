import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetWordPressSettings extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_wordpress_settings";
  protected readonly config = {
    description: "Retrieve the platform's permitted WordPress site settings and values.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/wordpressSettings`));
  }
}
