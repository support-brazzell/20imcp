import { Tool } from "../../../tool.js";
import { jsonResult } from "../../../helpers/index.js";

export class ListPackageTypes extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_package_types";
  protected readonly config = {
    description: "List package types for the authenticated reseller.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/reseller/*/packageTypes"));
  }
}
