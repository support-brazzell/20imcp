import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetWordPressAdministratorUsers extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_wordpress_administrator_users";
  protected readonly config = {
    description: "Retrieve WordPress administrator users for a package.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/wordpressAdministrators`));
  }
}
