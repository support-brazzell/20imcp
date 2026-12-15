import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetDomainNameservers extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_domain_nameservers";
  protected readonly config = {
    description: "Retrieve the nameservers currently set for a domain.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain name on the package"),
      domainID: idSchema.describe("Domain ID or name"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/nameservers`));
  }
}
