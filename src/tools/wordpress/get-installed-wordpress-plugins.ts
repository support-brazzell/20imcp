import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetInstalledWordPressPlugins extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_installed_wordpress_plugins";
  protected readonly config = {
    description: "Retrieve installed WordPress plugins. The response excludes the internal wp-stack-cache plugin and includes a stackCacheInstalled flag.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/wordpressPlugins`));
  }
}
