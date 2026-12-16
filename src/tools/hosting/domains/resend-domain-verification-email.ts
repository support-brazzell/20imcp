import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class ResendDomainVerificationEmail extends Tool {
  protected readonly name = "resend_domain_verification_email";
  protected readonly config = {
    description: "Request a resend of the registrant verification email. Registry success does not guarantee delivery.",
    inputSchema: { packageID: idSchema.describe("Package ID"), domainID: idSchema.describe("20i domain service ID or name") },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/resendVerificationEmail`, {}));
  }
}
