import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageDomainSessionLimits extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_domain_session_limits";
  protected readonly config = {
    description: "Retrieve session limits for a domain on a hosting package.",
    inputSchema: {
      packageId: idSchema.describe("Package ID or a domain on the package"),
      domainId: idSchema.describe("Domain ID or domain name"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/domain/${pathID(args.domainId)}/sessionlimits`));
  }
}
