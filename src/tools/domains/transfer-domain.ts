import { z } from "zod";
import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";
import { domainContactSchema } from "../orders/domain-contact.js";

const mapOption = z.record(z.string(), z.json()).nullable().optional();
const textOption = z.string().nullable().optional();
const booleanOption = z.boolean().nullable().optional();
const nameserversSchema = z.array(z.string().min(1)).nullable().optional();

export class TransferDomain extends Tool {
  protected readonly name = "transfer_domain";
  protected readonly config = {
    description: "Order an incoming domain transfer. This charges the 20i balance; acceptance does not guarantee transfer completion. If nameservers are omitted 20i defaults may be used; .uk ignores them.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      name: z.string().min(1).describe("Domain name to transfer"),
      years: z.number().int().nonnegative().safe().describe("Transfer years; usually 0 for .uk"),
      contact: domainContactSchema.describe("Registrant contact; registry-specific extension fields may be required"),
      privacyService: z.boolean().describe("Order privacy where available; it may cost extra"),
      authCode: textOption.describe("Current EPP auth code; sensitive"),
      emulateYears: booleanOption.describe("Allow years as transfer plus renewal for registries that do not support years on transfer"),
      limits: mapOption.describe("Optional domain limits"),
      nameservers: nameserversSchema.describe("Optional nameservers; ignored for UK transfers"),
      otherContacts: mapOption.describe("Optional additional contacts"),
      stackUser: textOption.describe("Optional StackCP user tuple"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const authCode = textOption.parse(args.authCode);
    const emulateYears = booleanOption.parse(args.emulateYears);
    const limits = mapOption.parse(args.limits);
    const nameservers = nameserversSchema.parse(args.nameservers);
    const otherContacts = mapOption.parse(args.otherContacts);
    const stackUser = textOption.parse(args.stackUser);
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/transferDomain`, {
      name: z.string().min(1).parse(args.name), years: z.number().int().nonnegative().safe().parse(args.years),
      contact: domainContactSchema.parse(args.contact), privacyService: z.boolean().parse(args.privacyService),
      ...(authCode === undefined ? {} : { authcode: authCode }), ...(emulateYears === undefined ? {} : { emulateYears }),
      ...(limits === undefined ? {} : { limits }), ...(nameservers === undefined ? {} : { nameservers }),
      ...(otherContacts === undefined ? {} : { otherContacts }), ...(stackUser === undefined ? {} : { stackUser }),
    }));
  }
}
