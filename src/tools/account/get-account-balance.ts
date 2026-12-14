import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class GetAccountBalance extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_account_balance";
  protected readonly config = {
    description: "Retrieve the authenticated reseller's account balance.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/reseller/*/accountBalance"));
  }
}
