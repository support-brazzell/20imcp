import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetDomainMaximumRenewalPeriod extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_domain_maximum_renewal_period";
  protected readonly config = {
    description: "Calculate the maximum renewal period given the domain's current expiry date.",
    inputSchema: {
      packageId: idSchema.describe("Package ID or domain on the package"),
      domainId: idSchema.describe("Domain ID or name"),
      expiryDate: z.string().min(1).describe("Current expiry date, e.g. 2026-04-01T00:00:00Z"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.getMaximumDomainRenewalPeriod(pathID(args.packageId), pathID(args.domainId), z.string().min(1).parse(args.expiryDate)));
  }
}
