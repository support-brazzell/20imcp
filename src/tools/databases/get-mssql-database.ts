import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetMSSQLDatabase extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_mssql_database";
  protected readonly config = {
    description: "Retrieve details for one MSSQL database service.",
    inputSchema: { mssqlID: idSchema.describe("MSSQL database service ID") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/mssql/${pathID(args.mssqlID)}`));
  }
}
