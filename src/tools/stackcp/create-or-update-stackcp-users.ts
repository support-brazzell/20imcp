import { z } from "zod";
import { Tool } from "../../tool.js";
import { jsonResult } from "../../helpers/index.js";

const userRef = z.string().min(1);
const serviceRef = z.string().min(1);
const contact = z.strictObject({
  address: z.string(), cc: z.string(), city: z.string(), email: z.string(), notes: z.string(),
  pc: z.string(), person_name: z.string(), sp: z.string(), voice: z.string(),
  billing_ref: z.string().nullable().optional(),
  company_name: z.string().nullable().optional(),
});
const contactMap = z.record(userRef, contact);

const ftpLock = z.strictObject({
  existing: z.record(z.string().min(1), z.strictObject({
    delete: z.boolean(), Ip4Address: z.string(), Ip6Address: z.string(),
  })),
  new: z.array(z.strictObject({ Ip4Address: z.string(), Ip6Address: z.string() })),
});
const ftpLockMap = z.record(userRef, ftpLock);

const grantMap = z.record(userRef, z.record(serviceRef, z.boolean()));

const newUser = z.strictObject({
  address: z.string(), cc: z.string(), city: z.string(), email: z.string(),
  pc: z.string(), sp: z.string(), voice: z.string(),
  billing_ref: z.string().nullable().optional(),
  company_name: z.string().nullable().optional(),
  isAgencyClient: z.boolean().nullable().optional(),
  nominet_contact_type: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  person_name: z.string().nullable().optional(),
  sendNewStackUserEmail: z.boolean().nullable().optional(),
});

const user = z.strictObject({ delete: z.boolean(), password: z.string() });
const usersMap = z.record(userRef, user);

const masterFtpAclEntry = z.strictObject({ Ip4Address: z.array(z.string()) });
const masterFtpAclMap = z.record(userRef, masterFtpAclEntry).nullable().optional();

const masterFtp = z.record(z.string(), z.json());

export class CreateOrUpdateStackCPUsers extends Tool {
  protected readonly name = "create_or_update_stackcp_users";
  protected readonly config = {
    description: "Create or update StackCP users, including contacts, passwords, FTP locks, package grants and master FTP access. Setting a contact email renames that user; deletions and password changes apply immediately.",
    inputSchema: {
      contact: contactMap.describe("Contact details keyed by user ref; changing an email renames the user"),
      ftpLock: ftpLockMap.describe("FTP address locks keyed by user ref"),
      grantMap: grantMap.describe("Service grants keyed by user ref, then service ref; false revokes, true grants"),
      masterFtp: masterFtp.describe("Master FTP settings; 20i does not document their shape"),
      newUser: newUser.describe("Details of a new StackCP user"),
      users: usersMap.describe("Password and deletion changes keyed by user ref"),
      masterFtpAcl: masterFtpAclMap.describe("Master FTP IPv4 allowlists keyed by user ref"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const masterFtpAclValue = masterFtpAclMap.parse(args.masterFtpAcl);
    return jsonResult(await this.api.post("/reseller/*/susers", {
      contact: contactMap.parse(args.contact),
      ftpLock: ftpLockMap.parse(args.ftpLock),
      grant_map: grantMap.parse(args.grantMap),
      masterFtp: masterFtp.parse(args.masterFtp),
      newUser: newUser.parse(args.newUser),
      users: usersMap.parse(args.users),
      ...(masterFtpAclValue === undefined ? {} : { masterFtpAcl: masterFtpAclValue }),
    }));
  }
}
