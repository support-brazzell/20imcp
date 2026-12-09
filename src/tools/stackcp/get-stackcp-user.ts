import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetStackCPUser extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_stackcp_user";
  protected readonly config = {
    description: "Retrieve a StackCP user's details.",
    inputSchema: { stackUserId: idSchema.describe("StackCP user ID") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/reseller/*/stackUser/${pathID(args.stackUserId)}`));
  }
}
