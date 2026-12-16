import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetMSSQLRenewalPrice extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_mssql_renewal_price";
  protected readonly config = {
    description: "Preview the price to renew an MSSQL database for one year. This does not renew it or charge the account.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      databaseID: idSchema.describe("MSSQL database ID"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/renewMssqlPre`, { id: idSchema.parse(args.databaseID) }));
  }
}
