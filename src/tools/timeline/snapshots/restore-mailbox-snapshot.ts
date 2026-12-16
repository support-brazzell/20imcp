import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const temporarySchema = z.boolean().nullable().optional();

export class RestoreMailboxSnapshot extends Tool {
  protected readonly name = "restore_mailbox_snapshot";
  protected readonly config = {
    description: "Queue a mailbox restore. This can overwrite the original mailbox; tempMailboxRestore requests a temp- prefixed mailbox instead. A missing target may be created.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or domain on the package"),
      mailboxID: idSchema.describe("Mailbox ID"),
      timestamp: z.string().min(1).describe("Snapshot timestamp in ISO8601 or Y-m-d H:i:s format"),
      tempMailboxRestore: temporarySchema.describe("Restore to a temp- prefixed mailbox"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const timestamp = z.string().min(1).parse(args.timestamp);
    const tempMailboxRestore = temporarySchema.parse(args.tempMailboxRestore);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/timelineBackup/mailbox/${pathID(args.mailboxID)}/restoreSnapshot`, {
      timestamp, ...(tempMailboxRestore === undefined ? {} : { tempMailboxRestore }),
    }));
  }
}
