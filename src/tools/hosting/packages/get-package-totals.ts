import { Tool } from "../../../tool.js";
import { jsonResult } from "../../../helpers/index.js";

export class GetPackageTotals extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_package_totals";
  protected readonly config = {
    description: "Retrieve hosting package totals by platform for the authenticated reseller.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/reseller/*/packageCount"));
  }
}
