import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const actionSchema = z.enum(["restore", "mysqlrestore"]);
const targetSchema = z.string().nullable().optional();

export class RestoreDatabaseSnapshot extends Tool {
  protected readonly name = "restore_database_snapshot";
  protected readonly config = {
    description: "Queue a Timeline database backup restore. Depending on action, this can overwrite web files or database content.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or domain on the package"),
      databaseID: idSchema.describe("Database ID"),
      action: actionSchema.describe("restore for full web restore or mysqlrestore for database only"),
      restoreAsOf: z.number().int().safe().describe("Snapshot UNIX timestamp"),
      restorePath: z.string().min(1).describe("Filesystem path to restore into"),
      target: targetSchema.describe("Optional override restore target"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const target = targetSchema.parse(args.target);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/timelineBackup/database/${pathID(args.databaseID)}/restoreSnapshot`, {
      action: actionSchema.parse(args.action),
      RestoreAsOf: z.number().int().safe().parse(args.restoreAsOf),
      RestorePath: z.string().min(1).parse(args.restorePath),
      ...(target === undefined ? {} : { target }),
    }));
  }
}
