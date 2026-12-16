import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class RecycleApplicationPool extends Tool {
  protected readonly name = "recycle_application_pool";
  protected readonly config = {
    description: "Recycle the Windows IIS application pool for a virtual host, restarting its worker process.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/recycleApplicationPool`, {}));
  }
}
