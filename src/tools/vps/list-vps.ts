import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class ListVPS extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_vps";
  protected readonly config = {
    description: "List VPS services on the account.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/vps"));
  }
}
