import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class UpdateWordPressVersion extends Tool {
  protected readonly name = "update_wordpress_version";
  protected readonly config = {
    description: "Update WordPress to the latest version. Updates change site files and can affect compatibility.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/wordpressUpdate`, {}));
  }
}
