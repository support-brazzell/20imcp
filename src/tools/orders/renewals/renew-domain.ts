import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const yearsSchema = z.number().int().positive().safe();
const privacySchema = z.boolean().nullable().optional();

export class RenewDomain extends Tool {
  protected readonly name = "renew_domain";
  protected readonly config = {
    description: "Renew a domain for a number of years. This immediately charges the 20i account balance; privacy may also be renewed.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      name: z.string().min(1).describe("Domain name"),
      years: yearsSchema.describe("Number of years"),
      renewPrivacy: privacySchema.describe("Whether to renew the associated privacy service"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const renewPrivacy = privacySchema.parse(args.renewPrivacy);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/renewDomain`, {
      name: z.string().min(1).parse(args.name), years: yearsSchema.parse(args.years),
      ...(renewPrivacy === undefined ? {} : { renewPrivacy }),
    }));
  }
}
