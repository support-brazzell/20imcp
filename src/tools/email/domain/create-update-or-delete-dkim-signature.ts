import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const actionSchema = z.enum(["create", "update", "delete", "regenerate"]);

const signatureSchema = z.strictObject({
  Id: z.number().int().optional().describe("The signature's id from the signature list; required for update and delete"),
  id: z.union([z.number().int(), z.array(z.number().int())]).optional().describe("The ids of this domain's signatures to regenerate; required for regenerate"),
  Canonicalization: z.string().describe("Canonicalization algorithm used to prepare the message for signing"),
  ExpiryTime: z.number().int().describe("Signature expiration in milliseconds"),
  Flag: z.string().describe("DKIM flag value"),
  Granularity: z.string().describe("Identity/granularity of the key"),
  IsDefault: z.boolean().describe("true to set this as the default signing key"),
  IsEnabled: z.boolean().describe("true to enable this signing key"),
  IsStrict: z.boolean().describe("true to enable strict signing policy"),
  Note: z.string().describe("User-defined note for this signature"),
  Selector: z.string().describe("Unique identifier for the DKIM key pair"),
  ServiceType: z.string().describe("Service type to which this record applies"),
});

const bodySchema = z.array(signatureSchema).min(1);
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

export class CreateUpdateOrDeleteEmailDKIMSignature extends Tool {
  protected readonly name = "create_update_or_delete_email_dkim_signature";
  protected readonly config = {
    description: "Create, update, delete or regenerate a DKIM signing key for an email domain. The action field selects the operation; deleting removes the key and regenerating replaces key material.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or domain on the package"),
      domain: idSchema.describe("Email domain name"),
      action: actionSchema.describe("Operation to perform: create, update, delete or regenerate"),
      body: bodySchema.describe("DKIM signatures to create, update, delete or regenerate"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const request = requestSchema.parse({ action: args.action, body: args.body });
    return jsonResult(await this.api.post(
      `/package/${pathID(args.packageID)}/email/${pathID(args.domain)}/signature`,
      request,
    ));
  }
}
