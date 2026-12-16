import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetVPSFeatureLimits extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_vps_feature_limits";
  protected readonly config = {
    description: "Retrieve feature limits for the current user of a VPS service.",
    inputSchema: { vpsID: idSchema.describe("VPS ID") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/limits`, {}));
  }
}
