import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const conflictPolicySchema = z.enum(["reject", "replace", "ignore"]).nullable().optional();

export class AddOffice365DNS extends Tool {
  protected readonly name = "add_office_365_dns";
  protected readonly config = {
    description: "Add Microsoft 365 DNS records. By default the API rejects the whole request if conflicting records exist. Setting conflictPolicy to replace overwrites conflicts; ignore skips them. This changes the domain's DNS records and can affect mail delivery.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain name on the package"),
      domainID: idSchema.describe("DNS zone domain name on the package"),
      conflictPolicy: conflictPolicySchema.describe("Optional conflict handling policy: reject (default), replace, or ignore"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const domainID = pathID(args.domainID);
    const conflictPolicy = conflictPolicySchema.parse(args.conflictPolicy);
    const body = conflictPolicy === undefined ? {} : { conflictPolicy };
    return jsonResult(await this.api.post(`/package/${packageID}/dns/${domainID}/office365Mail`, body));
  }
}
