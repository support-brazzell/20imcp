import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class RetrieveVirtualNameserverDetails extends Tool {
  static readonly readOnly = true;
  protected readonly name = "retrieve_virtual_nameserver_details";
  protected readonly config = {
    description: "Retrieve full details for a virtual nameserver service.",
    inputSchema: { resellerID: idSchema.describe("Your reseller ID, or * to indicate yourself") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/reseller/${pathID(args.resellerID)}/virtualNameserver`));
  }
}
