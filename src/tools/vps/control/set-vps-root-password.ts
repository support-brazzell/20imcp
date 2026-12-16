import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class SetVPSRootPassword extends Tool {
  protected readonly name = "set_vps_root_password";
  protected readonly config = {
    description: "Reset the root password for a Linux VPS. The VPS immediately reboots, interrupting service. Windows VPS instances are not supported.",
    inputSchema: { vpsID: idSchema.describe("VPS ID"), password: z.string().min(1).describe("New root password; sensitive") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/changePassword`, { password: z.string().min(1).parse(args.password) }));
  }
}
