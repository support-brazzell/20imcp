import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class FixWordPressChecksum extends Tool {
  protected readonly name = "fix_wordpress_checksum";
  protected readonly config = {
    description: "Ask the platform to fix WordPress core checksum issues. This can replace modified core files.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/wordpressChecksum`, {}));
  }
}
