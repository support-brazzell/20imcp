import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetDatabaseUser extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_database_user";
  protected readonly config = {
    description: "Retrieve one database user.",
    inputSchema: {
      packageID: idSchema.describe("Hosting package ID or domain reference"),
      databaseID: idSchema.describe("Database ID"),
      userID: idSchema.describe("Database user ID"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(
      `/package/${pathID(args.packageID)}/web/database/${pathID(args.databaseID)}/user/${pathID(args.userID)}`,
    ));
  }
}
