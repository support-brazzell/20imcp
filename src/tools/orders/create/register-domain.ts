import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";
import { domainContactSchema } from "../domain-contact.js";

const text = z.string();
const mapOption = z.record(z.string(), z.json()).nullable().optional();
const nameserversSchema = z.array(z.string().min(1)).nullable().optional();
const booleanOption = z.boolean().nullable().optional();
const textOption = text.nullable().optional();

export class RegisterDomain extends Tool {
  protected readonly name = "register_domain";
  protected readonly config = {
    description: "Register a domain and charge the 20i balance; privacy may cost extra. Registry-specific contact fields vary. Set the Canadian registry agreement only after the registrant has accepted it.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      name: z.string().min(1).regex(/^[\x00-\x7f]+$/).describe("ASCII domain name; IDNs are not supported"),
      contact: domainContactSchema.describe("Registrant contact; extension fields depend on the registry"),
      privacyService: z.boolean().describe("Order domain privacy where available"),
      caRegistryAgreement: booleanOption.describe("Whether the registrant has accepted the Canadian registry agreements"),
      limits: mapOption.describe("Optional domain limit code/value map"),
      nameservers: nameserversSchema.describe("Optional nameserver hostnames"),
      otherContacts: mapOption.describe("Optional additional registry contacts"),
      stackUser: textOption.describe("Optional StackCP user tuple to grant access"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const caRegistryAgreement = booleanOption.parse(args.caRegistryAgreement);
    const limits = mapOption.parse(args.limits);
    const nameservers = nameserversSchema.parse(args.nameservers);
    const otherContacts = mapOption.parse(args.otherContacts);
    const stackUser = textOption.parse(args.stackUser);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/addDomain`, {
      name: z.string().min(1).regex(/^[\x00-\x7f]+$/).parse(args.name),
      contact: domainContactSchema.parse(args.contact), privacyService: z.boolean().parse(args.privacyService),
      ...(caRegistryAgreement === undefined ? {} : { caRegistryAgreement }),
      ...(limits === undefined ? {} : { limits }), ...(nameservers === undefined ? {} : { nameservers }),
      ...(otherContacts === undefined ? {} : { otherContacts }), ...(stackUser === undefined ? {} : { stackUser }),
    }));
  }
}
