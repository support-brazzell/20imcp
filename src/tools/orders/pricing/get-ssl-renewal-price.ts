import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const periodSchema = z.number().int().positive().safe();

export class GetSSLRenewalPrice extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_ssl_renewal_price";
  protected readonly config = {
    description: "Preview the SSL certificate renewal price for a number of months. This does not renew it or charge the account.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      certificateID: idSchema.describe("SSL certificate service ID"),
      periodMonths: periodSchema.describe("Number of months"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/renewTlsCertificatePre`, {
      id: idSchema.parse(args.certificateID), periodMonths: periodSchema.parse(args.periodMonths),
    }));
  }
}
