import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListStackCPUsersForDomain extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_stackcp_users_for_domain";
  protected readonly config = {
    description: "List StackCP users granted access to a domain.",
    inputSchema: { packageId: idSchema.describe("Package ID or a domain on the package"), domainId: idSchema.describe("Domain ID or domain name") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageId)}/domain/${pathID(args.domainId)}/stackUserList`));
  }
}
