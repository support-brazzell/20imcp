import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const redirectsSchema = z.array(z.strictObject({
  domain: z.string().min(1),
  from: z.string().min(1),
  to: z.string().min(1),
  type: z.enum(["301", "303", "307"]),
}));

export class SetSiteRedirects extends Tool {
  protected readonly name = "set_site_redirects";
  protected readonly config = {
    description: "Set website redirects. This changes request routing and may replace existing redirects.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package"), redirects: redirectsSchema.describe("Redirect entries to set") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/redirects`, { redirects: redirectsSchema.parse(args.redirects) }));
  }
}
