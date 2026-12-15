import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const recordText = z.string().min(1);
const recordsSchema = z.strictObject({
  A: z.array(z.strictObject({ host: recordText, ip: recordText })).nullable().optional(),
  AAAA: z.array(z.strictObject({ host: recordText, ipv6: recordText })).nullable().optional(),
  CNAME: z.array(z.strictObject({ host: recordText, target: recordText, reuseID: recordText.nullable().optional() })).nullable().optional(),
  MX: z.array(z.strictObject({ host: recordText, pri: recordText, target: recordText })).nullable().optional(),
  SRV: z.array(z.strictObject({ host: recordText, port: recordText, pri: recordText, target: recordText, weight: recordText })).nullable().optional(),
  TXT: z.array(z.strictObject({ host: recordText, txt: z.string() })).nullable().optional(),
});
const conflictPolicySchema = z.enum(["replace", "reject", "ignore"]).nullable().optional();
const insertPolicySchema = z.enum(["replace", "append"]).nullable().optional();

export class UpdateDomainDNS extends Tool {
  protected readonly name = "update_domain_dns";
  protected readonly config = {
    description: "Add, replace, or delete DNS records. Replacements and deletions can disrupt websites and email; conflictPolicy=replace may delete conflicting records, and insertPolicy=replace may delete existing records of the same type and name. The platform may rewrite additions as updates.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      domainID: idSchema.describe("DNS zone domain name on the package"),
      deleteRecordIDs: z.array(idSchema).describe("Existing DNS record IDs to delete"),
      newRecords: recordsSchema.describe("New DNS records by type; use @ for the domain root"),
      conflictPolicy: conflictPolicySchema.describe("How to handle conflicting record types"),
      insertPolicy: insertPolicySchema.describe("Whether to append or replace records with the same type and name"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const packageID = pathID(args.packageID);
    const domainID = pathID(args.domainID);
    const records = recordsSchema.parse(args.newRecords);
    const deleteRecordIDs = z.array(idSchema).parse(args.deleteRecordIDs);
    const conflictPolicy = conflictPolicySchema.parse(args.conflictPolicy);
    const insertPolicy = insertPolicySchema.parse(args.insertPolicy);
    const newRecords = {
      ...records,
      ...(records.CNAME === undefined ? {} : {
        CNAME: records.CNAME === null ? null : records.CNAME.map(({ reuseID, ...record }) => ({
          ...record,
          ...(reuseID === undefined ? {} : { reuseId: reuseID }),
        })),
      }),
    };
    const body = {
      delete: deleteRecordIDs,
      new: newRecords,
      ...(conflictPolicy === undefined ? {} : { conflictPolicy }),
      ...(insertPolicy === undefined ? {} : { insertPolicy }),
    };

    return jsonResult(await this.api.post(`/package/${packageID}/dns/${domainID}`, body));
  }
}
