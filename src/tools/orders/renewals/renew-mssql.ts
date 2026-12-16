import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class RenewMSSQL extends Tool {
  protected readonly name = "renew_mssql";
  protected readonly config = {
    description: "Renew an MSSQL database. This charges the 20i account balance.",
    inputSchema: { resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"), databaseID: idSchema.describe("MSSQL database ID") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/renewMssql`, { id: idSchema.parse(args.databaseID) }));
  }
}
