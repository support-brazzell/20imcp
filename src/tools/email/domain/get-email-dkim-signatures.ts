import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetEmailDKIMSignatures extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_email_dkim_signatures";
  protected readonly config = {
    description: "Retrieve DKIM signatures and DNS values for an email domain. The response can contain private signing keys; handle it as sensitive.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain on the package"), domain: idSchema.describe("Email domain name") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/email/${pathID(args.domain)}/signature`));
  }
}
