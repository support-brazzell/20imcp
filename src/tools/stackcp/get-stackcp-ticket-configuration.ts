import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class GetStackCPTicketConfiguration extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_stackcp_ticket_configuration";
  protected readonly config = {
    description: "Retrieve StackCP ticket configuration for the authenticated reseller.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/reseller/*/stackTicket/configuration"));
  }
}
