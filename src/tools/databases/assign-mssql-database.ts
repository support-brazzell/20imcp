import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class AssignMSSQLDatabase extends Tool {
  protected readonly name = "assign_mssql_database";
  protected readonly config = {
    description: "Associate an MSSQL database service with a hosting package. This changes the service assignment.",
    inputSchema: {
      mssqlID: idSchema.describe("MSSQL database service ID"),
      packageID: z.number().int().positive().describe("Hosting package ID"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const mssqlID = pathID(args.mssqlID);
    const packageID = z.number().int().positive().parse(args.packageID);
    return jsonResult(await this.api.post(`/mssql/${mssqlID}/package`, { packageId: packageID }));
  }
}
