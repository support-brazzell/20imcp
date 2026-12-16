import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetDomainMailboxes extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_domain_mailboxes";
  protected readonly config = {
    description: "Retrieve mailbox configuration, quotas, usage and spam settings for an email domain.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain on the package"), domain: idSchema.describe("Email domain name") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/email/${pathID(args.domain)}/mailbox`));
  }
}
