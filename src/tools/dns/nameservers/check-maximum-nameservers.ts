import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class CheckMaximumNameservers extends Tool {
  static readonly readOnly = true;
  protected readonly name = "check_maximum_nameservers";
  protected readonly config = {
    description: "Check the registry-enforced maximum nameserver count for a domain's TLD.",
    inputSchema: {
      packageID: idSchema.describe("Package ID or domain name"),
      domainID: idSchema.describe("Domain ID or name"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(
      `/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/maxNameservers`,
    ));
  }
}
