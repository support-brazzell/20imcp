import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class ListCloudServerProviders extends Tool {
  static readonly readOnly = true;
  protected readonly name = "list_cloud_server_providers";
  protected readonly config = {
    description: "List Cloud Server providers available to the reseller.",
    inputSchema: { resellerID: idSchema.describe("Reseller ID; use * to refer to the authenticated reseller") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/reseller/${pathID(args.resellerID)}/cloudProviders`));
  }
}
