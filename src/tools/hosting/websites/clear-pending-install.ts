import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class ClearPendingInstall extends Tool {
  protected readonly name = "clear_pending_install";
  protected readonly config = {
    description: "Clear a virtual host's pending installation state so a fresh installation can start. This changes state despite using GET.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/clearPendingInstall`));
  }
}
