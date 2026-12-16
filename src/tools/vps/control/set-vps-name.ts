import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const nameSchema = z.string().min(1).max(255);

export class SetVPSName extends Tool {
  protected readonly name = "set_vps_name";
  protected readonly config = {
    description: "Set the human-readable VPS name.",
    inputSchema: { vpsID: idSchema.describe("VPS ID"), name: nameSchema.describe("New name, at most 255 characters") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/name`, { name: nameSchema.parse(args.name) }));
  }
}
