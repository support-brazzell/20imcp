import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageDomainLockStatus extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_domain_lock_status";
  protected readonly config = {
    description: "Retrieve whether a domain is unlocked for outbound transfer.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain on the package"), domainID: idSchema.describe("Domain ID or name") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/canTransfer`));
  }
}
