import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const periodSchema = z.number().int().positive().safe();

export class RenewSSLCertificate extends Tool {
  protected readonly name = "renew_ssl_certificate";
  protected readonly config = {
    description: "Renew an SSL certificate. This charges the 20i account balance; use the renewal price preview first.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      certificateID: idSchema.describe("SSL certificate service ID"),
      periodMonths: periodSchema.describe("Number of months"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/renewTlsCertificate`, {
      id: idSchema.parse(args.certificateID), periodMonths: periodSchema.parse(args.periodMonths),
    }));
  }
}
