import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetMailboxQuotaAddon extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_mailbox_quota_addon";
  protected readonly config = {
    description: "Retrieve a mailbox quota add-on service.",
    inputSchema: { addonID: idSchema.describe("Mailbox quota add-on service ID") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/mailbox_quota_addon/${pathID(args.addonID)}`));
  }
}
