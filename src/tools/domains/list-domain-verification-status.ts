import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

export class ListDomainVerificationStatus extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_domain_verification_status";
  protected readonly config = {
    description: "List domain names on the account with their ICANN verification status.",
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute() {
    return jsonResult(await this.api.get("/domainVerification"));
  }
}
