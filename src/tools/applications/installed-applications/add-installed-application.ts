import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";
import { applicationFields, applicationSchema } from "./application-fields.js";

export class AddInstalledApplication extends Tool {
  protected readonly name = "add_installed_application";
  protected readonly config = {
    description: "Create an application on a Cloud Server package, changing its configuration.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain on the package"), ...applicationFields },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const add = applicationSchema.parse(args);
    return jsonResult(await this.api.post(`/package/${packageID}/web/installedApplications`, { add }));
  }
}
