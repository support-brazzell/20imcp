import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

const addressesSchema = z.array(z.string().min(1)).nullable();

export class SetBlockedIPAddresses extends Tool {
  protected readonly name = "set_blocked_ip_addresses";
  protected readonly config = {
    description: "Replace a virtual host's blocked IP address and CIDR list. Omit ipAddresses or pass null to clear all blocked addresses; this changes access to the site.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or domain name on the package"),
      ipAddresses: addressesSchema.optional().describe("IP addresses/CIDR ranges to block, or null to clear all. Omission also clears the list."),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const ipAddresses = args.ipAddresses === undefined ? undefined : addressesSchema.parse(args.ipAddresses);
    const body = ipAddresses === undefined ? {} : { ip_addresses: ipAddresses };
    return jsonResult(await this.api.post(`/package/${packageID}/web/blockedIpAddresses`, body));
  }
}
