import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetStackCPUserFTPLocks extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_stackcp_user_ftp_locks";
  protected readonly config = {
    description: "Retrieve FTP IP access restrictions for a StackCP user.",
    inputSchema: { stackUserId: idSchema.describe("StackCP user ID") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/reseller/*/stackUser/${pathID(args.stackUserId)}/ftpLocks`));
  }
}
