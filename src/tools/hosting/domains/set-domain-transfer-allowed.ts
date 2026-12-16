import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class SetDomainTransferAllowed extends Tool {
  protected readonly name = "set_domain_transfer_allowed";
  protected readonly config = {
    description: "Change a domain's registry transfer lock. Allowing transfers unlocks the domain for outbound transfer.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"),
      domainID: idSchema.describe("20i domain service ID or name"),
      allowed: z.boolean().describe("True unlocks and allows transfers; false locks them"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/canTransfer`, {
      enable: z.boolean().parse(args.allowed),
    }));
  }
}
