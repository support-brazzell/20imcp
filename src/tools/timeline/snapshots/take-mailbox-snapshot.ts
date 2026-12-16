import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class TakeMailboxSnapshot extends Tool {
  protected readonly name = "take_mailbox_snapshot";
  protected readonly config = {
    description: "Queue an on-demand mailbox snapshot; use Timeline jobs to track progress.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain on the package"), mailboxID: idSchema.describe("Mailbox ID") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/timelineBackup/mailbox/${pathID(args.mailboxID)}/takeSnapshot`, {}));
  }
}
