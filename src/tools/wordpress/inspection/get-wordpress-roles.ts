import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetWordPressRoles extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_wordpress_roles";
  protected readonly config = {
    description: "Retrieve roles defined in the WordPress installation.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/wordpressRoles`));
  }
}
