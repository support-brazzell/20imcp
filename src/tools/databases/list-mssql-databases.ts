import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class ListMSSQLDatabases extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_mssql_databases";
  protected readonly config = {
    description: "List MSSQL database services available to the reseller.",
    inputSchema: {},
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/mssql"));
  }
}
