import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";
import { applicationFields, applicationSchema } from "./application-fields.js";

export class UpdateInstalledApplication extends Tool {
  protected readonly name = "update_installed_application";
  protected readonly config = {
    description: "Update an application on a Cloud Server package, changing its configuration.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or domain on the package"),
      applicationID: idSchema.describe("Installed application ID"),
      ...applicationFields,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const id = idSchema.parse(args.applicationID);
    const fields = applicationSchema.parse(args);
    return jsonResult(await this.api.post(`/package/${packageID}/web/installedApplications`, { update: { id, ...fields } }));
  }
}
