import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class ChangeDomainIPSTag extends Tool {
  protected readonly name = "change_domain_ips_tag";
  protected readonly config = {
    description: "Change a .uk domain's IPS tag and immediately transfer it to the gaining registrar. This cannot be undone from this account.",
    inputSchema: {
      packageID: idSchema.describe("Package ID"),
      domainID: idSchema.describe("20i domain service ID or name"),
      newTag: z.string().min(1).describe("Gaining registrar IPS tag"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/tag`, {
      "new-tag": z.string().min(1).parse(args.newTag),
    }));
  }
}
