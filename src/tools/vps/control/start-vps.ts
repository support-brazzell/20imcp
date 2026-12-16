import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class StartVPS extends Tool {
  protected readonly name = "start_vps";
  protected readonly config = {
    description: "Power on a stopped VPS.",
    inputSchema: { vpsID: idSchema.describe("VPS ID") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/start`, {}));
  }
}
