import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageDomainWHOISDisclosure extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_domain_whois_disclosure";
  protected readonly config = {
    description: "Retrieve WHOIS contact disclosure information for a domain.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      domainID: idSchema.describe("Domain ID or domain name"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/optOut`));
  }
}
