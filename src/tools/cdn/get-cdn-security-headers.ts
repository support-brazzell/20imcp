import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetCDNSecurityHeaders extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_cdn_security_headers";
  protected readonly config = {
    description: "Retrieve CDN security headers configured for a package. 20i may return an empty array if the request fails.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/cdnSecurityHeaders`));
  }
}
