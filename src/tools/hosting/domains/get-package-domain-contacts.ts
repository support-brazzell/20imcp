import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageDomainContacts extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_domain_contacts";
  protected readonly config = {
    description: "Retrieve the current contacts for a domain on a hosting package.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      domainID: idSchema.describe("Domain ID or domain name"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/contacts`));
  }
}
