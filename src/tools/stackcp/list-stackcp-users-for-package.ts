import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListStackCPUsersForPackage extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_stackcp_users_for_package";
  protected readonly config = {
    description: "List StackCP users granted access to a package.",
    inputSchema: { packageID: idSchema.describe("Package ID or a domain on the package") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/stackUserList`));
  }
}
