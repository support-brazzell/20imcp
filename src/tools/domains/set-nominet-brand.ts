import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

const actionSchema = z.enum(["c", "u", "d"]);
const textOption = z.string().nullable().optional();

export class SetNominetBrand extends Tool {
  protected readonly name = "set_nominet_brand";
  protected readonly config = {
    description: "Create, update, or delete Nominet reseller brand settings. Deleting removes the brand; contact information may be published in UK WHOIS records.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      action: actionSchema.describe("c creates, u updates, d deletes the brand"),
      email: textOption.describe("Support email"), tradingName: textOption.describe("Reseller trading name"),
      url: textOption.describe("Support URL"), voice: textOption.describe("Phone number shown in WHOIS"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const email = textOption.parse(args.email);
    const tradingName = textOption.parse(args.tradingName);
    const url = textOption.parse(args.url);
    const voice = textOption.parse(args.voice);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/nominetBrand`, {
      nominetReseller: actionSchema.parse(args.action),
      ...(email === undefined ? {} : { ukResellerEmail: email }),
      ...(tradingName === undefined ? {} : { ukResellerTradingName: tradingName }),
      ...(url === undefined ? {} : { ukResellerUrl: url }),
      ...(voice === undefined ? {} : { ukResellerVoice: voice }),
    }));
  }
}
