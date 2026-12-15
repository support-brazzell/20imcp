import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetDomainDNS extends Tool {
  static readonly readOnly = true;

  protected readonly name = "get_domain_dns";
  protected readonly config = {
    description: "Retrieve current DNS records and suggested nameservers for a domain.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain name on the package"),
      domainID: idSchema.describe("DNS zone domain name on the package"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(
      `/package/${pathID(args.packageID)}/dns/${pathID(args.domainID)}`,
    ));
  }
}
