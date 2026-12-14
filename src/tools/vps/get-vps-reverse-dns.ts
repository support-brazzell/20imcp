import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetVPSReverseDNS extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_vps_reverse_dns";
  protected readonly config = {
    description: "Retrieve reverse DNS configuration for a VPS.",
    inputSchema: { vpsID: idSchema.describe("VPS ID from List VPS.") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/vps/${pathID(args.vpsID)}/reverseDNS`));
  }
}
