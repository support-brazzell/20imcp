import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const periodSchema = z.number().int().positive().safe();
const classCodeSchema = z.enum(["tucows-rapidssl", "tucows-rapidssl_wildcard", "tucows-truebizid_ev"]);

export class OrderSSLCertificate extends Tool {
  protected readonly name = "order_ssl_certificate";
  protected readonly config = {
    description: "Order a TLS certificate and charge the 20i account balance. Returns the new certificate service ID. The configuration options vary by certificate type and are not enumerated by the API documentation.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      classCode: classCodeSchema.describe("Certificate product type: Simple SSL, Wildcard SSL or Extended Validation SSL"),
      configuration: z.json().describe("Additional certificate configuration; options vary by certificate type and are not documented"),
      name: z.string().min(1).describe("Domain name the certificate is for, such as example.com"),
      periodMonths: periodSchema.describe("Certificate duration in months, such as 12"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/addTlsCertificate`, {
      "class-code": classCodeSchema.parse(args.classCode),
      configuration: z.json().parse(args.configuration),
      name: z.string().min(1).parse(args.name),
      periodMonths: periodSchema.parse(args.periodMonths),
    }));
  }
}
