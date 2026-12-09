import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class ListPremiumTLDTypes extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_premium_tld_types";
  protected readonly config = {
    description: "List premium pricing group codes for supported TLDs.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/domainPremiumType"));
  }
}
