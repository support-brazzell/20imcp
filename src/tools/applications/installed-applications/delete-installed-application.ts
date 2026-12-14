import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class DeleteInstalledApplication extends Tool {
  protected readonly name = "delete_installed_application";
  protected readonly config = {
    description: "Delete an installed application from a Cloud Server package. This removes the application and may be irreversible.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      applicationID: idSchema.describe("Installed application ID"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const applicationID = idSchema.parse(args.applicationID);
    return jsonResult(await this.api.post(`/package/${packageID}/web/installedApplications`, {
      delete: { id: applicationID },
    }));
  }
}
