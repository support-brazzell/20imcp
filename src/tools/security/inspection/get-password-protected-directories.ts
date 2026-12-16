import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetPasswordProtectedDirectories extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_password_protected_directories";
  protected readonly config = {
    description: "Retrieve HTTP password protection configuration for a package. The response can contain sensitive authentication information.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/web/passwordProtection`));
  }
}
