import { z } from "zod";
import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class SendStackCPPasswordResetEmail extends Tool {
  protected readonly name = "send_stackcp_password_reset_email";
  protected readonly config = {
    description: "Send the configured password-reset email to a StackCP user. This sends an email; its reset link uses your brand's control-panel URL, and the supplied token is embedded in that link.",
    inputSchema: {
      token: z.string().describe("Password reset token"),
      username: z.string().describe("StackCP user's email address"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const query = new URLSearchParams({
      token: args.token as string,
      username: args.username as string,
    });
    return jsonResult(await this.api.get(`/reseller/*/resetPassword?${query}`));
  }
}
