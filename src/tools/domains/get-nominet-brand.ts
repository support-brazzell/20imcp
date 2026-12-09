import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class GetNominetBrand extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_nominet_brand";
  protected readonly config = {
    description: "Retrieve the authenticated reseller's Nominet brand settings.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/reseller/*/nominetBrand"));
  }
}
