import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetMailboxTimelineStorageItem extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_mailbox_timeline_storage_item";
  protected readonly config = {
    description: "Retrieve a mailbox Timeline Storage item and its snapshot timestamps. Read-only.",
    inputSchema: { packageID: idSchema, mailboxID: idSchema },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };
  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/timelineBackup/mailbox/${pathID(args.mailboxID)}`));
  }
}
