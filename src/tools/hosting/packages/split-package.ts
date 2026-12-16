import { z } from "zod";
import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

const domainsSchema = z.object({ fqdn: z.string().min(1) });

export class SplitPackage extends Tool {
  protected readonly name = "split_package";
  protected readonly config = {
    description:
      "Split additional domains from a package into their own separate packages. The response is an array of split details, or null.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      packageID: z.string().min(1).describe("ID of the package from which the domains will be split"),
      domains: domainsSchema.describe("Domain details to split, documented as an object with an fqdn property"),
      databases: z.json().describe("Additional databases related to the split domains; the 20i documentation does not define its type"),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(
      await this.api.post(`/reseller/${pathID(args.resellerID)}/splitPackage`, {
        packageId: z.string().min(1).parse(args.packageID),
        domains: domainsSchema.parse(args.domains),
        databases: z.json().parse(args.databases),
      }),
    );
  }
}
