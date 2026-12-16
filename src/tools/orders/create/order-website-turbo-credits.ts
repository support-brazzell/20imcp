import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const quantitySchema = z.number().int().min(1).max(10);

export class OrderWebsiteTurboCredits extends Tool {
  protected readonly name = "order_website_turbo_credits";
  protected readonly config = {
    description: "Order Website Turbo credits. This immediately charges the 20i account balance; eligible invoiced enterprise resellers are billed separately.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      quantity: quantitySchema.describe("Number of credits, from 1 to 10"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/addWebsiteTurboCredits`, { quantity: quantitySchema.parse(args.quantity) }));
  }
}
