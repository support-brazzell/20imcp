import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class DeleteAllCDNSecurityHeaders extends Tool {
  protected readonly name = "delete_all_cdn_security_headers";
  protected readonly config = {
    description: "Delete every CDN security header on the package. This can weaken site security.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/deleteCdnSecurityHeaders`, {}));
  }
}
