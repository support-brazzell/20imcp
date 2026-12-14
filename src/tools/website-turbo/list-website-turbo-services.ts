import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class ListWebsiteTurboServices extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_website_turbo_services";
  protected readonly config = {
    description: "List Website Turbo services on the authenticated account.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/website_turbo"));
  }
}
