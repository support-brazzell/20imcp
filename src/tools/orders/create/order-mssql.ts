import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class OrderMSSQL extends Tool {
  protected readonly name = "order_mssql";
  protected readonly config = {
    description: "Order an MSSQL database allowance. This immediately charges the 20i account balance; the allowance must then be assigned to a package.",
    inputSchema: { resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/addMssql`, {}));
  }
}
