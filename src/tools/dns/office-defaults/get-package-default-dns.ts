import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageDefaultDNS extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_default_dns";
  protected readonly config = {
    description: "Retrieve recommended default DNS records for a package, including stack mail MX/CNAME and hosting A/AAAA records.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain name on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/defaultDns`));
  }
}
