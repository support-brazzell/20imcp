import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class AddMultipleCDNFeatures extends Tool {
  protected readonly name = "add_multiple_cdn_features";
  protected readonly config = {
    description: "Enable multiple CDN features on a virtual host in one request. This changes CDN configuration for the package.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      features: z.array(z.string().min(1)).describe("Machine-readable CDN feature identifiers to enable"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/bulkAddCdnFeature`, {
      features: args.features,
    }));
  }
}
