import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class RebootVPS extends Tool {
  protected readonly name = "reboot_vps";
  protected readonly config = {
    description: "Hard reboot a VPS. This interrupts all services running on it.",
    inputSchema: { vpsID: idSchema.describe("VPS ID") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/reboot`, {}));
  }
}
