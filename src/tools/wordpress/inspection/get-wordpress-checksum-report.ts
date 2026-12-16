import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetWordPressChecksumReport extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_wordpress_checksum_report";
  protected readonly config = {
    description: "Run a WordPress core checksum verification and retrieve files differing from official checksums.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/wordpressChecksum`));
  }
}
