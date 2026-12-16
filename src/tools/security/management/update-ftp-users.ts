import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const text = z.string().min(1);
const optionalText = z.string().nullable().optional();
const ftpID = z.string().regex(/^[1-9]\d*$/);
const createSchema = z.array(z.strictObject({
  username: text, domain: text, password: text, jailFrom: text,
}));
const aclSchema = z.union([
  z.literal("clear"),
  z.array(z.strictObject({ ip4Address: optionalText, ip6Address: optionalText })),
]).nullable().optional();
const updateSchema = z.array(z.strictObject({
  ftpID, password: optionalText, jailFrom: optionalText, unlockedUntil: optionalText,
  enabled: z.boolean().nullable().optional(), acl: aclSchema,
}).refine(
  (entry) => [entry.password, entry.jailFrom, entry.unlockedUntil, entry.enabled, entry.acl].some((value) => value !== undefined),
  "At least one user or access-rule field is required",
));
const deleteSchema = z.array(ftpID);

export class UpdateFTPUsers extends Tool {
  protected readonly name = "update_ftp_users";
  protected readonly config = {
    description: "Create, update, or delete FTP accounts and access rules. Changes apply in order and can partially succeed; passwords are sensitive and primary FTP password changes also affect File Manager.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      create: createSchema.describe("New FTP users"), update: updateSchema.describe("Existing FTP users to change"),
      deleteIDs: deleteSchema.describe("FTP account IDs to delete"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const create = createSchema.parse(args.create);
    const update = updateSchema.parse(args.update);
    const deleteIDs = deleteSchema.parse(args.deleteIDs);
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/web/ftpusers`, {
      new: { ftp: { user: create.map((item) => ({ Username: item.username, Domain: item.domain, Password: item.password, JailFrom: item.jailFrom })) } },
      update: { ftp: update.map((item) => ({
        id: item.ftpID,
        user: {
          ...(item.password === undefined ? {} : { Password: item.password }),
          ...(item.jailFrom === undefined ? {} : { JailFrom: item.jailFrom }),
          ...(item.unlockedUntil === undefined ? {} : { UnlockedUntil: item.unlockedUntil }),
          ...(item.enabled === undefined ? {} : { Enabled: item.enabled }),
        },
        ...(item.acl === undefined ? {} : { acl: Array.isArray(item.acl) ? item.acl.map((entry) => ({
          ...(entry.ip4Address === undefined ? {} : { Ip4Address: entry.ip4Address }),
          ...(entry.ip6Address === undefined ? {} : { Ip6Address: entry.ip6Address }),
        })) : item.acl }),
      })) },
      delete: { ftp: { id: deleteIDs } },
    }));
  }
}
