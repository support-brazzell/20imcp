import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetDatabase extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_database";
  protected readonly config = {
    description: "Retrieve details for one database. The documented server and host values are internal access hostnames.",
    inputSchema: {
      packageID: idSchema.describe("Hosting package ID or domain reference"),
      databaseID: idSchema.describe("Database ID"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(
      `/package/${pathID(args.packageID)}/web/database/${pathID(args.databaseID)}`,
    ));
  }
}
