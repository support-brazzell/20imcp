import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const actionSchema = z.enum(["enable", "disable", "purge"]);

export class ManageCDN extends Tool {
  protected readonly name = "manage_cdn";
  protected readonly config = {
    description: "Enable, disable, or purge the CDN for a package. Enabling or disabling also purges its cache.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      action: actionSchema.describe("CDN operation"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/manageCdn`, {
      action: actionSchema.parse(args.action),
    }));
  }
}
