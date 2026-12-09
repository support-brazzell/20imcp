import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class ListDomains extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_domains";
  protected readonly config = {
    description: "List domain names on the authenticated account.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/domain"));
  }
}
