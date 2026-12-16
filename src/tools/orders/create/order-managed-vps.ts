import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const text = z.string().min(1);
const forUserSchema = text.nullable().optional();
const periodSchema = z.union([z.literal(1), z.literal(12)]);

export class OrderManagedVPS extends Tool {
  protected readonly name = "order_managed_vps";
  protected readonly config = {
    description: "Order a Cloud Server using a fixed 20i product spec. This immediately charges the 20i account balance.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      name: text.describe("Cloud Server display name"), applicationID: text.describe("Application ID to pre-install"),
      location: text.describe("Data centre location"), os: text.describe("Operating system code"),
      periodMonths: periodSchema.describe("Billing period: 1 or 12 months"), type: text.describe("Product spec identifier"),
      forUser: forUserSchema.describe("Optional StackCP user tuple"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const forUser = forUserSchema.parse(args.forUser);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/addManagedVps`, {
      configuration: { Name: text.parse(args.name), ApplicationId: text.parse(args.applicationID), location: text.parse(args.location) },
      options: { os: text.parse(args.os) }, periodMonths: periodSchema.parse(args.periodMonths), type: text.parse(args.type),
      ...(forUser === undefined ? {} : { forUser }),
    }));
  }
}
