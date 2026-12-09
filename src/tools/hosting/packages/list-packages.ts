import { Tool } from "../../../tool.js";
import { jsonResult } from "../../../helpers/index.js";

export class ListPackages extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_packages";
  protected readonly config = {
    description: "List hosting packages for the authenticated reseller.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/package"));
  }
}
