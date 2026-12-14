import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetBlockedIPAddresses extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_blocked_ip_addresses";
  protected readonly config = {
    description: "Retrieve the blocked IP addresses and CIDR ranges for a virtual host. Returns null when no block list is configured.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain name on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/blockedIpAddresses`));
  }
}
