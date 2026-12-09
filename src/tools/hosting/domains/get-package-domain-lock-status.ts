import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPackageDomainLockStatus extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_domain_lock_status";
  protected readonly config = {
    description: "Retrieve whether a domain is unlocked for outbound transfer.",
    inputSchema: { packageId: idSchema.describe("Package ID or domain on the package"), domainId: idSchema.describe("Domain ID or name") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/domain/${pathID(args.domainId)}/canTransfer`));
  }
}
