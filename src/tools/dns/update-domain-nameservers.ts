import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

const nameserverSchema = z.array(z.string().min(1)).min(1);

export class UpdateDomainNameservers extends Tool {
  protected readonly name = "update_domain_nameservers";
  protected readonly config = {
    description: "Replace a domain's nameservers. This changes the domain's delegation and may disrupt DNS until the new nameservers are configured.",
    inputSchema: {
      domainID: idSchema.describe("Domain ID or name"),
      nameservers: nameserverSchema.describe("Complete nameserver list to set on the domain"),
      oldNameservers: z.array(z.string().min(1)).describe("Current nameservers, required by the API as old-ns"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const domainID = pathID(args.domainID);
    const nameservers = nameserverSchema.parse(args.nameservers);
    const oldNameservers = z.array(z.string().min(1)).parse(args.oldNameservers);
    return jsonResult(await this.api.post(`/domain/${domainID}/nameservers`, { ns: nameservers, "old-ns": oldNameservers }));
  }
}
