import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListPackageMSSQLDatabases extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_package_mssql_databases";
  protected readonly config = {
    description: "List MSSQL databases for a hosting package.",
    inputSchema: { packageID: idSchema.describe("Hosting package ID or domain reference") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/mssqlDatabases`));
  }
}
