import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageDomainTransferInfo extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_domain_transfer_info";
  protected readonly config = {
    description: "Retrieve transfer information for a domain.",
    inputSchema: { packageId: idSchema.describe("Package ID or domain on the package"), domainId: idSchema.describe("Domain ID or name") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/domain/${pathID(args.domainId)}/transferInfo`));
  }
}
