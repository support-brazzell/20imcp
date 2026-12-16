import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class SetPHPVersion extends Tool {
  protected readonly name = "set_php_version";
  protected readonly config = {
    description: "Set the site's PHP version. Requires the switchPhpVersion feature; changing versions may break applications.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package"), version: z.string().min(1).describe("PHP version") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/phpVersion`, { value: z.string().min(1).parse(args.version) }));
  }
}
