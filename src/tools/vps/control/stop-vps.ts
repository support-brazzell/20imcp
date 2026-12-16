import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class StopVPS extends Tool {
  protected readonly name = "stop_vps";
  protected readonly config = {
    description: "Gracefully shut down a VPS, stopping all of its services.",
    inputSchema: { vpsID: idSchema.describe("VPS ID") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/stop`, {}));
  }
}
