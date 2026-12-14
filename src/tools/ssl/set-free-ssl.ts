import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";
import { z } from "zod";

export class SetFreeSSL extends Tool {
  protected readonly name = "set_free_ssl";
  protected readonly config = {
    description: "Enable or disable free SSL for a package name. The platform checks nameserver and virtual-host eligibility and may install or remove a certificate.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      name: z.string().min(1).describe("The web name to toggle free SSL for"),
      enabled: z.boolean().describe("Whether free SSL should be enabled"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const name = z.string().min(1).parse(args.name);
    const enabled = z.boolean().parse(args.enabled);

    return jsonResult(await this.api.post(`/package/${packageID}/web/freeSSL`, { name, enabled }));
  }
}
