import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class TakeDatabaseSnapshot extends Tool {
  protected readonly name = "take_database_snapshot";
  protected readonly config = {
    description: "Queue an on-demand database snapshot; use Timeline jobs to track progress.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain on the package"), databaseID: idSchema.describe("Database ID") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/timelineBackup/database/${pathID(args.databaseID)}/takeSnapshot`, {}));
  }
}
