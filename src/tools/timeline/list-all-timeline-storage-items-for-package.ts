import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListAllTimelineStorageItemsForPackage extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_all_timeline_storage_items_for_package";
  protected readonly config = {
    description: "List all Timeline Storage items for a package. Read-only.",
    inputSchema: { packageID: idSchema },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };
  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/timelineStorages`));
  }
}
