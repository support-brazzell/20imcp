import { z } from "zod";
import { Tool } from "../../../tool.js";
import { jsonResult } from "../../../helpers/index.js";

const domainSchema = z.string().min(1).max(253).regex(/^[a-zA-Z0-9.-]+$/);

export class AddHostingPackage extends Tool {
  protected readonly name = "add_hosting_package";
  protected readonly config = {
    description: "Create a hosting package. This provisions a billable service and may begin charging the reseller; it also assigns the supplied domain names and document roots.",
    inputSchema: {
      type: z.string().min(1).describe("Hosting package type ID"),
      domain_name: domainSchema.describe("Primary domain name for the new hosting package"),
      extra_domain_names: z.array(domainSchema).optional().describe("Additional domain names to attach to the package"),
      documentRoots: z.record(z.string(), z.string().min(1)).optional().describe("Document root path keyed by domain name"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    const body = {
      type: z.string().min(1).parse(args.type),
      domain_name: domainSchema.parse(args.domain_name),
      ...(args.extra_domain_names === undefined
        ? {}
        : { extra_domain_names: z.array(domainSchema).parse(args.extra_domain_names) }),
      ...(args.documentRoots === undefined
        ? {}
        : { documentRoots: z.record(z.string(), z.string().min(1)).parse(args.documentRoots) }),
    };
    return jsonResult(await this.api.post("/reseller/*/addWeb", body));
  }
}
