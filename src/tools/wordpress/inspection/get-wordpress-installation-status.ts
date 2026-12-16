import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetWordPressInstallationStatus extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_wordpress_installation_status";
  protected readonly config = {
    description: "Check whether WordPress is installed on the package virtual host.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/wordpressIsInstalled`));
  }
}
