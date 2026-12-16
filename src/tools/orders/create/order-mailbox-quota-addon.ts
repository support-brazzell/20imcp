import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const text = z.string().min(1);
const textOption = text.nullable().optional();

export class OrderMailboxQuotaAddon extends Tool {
  protected readonly name = "order_mailbox_quota_addon";
  protected readonly config = {
    description: "Order a 10 GB mailbox quota add-on for a fixed 12-month term. This immediately charges the 20i account balance.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      mailboxID: idSchema.describe("Existing mailbox ID"), local: text.describe("Mailbox local part"),
      domain: text.describe("Mailbox domain"), mailbox: text.describe("Full mailbox address"),
      owner: textOption.describe("Optional StackCP user tuple owning the mailbox"),
      forUser: textOption.describe("Optional StackCP user tuple to assign the add-on to"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const owner = textOption.parse(args.owner);
    const forUser = textOption.parse(args.forUser);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/addMailboxQuotaAddon`, {
      mailbox: text.parse(args.mailbox),
      configuration: {
        id: idSchema.parse(args.mailboxID), local: text.parse(args.local), domain: text.parse(args.domain),
        ...(owner === undefined ? {} : { forUser: owner }),
      },
      ...(forUser === undefined ? {} : { forUser }),
    }));
  }
}
