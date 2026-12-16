import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const text = z.string().min(1);
const textOption = text.nullable().optional();

export class OrderPremiumMailbox extends Tool {
  protected readonly name = "order_premium_mailbox";
  protected readonly config = {
    description: "Order a premium upgrade for an existing mailbox. This immediately charges the 20i account balance.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      mailboxID: idSchema.describe("Existing mailbox ID"), local: text.describe("Mailbox local part"),
      domain: text.describe("Mailbox domain"), forUser: textOption.describe("Optional StackCP user tuple"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const forUser = textOption.parse(args.forUser);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/addPremiumMailbox`, {
      configuration: { id: idSchema.parse(args.mailboxID), local: text.parse(args.local), domain: text.parse(args.domain) },
      ...(forUser === undefined ? {} : { forUser }),
    }));
  }
}
