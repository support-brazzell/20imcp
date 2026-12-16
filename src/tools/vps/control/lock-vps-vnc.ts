import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class LockVPSVNC extends Tool {
  protected readonly name = "lock_vps_vnc";
  protected readonly config = {
    description: "Remove all VNC IP access list entries, blocking VNC access from every address.",
    inputSchema: { vpsID: idSchema.describe("VPS ID") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/lockVnc`, {}));
  }
}
