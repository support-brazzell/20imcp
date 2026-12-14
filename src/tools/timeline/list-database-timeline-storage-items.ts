import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListDatabaseTimelineStorageItems extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_database_timeline_storage_items";
  protected readonly config = {
    description: "List database Timeline Storage items for a package, including snapshot timestamps. Read-only.",
    inputSchema: { packageID: idSchema, databaseID: idSchema },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };
  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/timelineBackup/database/${pathID(args.databaseID)}`));
  }
}
