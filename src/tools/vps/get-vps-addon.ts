import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetVPSAddon extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_vps_addon";
  protected readonly config = {
    description: "Retrieve the ID and product code of a VPS add-on, such as an extra IP address.",
    inputSchema: {
      vpsID: idSchema.describe("VPS ID from List VPS."),
      addonID: idSchema.describe("Add-on ID."),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/vps/${pathID(args.vpsID)}/addon/${pathID(args.addonID)}`));
  }
}
