import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class StartPackageSitemapJob extends Tool {
  protected readonly name = "start_package_sitemap_job";
  protected readonly config = {
    description: "Start a sitemap generation job for a package.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/sitemap`, {}));
  }
}
