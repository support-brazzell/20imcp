import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class InstallWordPressStackCache extends Tool {
  protected readonly name = "install_wordpress_stackcache";
  protected readonly config = {
    description: "Install the StackCache plugin on a WordPress package.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/wordpressInstallStackCache`, {}));
  }
}
