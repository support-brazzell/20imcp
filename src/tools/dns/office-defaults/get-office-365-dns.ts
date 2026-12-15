import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetOffice365DNS extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_office_365_dns";
  protected readonly config = {
    description: "Retrieve the DNS records required for Microsoft 365 mail, including MX, SPF, Autodiscover, Lync/Teams SRV, and mobile-device-management CNAME records.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain name on the package"),
      domainID: idSchema.describe("DNS zone domain name on the package"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const domainID = pathID(args.domainID);
    return jsonResult(await this.api.get(`/package/${packageID}/dns/${domainID}/office365Mail`));
  }
}
