import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const conflictPolicySchema = z.enum(["reject", "replace", "ignore"]).nullable().optional();

export class AddGoogleAppsMailDNS extends Tool {
  protected readonly name = "add_google_apps_mail_dns";
  protected readonly config = {
    description: "Add Google Mail DNS records. Conflicts are rejected by default; replace overwrites conflicts and ignore skips them. This may affect mail delivery.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain name on the package"),
      domainID: idSchema.describe("DNS zone domain name on the package"),
      conflictPolicy: conflictPolicySchema.describe("Optional conflict handling policy: reject, replace, or ignore"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const policy = conflictPolicySchema.parse(args.conflictPolicy);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/dns/${pathID(args.domainID)}/googleAppsMailOnly`, policy === undefined ? {} : { conflictPolicy: policy }));
  }
}
