import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class SendStackCPWelcomeEmail extends Tool {
  protected readonly name = "send_stackcp_welcome_email";
  protected readonly config = {
    description: "Send or resend the package welcome email to its associated StackCP users, or an optional override recipient. This sends email; it is a no-op if the bundle type has no welcome email template.",
    inputSchema: {
      packageID: idSchema.describe("Package ID, or a domain name on the package"),
      toAddress: z.string().nullable().optional().describe("Optional recipient address override"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const body = args.toAddress === undefined ? {} : { toAddress: args.toAddress };
    return jsonResult(await this.api.post(`/package/${packageID}/sendWelcome`, body));
  }
}
