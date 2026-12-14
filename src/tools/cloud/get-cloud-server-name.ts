import { Tool } from "../../tool.js";
import { idSchema, jsonResult, pathID } from "../../helpers/index.js";

export class GetCloudServerName extends Tool {
  static readonly readOnly = true;
  protected readonly name = "get_cloud_server_name";
  protected readonly config = {
    description: "Retrieve the name of a Cloud Server.",
    inputSchema: { cloudServerID: idSchema.describe("Cloud Server ID from List Cloud Servers") },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  };

  protected async execute(args: Record<string, unknown>) {
    return jsonResult(await this.api.get(`/managed_vps/${pathID(args.cloudServerID)}/name`));
  }
}
