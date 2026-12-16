import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const contactsSchema = z.record(z.string().min(1), z.json());

export class SetDomainContacts extends Tool {
  protected readonly name = "set_domain_contacts";
  protected readonly config = {
    description:
      "Update the contacts for a domain on a hosting package. The body is a map keyed by EPP contact type (such as registrant, admin, billing or tech) whose values use the contactIn format; the required fields depend on the domain's TLD and registry. For .uk domains the registrant name must match the existing record or the update is silently rejected.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or a domain on the package"),
      domainID: idSchema.describe("Domain ID or domain name"),
      contacts: contactsSchema.describe(
        "Map of EPP contact type to contact data in contactIn format; see the 20i documentation for the TLD-specific extension fields",
      ),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(
      await this.api.post(
        `/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/contacts`,
        contactsSchema.parse(args.contacts),
      ),
    );
  }
}
