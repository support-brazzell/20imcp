import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetCloudProviderSpecs extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_cloud_provider_specs";
  protected readonly config = {
    description: "Retrieve available Cloud Server specs and zones for a cloud provider.",
    inputSchema: {
      resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller"),
      provider: idSchema.describe("Provider identifier from list_cloud_server_providers"),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.post(`/reseller/${pathID(args.resellerID)}/cloudProviders`, { provider: idSchema.parse(args.provider) }));
  }
}
