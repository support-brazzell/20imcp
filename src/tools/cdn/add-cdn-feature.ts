import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class AddCDNFeature extends Tool {
  protected readonly name = "add_cdn_feature";
  protected readonly config = {
    description: "Enable one CDN feature on a virtual host. This changes CDN configuration for the package.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      feature: z.string().min(1).describe("Machine-readable CDN feature identifier to enable"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/addCdnFeature`, {
      feature: args.feature,
    }));
  }
}
