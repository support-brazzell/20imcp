import { Tool } from "../../../tool.js";
import { jsonResult } from "../../../helpers/index.js";

export class ListMailboxQuotaAddons extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_mailbox_quota_addons";
  protected readonly config = {
    description: "List mailbox quota add-on services.",
    inputSchema: {},
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/mailbox_quota_addon"));
  }
}
