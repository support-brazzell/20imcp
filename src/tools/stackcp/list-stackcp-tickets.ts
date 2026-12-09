import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class ListStackCPTickets extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_stackcp_tickets";
  protected readonly config = {
    description: "List StackCP ticket summaries for the authenticated reseller.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/reseller/*/stackTicket"));
  }
}
