import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetDomainDNSSECStatus extends Tool {
  static readonly readOnly = true;

  protected readonly name = "get_domain_dnssec_status";
  protected readonly config = {
    description: "Retrieve whether DNSSEC is currently enabled for a domain at the registry.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain name on the package"),
      domainID: idSchema.describe("Domain ID or domain name"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(
      `/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/dnssec`,
    ));
  }
}
