import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class UnlockVPSVNC extends Tool {
  protected readonly name = "unlock_vps_vnc";
  protected readonly config = {
    description: "Grant an IP address or CIDR prefix access to the VPS VNC console.",
    inputSchema: { vpsID: idSchema.describe("VPS ID"), ipAddress: z.string().min(1).describe("IP address or CIDR prefix") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/unlockVnc`, {
      IpAddress: z.string().min(1).parse(args.ipAddress),
    }));
  }
}
