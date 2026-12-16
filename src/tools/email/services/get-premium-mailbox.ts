import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPremiumMailbox extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_premium_mailbox";
  protected readonly config = {
    description: "Retrieve a premium mailbox service ID and email address.",
    inputSchema: { mailboxID: idSchema.describe("Premium mailbox service ID") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/premium_mailbox/${pathID(args.mailboxID)}`));
  }
}
