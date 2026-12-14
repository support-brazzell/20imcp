import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetTimelineStorageSiteItem extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_timeline_storage_site_item";
  protected readonly config = {
    description: "Retrieve a site's Timeline Storage item, including snapshots and job queues.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/timelineBackup`));
  }
}
