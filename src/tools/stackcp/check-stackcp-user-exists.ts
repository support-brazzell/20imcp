import { z } from "zod";
import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class CheckStackCPUserExists extends Tool {
  static readonly readOnly = true;
  protected readonly name = "check_stackcp_user_exists";
  protected readonly config = {
    description: "Check whether a StackCP user exists for an email address.",
    inputSchema: { email: z.string().min(1).describe("Email address to check") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.checkStackCPUserExists(z.string().min(1).parse(args.email)));
  }
}
