import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class AddVPSIPv6Address extends Tool {
  protected readonly name = "add_vps_ipv6_address";
  protected readonly config = {
    description: "Allocate a free IPv6 address to the VPS. A VPS can have only one IPv6 address.",
    inputSchema: { vpsID: idSchema.describe("VPS ID") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/ipv6Address`, { version: "6" }));
  }
}
