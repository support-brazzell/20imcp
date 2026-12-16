import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class CancelDomainTransfer extends Tool {
  protected readonly name = "cancel_domain_transfer";
  protected readonly config = {
    description: "Cancel a pending incoming domain transfer and refund its cost to the account balance.",
    inputSchema: { packageID: idSchema.describe("Package ID"), domainID: idSchema.describe("20i domain service ID or name") },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/package/${pathID(args.packageID)}/domain/${pathID(args.domainID)}/cancelTransfer`, {}));
  }
}
