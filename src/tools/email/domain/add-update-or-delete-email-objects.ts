import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const objectChangeSchema = z.record(z.string(), z.json());
const resultSchema = z.array(objectChangeSchema);
const nameSchema = z.string().nullable().optional();

export class AddUpdateOrDeleteEmailObjects extends Tool {
  protected readonly name = "add_update_or_delete_email_objects";
  protected readonly config = {
    description: "Add, update or delete email objects such as mailboxes, forwarders and autoresponders for an email domain in a single call. 20i documents each result item only as an empty object, so its fields are not enumerated; pass the fields the API expects for the object you are changing.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or domain on the package"),
      domain: idSchema.describe("Email domain name"),
      result: resultSchema.describe("Email object changes; each item's shape is documented only as an empty object, so no fields are enumerated"),
      name: nameSchema.describe("Documented only as string or null; 20i gives no further description"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const name = nameSchema.parse(args.name);
    return jsonResult(await this.api.post(
      `/package/${pathID(args.packageID)}/email/${pathID(args.domain)}`,
      { result: resultSchema.parse(args.result), ...(name === undefined ? {} : { name }) },
    ));
  }
}
