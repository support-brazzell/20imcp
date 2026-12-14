import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListVPSDisks extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_vps_disks";
  protected readonly config = {
    description: "List disks for a VPS.",
    inputSchema: { vpsID: idSchema.describe("VPS ID from List VPS.") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/vps/${pathID(args.vpsID)}/disk`));
  }
}
