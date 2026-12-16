import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const text = z.string().min(1);
const textOption = text.nullable().optional();
const cpanelSchema = z.enum(["cpaneladmin", "cpanelplus", "cpanelpro", "cpanelpremier", "cpanelpremiercloud"]).nullable().optional();

export class OrderVPS extends Tool {
  protected readonly name = "order_vps";
  protected readonly config = {
    description: "Order a new VPS. This immediately charges the 20i balance; selecting cPanel also orders a licence.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      name: text.describe("VPS display name"), location: textOption.describe("Optional data centre location"),
      os: text.describe("Operating system code"), periodMonths: z.number().int().positive().safe().describe("Contract duration in months"),
      type: text.describe("VPS product type"), cpanel: cpanelSchema.describe("Optional cPanel licence"),
      forUser: textOption.describe("Optional StackCP user tuple"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const location = textOption.parse(args.location);
    const cpanel = cpanelSchema.parse(args.cpanel);
    const forUser = textOption.parse(args.forUser);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/addVPS`, {
      configuration: { Name: text.parse(args.name), ...(location === undefined ? {} : { location }) },
      options: { os: text.parse(args.os) }, periodMonths: z.number().int().positive().safe().parse(args.periodMonths),
      type: text.parse(args.type), ...(cpanel === undefined ? {} : { cpanel }), ...(forUser === undefined ? {} : { forUser }),
    }));
  }
}
