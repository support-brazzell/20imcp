import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class SetInstalledApplicationEnvironment extends Tool {
  protected readonly name = "set_installed_application_environment";
  protected readonly config = {
    description: "Change the runtime environment of an installed application. This modifies the application configuration.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      applicationID: idSchema.describe("Installed application ID"),
      environment: z.string().min(1).describe("Runtime environment value"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const applicationID = idSchema.parse(args.applicationID);
    const environment = z.string().min(1).parse(args.environment);
    return jsonResult(await this.api.post(`/package/${packageID}/web/installedApplications`, {
      setEnv: { id: applicationID, environment },
    }));
  }
}
