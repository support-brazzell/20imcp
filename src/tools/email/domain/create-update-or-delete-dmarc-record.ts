import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const actionSchema = z.enum(["create", "update", "delete", "regenerate"]);

const recordSchema = z.strictObject({
  Id: z.number().int().optional().describe("The record's id from the DMARC list; required for update and delete"),
  id: z.union([z.number().int(), z.array(z.number().int())]).optional().describe("The ids of this domain's DMARC records to regenerate; required for regenerate"),
  AggregateFeedbackAddress: z.string().describe("Address to receive aggregate reports"),
  DkimAlignment: z.string().describe("DKIM alignment mode (relaxed or strict)"),
  DomainPolicy: z.string().describe("DMARC policy (none, quarantine, or reject)"),
  FailureFeedbackAddress: z.string().describe("Address to receive failure (forensic) reports"),
  IsDefault: z.boolean().describe("true to set this as the default DMARC record"),
  IsEnabled: z.boolean().describe("true to enable this DMARC record"),
  NonExistentPolicy: z.string().describe("Policy applied to non-existent subdomains (none, quarantine, or reject)"),
  PublicSuffixDomain: z.string().describe("Public Suffix Domain flag (y, n, or u for unspecified)"),
  ReportingFormat: z.string().describe("Reporting format"),
  ReportingOptions: z.array(z.string()).describe("Reporting options; combined with : separator"),
  Selector: z.string().describe("Unique identifier for the DMARC record"),
  SpfAlignment: z.string().describe("SPF alignment mode (relaxed or strict)"),
  SubdomainPolicy: z.string().describe("Policy applied to subdomains"),
  Testing: z.string().describe("Testing mode (y or n)"),
});

const bodySchema = z.array(recordSchema).min(1);
const requestSchema = z.strictObject({ action: actionSchema, body: bodySchema }).superRefine((value, ctx) => {
  value.body.forEach((item, index) => {
    if ((value.action === "update" || value.action === "delete") && item.Id === undefined) {
      ctx.addIssue({ code: "custom", message: `Id is required for ${value.action}`, path: ["body", index, "Id"] });
    }
    if (value.action === "regenerate" && (item.id === undefined || (Array.isArray(item.id) && item.id.length === 0))) {
      ctx.addIssue({ code: "custom", message: "id is required for regenerate", path: ["body", index, "id"] });
    }
  });
});

export class CreateUpdateOrDeleteEmailDMARCRecord extends Tool {
  protected readonly name = "create_update_or_delete_email_dmarc_record";
  protected readonly config = {
    description: "Create, update, delete or regenerate a DMARC policy for an email domain. The action field selects the operation; deleting removes the policy record.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or domain on the package"),
      domain: idSchema.describe("Email domain name"),
      action: actionSchema.describe("Operation to perform: create, update, delete or regenerate"),
      body: bodySchema.describe("DMARC records to create, update, delete or regenerate"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const request = requestSchema.parse({ action: args.action, body: args.body });
    return jsonResult(await this.api.post(
      `/package/${pathID(args.packageID)}/email/${pathID(args.domain)}/dmarc`,
      request,
    ));
  }
}
