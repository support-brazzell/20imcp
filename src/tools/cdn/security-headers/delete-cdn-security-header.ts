import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const headerIDSchema = z.number().int().positive().safe();

export class DeleteCDNSecurityHeader extends Tool {
  protected readonly name = "delete_cdn_security_header";
  protected readonly config = {
    description: "Delete one CDN security header by its VirtualHostHeaderId. Removing headers can weaken site security.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      headerID: headerIDSchema.describe("VirtualHostHeaderId of the header to delete"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/deleteCdnSecurityHeader`, {
      headerId: headerIDSchema.parse(args.headerID),
    }));
  }
}
