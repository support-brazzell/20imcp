import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetDomainEPPCode extends Tool {
  protected readonly name = "get_domain_epp_code";
  protected readonly config = {
    description: "Retrieve a sensitive EPP transfer code. Some registries rotate it on this GET; rotation can interfere with an inbound transfer.",
    inputSchema: { packageID: idSchema.describe("Package ID"), domainID: idSchema.describe("20i domain service ID or name") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/authCode`));
  }
}
