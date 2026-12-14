import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListMailboxSnapshotJobs extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_mailbox_snapshot_jobs";
  protected readonly config = {
    description: "List queued or running backup/restore jobs for a mailbox Timeline Storage item. Read-only.",
    inputSchema: { packageID: idSchema, mailboxID: idSchema },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };
  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/timelineBackup/mailbox/${pathID(args.mailboxID)}/jobs`));
  }
}
