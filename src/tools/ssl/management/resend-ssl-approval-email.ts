import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class ResendSSLApprovalEmail extends Tool {
  protected readonly name = "resend_ssl_approval_email";
  protected readonly config = {
    description: "Resend the domain-control validation approval email for a pending email-validated SSL certificate.",
    inputSchema: { certificateID: idSchema.describe("TLS certificate service ID") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/tls_certificate/${pathID(args.certificateID)}/retryApproval`, {}));
  }
}
