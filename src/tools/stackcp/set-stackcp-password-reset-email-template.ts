import { z } from "zod";
import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class SetStackCPPasswordResetEmailTemplate extends Tool {
  protected readonly name = "set_stackcp_password_reset_email_template";
  protected readonly config = {
    description: "Replace the StackCP password-reset email template. This changes the template used for future password-reset emails.",
    inputSchema: { content: z.string().describe("The entire email template content") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post("/reseller/*/passwordResetEmail", { content: args.content as string }));
  }
}
