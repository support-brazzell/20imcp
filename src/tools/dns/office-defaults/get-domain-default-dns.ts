import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetDomainDefaultDNS extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_domain_default_dns";
  protected readonly config = {
    description: "Retrieve the recommended baseline DNS records for a domain derived from its attached web and mail services.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain name on the package"),
      domainID: idSchema.describe("Domain ID or domain name"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const domainID = pathID(args.domainID);
    return jsonResult(await this.api.get(`/package/${packageID}/domain/${domainID}/defaultDns`));
  }
}
