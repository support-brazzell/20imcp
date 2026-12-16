import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const sourceSchema = z.enum(["live", "staging"]);

export class CloneWordPressStaging extends Tool {
  protected readonly name = "clone_wordpress_staging";
  protected readonly config = {
    description: "Clone WordPress from live to staging or staging to live. This can overwrite the destination site and its data.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      source: sourceSchema.describe("live copies to staging; staging copies to live"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/wordpressStaging`, { type: sourceSchema.parse(args.source) }));
  }
}
