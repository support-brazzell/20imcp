import { Tool } from "../../../tool.js";
import { jsonResult } from "../../../helpers/index.js";

export class ListPremiumMailboxes extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_premium_mailboxes";
  protected readonly config = {
    description: "List premium mailbox services.",
    inputSchema: {},
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/premium_mailbox"));
  }
}
