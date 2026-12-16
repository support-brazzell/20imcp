import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetEmailSpamThresholds extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_email_spam_thresholds";
  protected readonly config = {
    description: "Retrieve the spam and rejection score thresholds for an email domain.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain on the package"), domain: idSchema.describe("Email domain name") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/email/${pathID(args.domain)}/domain`));
  }
}
