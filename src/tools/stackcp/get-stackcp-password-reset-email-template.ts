import { Tool } from "../../tool.js";

export class GetStackCPPasswordResetEmailTemplate extends Tool {
  static readonly readOnly = true;

  protected readonly name = "get_stackcp_password_reset_email_template";

  protected readonly config = {
    title: "Get StackCP password reset email template",
    description: "Retrieve the configured or default password reset email template for your StackCP users.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    const template = await this.api.get("/reseller/*/passwordResetEmail");

    if (typeof template !== "string") {
      throw new Error("20i returned an invalid password reset email template");
    }

    return { content: [{ type: "text" as const, text: template }] };
  }
}
