import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class ListServiceChangeRequests extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_service_change_requests";
  protected readonly config = {
    description: "List known service change requests and their status for the authenticated reseller.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/reseller/*/serviceChangeData"));
  }
}
