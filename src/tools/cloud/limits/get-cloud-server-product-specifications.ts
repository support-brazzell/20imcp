import { Tool } from "../../../tool.js";
import { idSchema, jsonResult, pathID } from "../../../helpers/index.js";

export class GetCloudServerProductSpecifications extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_cloud_server_product_specifications";
  protected readonly config = {
    description: "Retrieve Cloud Server product specifications, zones, and prices by provider.",
    inputSchema: { resellerID: idSchema.describe("Reseller ID; use * for the authenticated reseller") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/reseller/${pathID(args.resellerID)}/cloudServerProductData`));
  }
}
