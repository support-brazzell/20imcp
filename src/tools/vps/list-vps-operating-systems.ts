import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListVPSOperatingSystems extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_vps_operating_systems";
  protected readonly config = {
    description: "List operating systems available when rebuilding a VPS.",
    inputSchema: { vpsID: idSchema.describe("VPS ID from List VPS.") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/vps/${pathID(args.vpsID)}/rebuildOperatingSystems`));
  }
}
