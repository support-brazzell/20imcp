import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const reasonSchema = z.string().nullable().optional();

export class CancelVPS extends Tool {
  protected readonly name = "cancel_vps";
  protected readonly config = {
    description: "Immediately and irreversibly cancel a VPS. The service and all its data are permanently destroyed.",
    inputSchema: { vpsID: idSchema.describe("VPS ID"), reason: reasonSchema.describe("Optional cancellation reason recorded against the contract") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const reason = reasonSchema.parse(args.reason);
    return jsonResult(await this.api.post(`/vps/${pathID(args.vpsID)}/deleteServer`, reason === undefined ? {} : { reason }));
  }
}
