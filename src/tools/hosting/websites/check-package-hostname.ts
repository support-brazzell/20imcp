import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class CheckPackageHostname extends Tool {
  static readonly readOnly = true;
  protected readonly name = "check_package_hostname";
  protected readonly config = {
    description: "Classify a hostname as a domain or subdomain on a package.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain on the package"), domain: z.string().min(1).describe("Hostname to inspect") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.checkPackageHostname(pathID(args.packageID), z.string().min(1).parse(args.domain)));
  }
}
