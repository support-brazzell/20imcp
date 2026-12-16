import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetDomainEmailForwarders extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_domain_email_forwarders";
  protected readonly config = {
    description: "Retrieve domain email forwarders, including catch-all and wildcard entries.",
    inputSchema: { packageID: idSchema.describe("Package ID or domain on the package"), domain: idSchema.describe("Email domain name") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/email/${pathID(args.domain)}/forwarder`));
  }
}
