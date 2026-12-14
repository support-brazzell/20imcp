import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ReplyToStackCPTicket extends Tool {
  protected readonly name = "reply_to_stackcp_ticket";
  protected readonly config = {
    description: "Add a staff reply or internal note to a StackCP ticket. Public replies may be emailed to the user and can change ticket status; internal notes are not visible to the user. Supply the documented department and status IDs.",
    inputSchema: {
      stackTicketID: idSchema.describe("StackCP ticket ID"),
      body: z.string().max(65000).describe("Reply text, up to 65,000 characters"),
      department: z.string().describe("Department ID to move the ticket to"),
      internal: z.boolean().describe("Whether this is an internal note"),
      status: z.string().describe("Status ID to move the ticket to"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const ticketID = pathID(args.stackTicketID);
    return jsonResult(await this.api.post(`/reseller/*/stackTicket/${ticketID}/reply`, {
      body: args.body as string,
      department: args.department as string,
      internal: args.internal as boolean,
      status: args.status as string,
    }));
  }
}
