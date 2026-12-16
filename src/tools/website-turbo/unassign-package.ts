import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class UnassignPackageFromWebsiteTurbo extends Tool {
  protected readonly name = "unassign_package_from_website_turbo";
  protected readonly config = {
    description: "Remove the package assignment from a Website Turbo service and disable the flag on its virtual host.",
    inputSchema: { websiteTurboID: idSchema.describe("Website Turbo service ID") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/website_turbo/${pathID(args.websiteTurboID)}/unAssignPackage`, {}));
  }
}
