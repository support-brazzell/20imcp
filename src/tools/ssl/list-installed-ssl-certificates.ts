import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListInstalledSSLCertificates extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_installed_ssl_certificates";
  protected readonly config = {
    description: "List SSL certificates installed across a package's server aliases. May be slow for packages with many names.",
    inputSchema: { packageId: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/web/certificates`));
  }
}
