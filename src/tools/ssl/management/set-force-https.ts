import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class SetForceHTTPS extends Tool {
  protected readonly name = "set_force_https";
  protected readonly config = {
    description: "Enable or disable the Force SSL flag for a site. Enabling it without working HTTPS can make the site inaccessible.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package"), enabled: z.boolean().describe("Whether to force HTTPS") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/forceSSL`, { value: z.boolean().parse(args.enabled) }));
  }
}
