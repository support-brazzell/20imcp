import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

const stagingSchema = z.boolean().optional();

export class ReinstallPackageSoftware extends Tool {
  protected readonly name = "reinstall_package_software";
  protected readonly config = {
    description: "Trigger a platform reinstall of software on this web service. Reinstallation can replace existing files and disrupt the site.",
    inputSchema: { packageID: idSchema.describe("Package ID"), staging: stagingSchema.describe("Reinstall the WordPress staging environment instead of live") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const staging = stagingSchema.parse(args.staging);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/reinstall`, staging ? { staging: "1" } : {}));
  }
}
