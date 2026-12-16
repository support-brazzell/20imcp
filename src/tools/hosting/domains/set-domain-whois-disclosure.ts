import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class SetDomainWHOISDisclosure extends Tool {
  protected readonly name = "set_domain_whois_disclosure";
  protected readonly config = {
    description: "Update registry WHOIS contact disclosure. Check the current disclosure settings first; this is currently meaningful for Nominet .uk domains.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"),
      domainID: idSchema.describe("20i domain service ID or name"),
      enabled: z.boolean().describe("True enables disclosure; false suppresses it"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/optOut`, {
      enabled: z.boolean().parse(args.enabled),
    }));
  }
}
