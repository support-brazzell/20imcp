import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class RenewPremiumMailbox extends Tool {
  protected readonly name = "renew_premium_mailbox";
  protected readonly config = {
    description: "Renew a premium mailbox for one year. This immediately charges the 20i account balance.",
    inputSchema: { resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"), mailboxID: idSchema.describe("Premium mailbox service ID") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/renewPremiumMailbox`, { id: idSchema.parse(args.mailboxID) }));
  }
}
