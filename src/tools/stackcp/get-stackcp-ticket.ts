import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetStackCPTicket extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_stackcp_ticket";
  protected readonly config = {
    description: "Retrieve a StackCP ticket and its updates, including internal notes.",
    inputSchema: { stackTicketID: idSchema.describe("StackCP ticket ID") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/reseller/*/stackTicket/${pathID(args.stackTicketID)}`));
  }
}
