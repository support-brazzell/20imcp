import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const periodSchema = z.number().int().positive().safe();

export class RenewCloudServer extends Tool {
  protected readonly name = "renew_cloud_server";
  protected readonly config = {
    description: "Renew a Cloud Server subscription. This immediately charges the 20i account balance.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      cloudServerID: idSchema.describe("Cloud Server ID"), periodMonths: periodSchema.describe("Number of months"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/renewCloudServer`, {
      id: idSchema.parse(args.cloudServerID), periodMonths: periodSchema.parse(args.periodMonths),
    }));
  }
}
