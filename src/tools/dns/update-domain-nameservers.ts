import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

const nameserverSchema = z.array(z.string().min(1));

export class UpdateDomainNameservers extends Tool {
  protected readonly name = "update_domain_nameservers";
  protected readonly config = {
    description: "Add and remove domain nameservers at the registry. Only include names actually changing; retained nameservers must not appear in either list. Changes may disrupt DNS.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain name on the package"),
      domainID: idSchema.describe("Domain ID or name"),
      nameservers: nameserverSchema.describe("Nameserver hostnames to add"),
      oldNameservers: nameserverSchema.describe("Nameserver hostnames to remove"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const domainID = pathID(args.domainID);
    const nameservers = nameserverSchema.parse(args.nameservers);
    const oldNameservers = nameserverSchema.parse(args.oldNameservers);
    const normalize = (name: string) => name.toLowerCase().replace(/\.$/, "");
    const additions = new Set(nameservers.map(normalize));
    if (oldNameservers.some((name) => additions.has(normalize(name)))) {
      throw new Error("A nameserver cannot be both added and removed");
    }
    if (nameservers.length === 0 && oldNameservers.length === 0) {
      throw new Error("At least one nameserver must be added or removed");
    }
    return jsonResult(await this.api.post(`/package/${packageID}/domain/${domainID}/nameservers`, { ns: nameservers, "old-ns": oldNameservers }));
  }
}
