import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class AssignPackageToWebsiteTurbo extends Tool {
  protected readonly name = "assign_package_to_website_turbo";
  protected readonly config = {
    description:
      "Assign a hosting package to a Website Turbo service and enable its WebsiteTurbo flag. A service can have one assigned package; assigning another moves the benefit. This changes the package's service configuration and may affect which site receives Website Turbo.",
    inputSchema: {
      websiteTurboID: idSchema.describe("Website Turbo service ID from list_website_turbo_services"),
      packageID: idSchema.describe("Package ID to enable Website Turbo on"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const websiteTurboID = pathID(args.websiteTurboID);
    const body = { packageId: idSchema.parse(args.packageID) };

    return jsonResult(await this.api.post(`/website_turbo/${websiteTurboID}/assignPackage`, body));
  }
}
