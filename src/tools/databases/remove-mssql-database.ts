import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class RemoveMSSQLDatabase extends Tool {
  protected readonly name = "remove_mssql_database";
  protected readonly config = {
    description: "Permanently delete an MSSQL database and release its slot from the package allowance. This destructive action may be irreversible.",
    inputSchema: {
      packageID: idSchema.describe("Hosting package ID or domain reference"),
      id: z.number().int().positive().describe("MSSQL database ID to remove"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const id = z.number().int().positive().parse(args.id);
    return jsonResult(await this.api.post(`/package/${packageID}/web/removeMssqlDatabase`, { id }));
  }
}
